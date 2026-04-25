'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { gatewayClient } from '@/lib/gatewayClient';
import { Edit, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import DataField from '../../components/DataField';
import BackToTop from '../../components/BackToTop';
import AnalysisTemplateManagerModal from '../../components/AnalysisTemplateManagerModal';
import { useFieldEditor } from '../../hooks/useFieldEditor';
import { useAnalysisTemplates } from '../../hooks/useAnalysisTemplates';
import { cleanText } from '../../utils/formatters';
import { useProtocolChanges } from '../../context/ProtocolChangesContext';
import {
  BUILTIN_IDS,
  BUILTIN_META,
  BuiltinSectionId,
  CustomAnalysisTemplate,
  CustomSection,
  TemplateSection,
} from '../../types/analysisTemplates';

const APPENDED_STORAGE_KEY = 'auton:anamnese:appended:v1';

// ── Styles ──────────────────────────────────────────
const topicHeader: React.CSSProperties = {
  fontSize: 14, fontWeight: 700, color: 'var(--c2-primary)',
  textTransform: 'uppercase', letterSpacing: '0.05em',
  textAlign: 'center', paddingBottom: 8,
  borderBottom: '2px solid var(--c2-border)',
  marginBottom: 12,
};

const emptyMsg: React.CSSProperties = {
  fontSize: '.875rem', color: 'var(--c2-text-muted)', fontStyle: 'italic',
};

const fieldWrapper: React.CSSProperties = {
  paddingLeft: 12, borderLeft: '2px solid var(--c2-border)', marginBottom: 6,
};

// ── Helper: render fields from object ────────────────
function renderFields(data: Record<string, any> | null | undefined, onSave?: (fp: string, val: string, cid: string) => Promise<void>, consultaId?: string, prefix?: string, forceEdit?: boolean) {
  if (!data) return <p style={emptyMsg}>Nenhum dado disponível.</p>;
  const entries = Object.entries(data).filter(([_, v]) => v !== null && v !== undefined && v !== '');
  if (entries.length === 0) return <p style={emptyMsg}>Nenhum dado disponível.</p>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
      {entries.map(([key, value]) => {
        const label = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        const fp = prefix ? `${prefix}.${key}` : key;
        return (
          <div key={key} style={fieldWrapper}>
            <DataField label={label} value={value} fieldPath={fp} consultaId={consultaId} onSave={onSave} forceEdit={forceEdit} etapa="anamnese" />
          </div>
        );
      })}
    </div>
  );
}

// ── Topic divider ───────────────────────────────────
const Divider = () => <div style={{ margin: '1.5rem 0', borderTop: '1px solid var(--c2-border)' }} />;

// ── Topic header with edit button ───────────────────
function TopicHeader({ title, isEditing, onToggleEdit, hideEditButton }: { title: string; isEditing: boolean; onToggleEdit: () => void; hideEditButton?: boolean }) {
  const { readOnly } = useProtocolChanges();
  return (
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
      <div style={{ flex: 1, borderBottom: '2px solid var(--c2-border)' }} />
      <span style={{
        fontSize: 13, fontWeight: 700, color: 'var(--c2-primary)',
        textTransform: 'uppercase', letterSpacing: '0.05em',
        padding: '0 1rem', whiteSpace: 'nowrap',
      }}>
        {title}
      </span>
      {!hideEditButton && !readOnly && (
        <button
          onClick={onToggleEdit}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '4px',
            padding: '.25rem .625rem', marginRight: '.5rem',
            border: `1px solid ${isEditing ? 'var(--c2-primary)' : 'var(--c2-border)'}`,
            borderRadius: 'var(--c2-radius-pill)',
            background: isEditing ? 'var(--c2-primary)' : 'transparent',
            color: isEditing ? '#fff' : 'var(--c2-text-muted)',
            fontSize: '.6875rem', fontWeight: 500,
            cursor: 'pointer', transition: 'all .2s ease',
            whiteSpace: 'nowrap',
          }}
        >
          <Edit size={11} />
          {isEditing ? 'Fechar' : 'Editar'}
        </button>
      )}
      <div style={{ flex: 1, borderBottom: '2px solid var(--c2-border)' }} />
    </div>
  );
}

// ── Component ────────────────────────────────────────
export default function AnamneseSection({ consultaId, patientId }: { consultaId: string; patientId?: string }) {
  const [anamneseData, setAnamneseData] = useState<any>(null);
  const [sinteseData, setSinteseData] = useState<any>(null);
  const [cadastroData, setCadastroData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('');
  const [editingSections, setEditingSections] = useState<Record<string, boolean>>({});

  // Templates personalizados (frontend-only, localStorage).
  // Não existe mais "template ativo" — a anamnese principal é SEMPRE os builtins.
  // Customizações aparecem exclusivamente quando o usuário marca a checkbox da
  // anamnese personalizada no modal → vão p/ appendedTemplateIds abaixo.
  const { templates, createTemplate, updateTemplate, deleteTemplate } = useAnalysisTemplates();
  const [managerOpen, setManagerOpen] = useState(false);
  const [managerInitialId, setManagerInitialId] = useState<string | null>(null);

  // Anamneses personalizadas marcadas para aparecerem APÓS a anamnese principal
  const [appendedTemplateIds, setAppendedTemplateIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(APPENDED_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((x: unknown) => typeof x === 'string') : [];
    } catch { return []; }
  });

  const toggleAppendedTemplate = (id: string, checked: boolean) => {
    setAppendedTemplateIds(prev => {
      const next = checked
        ? Array.from(new Set([...prev, id]))
        : prev.filter(x => x !== id);
      try { localStorage.setItem(APPENDED_STORAGE_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  };

  // Valores digitados em campos custom — ephemeral (apenas memória local desta tela)
  const [customFieldValues, setCustomFieldValues] = useState<Record<string, string>>({});

  // Carrossel das anchor tabs (setas + overflow horizontal)
  const tabsTrackRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const toggleSectionEdit = (id: string) => {
    setEditingSections(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const { saveAnamneseField } = useFieldEditor();


  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const setSectionRef = (id: string) => (el: HTMLElement | null) => { sectionRefs.current[id] = el; };

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [aRes, sRes] = await Promise.all([
          gatewayClient.get(`/anamnese/${consultaId}`),
          gatewayClient.get(`/sintese-analitica/${consultaId}`),
        ]);
        if (aRes.success) setAnamneseData(aRes);
        if (sRes.success) setSinteseData(sRes);
        if (patientId) {
          const cRes = await gatewayClient.get(`/cadastro-anamnese/${patientId}`);
          if (cRes.success) setCadastroData(cRes.cadastro || cRes);
        }
      } catch {}
      setLoading(false);
    })();
  }, [consultaId, patientId]);

  useEffect(() => {
    if (loading) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) {
          const id = (visible.target as HTMLElement).dataset.subId;
          if (id) setActiveTab(id);
        }
      },
      { rootMargin: '-20% 0px -70% 0px', threshold: 0 }
    );
    Object.values(sectionRefs.current).forEach(el => el && observer.observe(el));
    return () => observer.disconnect();
    // Reattach when the set of rendered sections muda (anamneses anexadas).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, templates, appendedTemplateIds]);

  // Anamnese principal: sempre apenas os tópicos builtin (fixos).
  const sectionsToRender: TemplateSection[] = useMemo(
    () => BUILTIN_IDS.map((id): TemplateSection => ({ kind: 'builtin', id })),
    []
  );

  // Anamneses adicionais: somente as anamneses marcadas via checkbox no modal.
  // Filtra templates deletados/renomeados externamente.
  const appendedTemplates: CustomAnalysisTemplate[] = useMemo(() => {
    return appendedTemplateIds
      .map(id => templates.find(t => t.id === id))
      .filter((t): t is CustomAnalysisTemplate => !!t);
  }, [appendedTemplateIds, templates]);

  const tabs = sectionsToRender.map(s =>
    s.kind === 'builtin'
      ? { id: s.id, label: BUILTIN_META[s.id].label }
      : { id: s.id, label: s.title || '(sem título)' }
  );

  // Garante que a tab ativa sempre corresponde a uma seção visível
  useEffect(() => {
    if (tabs.length === 0) return;
    if (!tabs.some(t => t.id === activeTab)) setActiveTab(tabs[0].id);
  }, [templates, appendedTemplateIds]); // eslint-disable-line react-hooks/exhaustive-deps

  // Atualiza a disponibilidade das setas do carrossel de tabs.
  // `loading` nas deps garante que o observer anexe quando a carousel entra
  // no DOM (ela só renderiza após `loading=false`).
  useEffect(() => {
    if (loading) return;
    const el = tabsTrackRef.current;
    if (!el) return;
    const update = () => {
      const hasOverflow = el.scrollWidth - el.clientWidth > 2;
      setCanScrollLeft(hasOverflow && el.scrollLeft > 2);
      setCanScrollRight(hasOverflow && el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
    };
    // Dupla checagem: raf cobre o primeiro layout; timeout cobre late font loading
    const raf = requestAnimationFrame(update);
    const late = window.setTimeout(update, 150);
    el.addEventListener('scroll', update, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    if (ro) {
      ro.observe(el);
      Array.from(el.children).forEach((child) => ro.observe(child));
    }
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(late);
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      ro?.disconnect();
    };
  }, [loading, templates, appendedTemplateIds, tabs.length]);

  // Mantém a tab ativa visível dentro do carrossel
  useEffect(() => {
    const el = tabsTrackRef.current;
    if (!el || !activeTab) return;
    const btn = el.querySelector<HTMLElement>(`[data-tab-id="${CSS.escape(activeTab)}"]`);
    if (!btn) return;
    const btnLeft = btn.offsetLeft;
    const btnRight = btnLeft + btn.offsetWidth;
    const viewLeft = el.scrollLeft;
    const viewRight = viewLeft + el.clientWidth;
    // só rola se a tab estiver fora da área visível
    if (btnLeft < viewLeft) {
      el.scrollTo({ left: btnLeft - 24, behavior: 'smooth' });
    } else if (btnRight > viewRight) {
      el.scrollTo({ left: btnRight - el.clientWidth + 24, behavior: 'smooth' });
    }
  }, [activeTab]);

  // Abre o modal de personalização quando o botão no header da seção
  // (renderizado em page.tsx, ao lado do título "Análise") dispara o evento.
  useEffect(() => {
    const handler = () => {
      // Abre em modo "nova" — o usuário edita existentes via pencil na sidebar.
      setManagerInitialId(null);
      setManagerOpen(true);
    };
    window.addEventListener('anamnese:open-customizer', handler);
    return () => window.removeEventListener('anamnese:open-customizer', handler);
  }, []);

  if (loading) {
    return <div className="c2-loading" style={{ padding: '3rem' }}><div className="c2-spinner" /></div>;
  }

  const scrollToSection = (id: string) => {
    const el = sectionRefs.current[id];
    if (el) {
      setActiveTab(id);
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollTabsBy = (direction: 1 | -1) => {
    const el = tabsTrackRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.7, behavior: 'smooth' });
  };

  const onSave = saveAnamneseField;
  const cid = consultaId;

  // ── Mapa de renderização para os 11 tópicos built-in ──
  // Cada entry retorna o conteúdo do bloco (sem o wrapper <div> — esse é adicionado no loop).
  const builtinRenderers: Record<BuiltinSectionId, () => React.ReactNode> = {
    sintese: () => (
      <>
        <TopicHeader title="Síntese Analítica" isEditing={!!editingSections.sintese} onToggleEdit={() => toggleSectionEdit('sintese')} />
        {sinteseData ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {[
              ['Síntese', 'sintese'],
              ['Em Três Linhas', 'tres_linhas'],
              ['Eixo Causal Principal', 'eixo_causal_principal'],
              ['Perpetuadores', 'perpetuadores'],
              ['Achados Críticos Urgentes', 'achados_criticos_urgentes'],
              ['Achados Críticos Importantes', 'achados_criticos_importantes'],
              ['Psicoemocional', 'psicoemocional'],
              ['Intervenção Imediata', 'intervencao_imediata'],
              ['Próximas Etapas', 'proximas_etapas'],
              ['Exames Faltantes', 'exames_faltantes'],
              ['Encaminhar', 'encaminhar'],
              ['Pontos de Atenção', 'pontos_atencao'],
              ['Prognóstico', 'prognostico'],
              ['Complexidade', 'complexidade'],
              ['Urgência', 'urgencia'],
              ['Recomendações', 'recomendacoes'],
            ].map(([label, key]) => (
              <div key={key} style={fieldWrapper}>
                <DataField label={label} value={sinteseData[key]} fieldPath={key} consultaId={cid} onSave={onSave} forceEdit={!!editingSections.sintese} etapa="anamnese" />
              </div>
            ))}
          </div>
        ) : <p style={emptyMsg}>Nenhum dado de síntese disponível.</p>}
      </>
    ),
    cadastro: () => (
      <>
        <TopicHeader title="Dados Cadastrais do Paciente" isEditing={!!editingSections.cadastro} onToggleEdit={() => toggleSectionEdit('cadastro')} />
        {renderFields(cadastroData, onSave, cid, 'a_cadastro_anamnese', !!editingSections.cadastro)}
      </>
    ),
    objetivos: () => (
      <>
        <TopicHeader title="Objetivos e Queixas" isEditing={!!editingSections.objetivos} onToggleEdit={() => toggleSectionEdit('objetivos')} />
        {renderFields(anamneseData?.objetivos_queixas, onSave, cid, 'a_objetivos_queixas', !!editingSections.objetivos)}
      </>
    ),
    historico: () => (
      <>
        <TopicHeader title="Histórico de Risco" isEditing={!!editingSections.historico} onToggleEdit={() => toggleSectionEdit('historico')} />
        {renderFields(anamneseData?.historico_risco, onSave, cid, 'a_historico_risco', !!editingSections.historico)}
      </>
    ),
    observacao: () => (
      <>
        <TopicHeader title="Observação Clínica e Laboratorial" isEditing={!!editingSections.observacao} onToggleEdit={() => toggleSectionEdit('observacao')} />
        {renderFields(anamneseData?.observacao_clinica_lab, onSave, cid, 'a_observacao_clinica_lab_2', !!editingSections.observacao)}
      </>
    ),
    historia: () => (
      <>
        <TopicHeader title="História de Vida" isEditing={!!editingSections.historia} onToggleEdit={() => toggleSectionEdit('historia')} />
        {renderFields(anamneseData?.historia_vida, onSave, cid, 'a_historia_vida', !!editingSections.historia)}
      </>
    ),
    setenios: () => (
      <>
        <TopicHeader title="Setênios e Eventos" isEditing={!!editingSections.setenios} onToggleEdit={() => toggleSectionEdit('setenios')} />
        {renderFields(anamneseData?.setenios_eventos, onSave, cid, 'a_setenios_eventos', !!editingSections.setenios)}
      </>
    ),
    ambiente: () => (
      <>
        <TopicHeader title="Ambiente e Contexto" isEditing={!!editingSections.ambiente} onToggleEdit={() => toggleSectionEdit('ambiente')} />
        {renderFields(anamneseData?.ambiente_contexto, onSave, cid, 'a_ambiente_contexto', !!editingSections.ambiente)}
      </>
    ),
    sensacao: () => (
      <>
        <TopicHeader title="Sensação e Emoções" isEditing={!!editingSections.sensacao} onToggleEdit={() => toggleSectionEdit('sensacao')} />
        {renderFields(anamneseData?.sensacao_emocoes, onSave, cid, 'a_sensacao_emocoes', !!editingSections.sensacao)}
      </>
    ),
    crencas: () => (
      <>
        <TopicHeader title="Preocupações e Crenças" isEditing={!!editingSections.crencas} onToggleEdit={() => toggleSectionEdit('crencas')} />
        {renderFields(anamneseData?.preocupacoes_crencas, onSave, cid, 'a_preocupacoes_crencas', !!editingSections.crencas)}
      </>
    ),
    reino: () => (
      <>
        <TopicHeader title="Reino e Miasma" isEditing={!!editingSections.reino} onToggleEdit={() => toggleSectionEdit('reino')} />
        {renderFields(anamneseData?.reino_miasma, onSave, cid, 'a_reino_miasma', !!editingSections.reino)}
      </>
    ),
  };

  const handleCustomFieldChange = (fieldId: string, value: string): Promise<void> => {
    setCustomFieldValues(prev => ({ ...prev, [`${cid}:${fieldId}`]: value }));
    return Promise.resolve();
  };

  const renderCustomSection = (sec: CustomSection) => (
    <>
      <TopicHeader title={sec.title || '(sem título)'} isEditing={false} onToggleEdit={() => {}} hideEditButton />
      {sec.fields.length === 0 ? (
        <p style={emptyMsg}>Esta seção não possui campos configurados.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          {sec.fields.map(f => (
            <div key={f.id} style={fieldWrapper}>
              <DataField
                label={f.label}
                value={customFieldValues[`${cid}:${f.id}`] ?? ''}
                fieldPath={`custom.${sec.id}.${f.id}`}
                consultaId={cid}
                onSave={(_, val) => handleCustomFieldChange(f.id, val)}
              />
            </div>
          ))}
        </div>
      )}
    </>
  );

  return (
    <div style={{ width: '100%', minWidth: 0 }}>

      {/* ── Anchor tabs: carrossel horizontal com setas ── */}
      {tabs.length > 0 && (
        <div className="c2d-anchor-carousel">
          <button
            type="button"
            className="c2d-anchor-nav"
            onClick={() => scrollTabsBy(-1)}
            disabled={!canScrollLeft}
            aria-label="Rolar tópicos para a esquerda"
          >
            <ChevronLeft size={16} />
          </button>
          <div ref={tabsTrackRef} className="c2d-anchor-track">
            {tabs.map((s) => (
              <button
                key={s.id}
                data-tab-id={s.id}
                onClick={() => scrollToSection(s.id)}
                className={`c2d-anchor-tab${activeTab === s.id ? ' is-active' : ''}`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="c2d-anchor-nav"
            onClick={() => scrollTabsBy(1)}
            disabled={!canScrollRight}
            aria-label="Rolar tópicos para a direita"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* ── Card principal com todos os tópicos do template ativo ── */}
      <div style={{
        background: 'var(--c2-surface)', border: '1px solid var(--c2-border)',
        borderRadius: 'var(--c2-radius)', padding: '1.5rem 2rem',
      }}>
        {sectionsToRender.length === 0 && (
          <p style={{ ...emptyMsg, textAlign: 'center', padding: '1rem' }}>
            Este template não tem seções. Edite-o para adicionar tópicos.
          </p>
        )}

        {sectionsToRender.map((s, i) => {
          const sectionId = s.kind === 'builtin' ? s.id : s.id;
          return (
            <div key={sectionId}>
              {i > 0 && <Divider />}
              <div
                ref={setSectionRef(sectionId)}
                data-sub-id={sectionId}
                style={{ scrollMarginTop: '5rem' }}
              >
                {s.kind === 'builtin'
                  ? builtinRenderers[s.id]()
                  : renderCustomSection(s)
                }
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Anamneses adicionais anexadas ao final ── */}
      {appendedTemplates.map((tpl) => (
        <div
          key={tpl.id}
          style={{
            marginTop: '1.5rem',
            background: 'var(--c2-surface)',
            border: '1px solid var(--c2-border)',
            borderRadius: 'var(--c2-radius)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '.5rem',
              padding: '.875rem 1.5rem',
              background: 'linear-gradient(90deg, rgba(71, 101, 235, .1), rgba(71, 101, 235, .02))',
              borderBottom: '2px solid var(--c2-primary)',
            }}
          >
            <Sparkles size={14} style={{ color: 'var(--c2-primary)', flexShrink: 0 }} />
            <span
              style={{
                fontSize: '.6875rem',
                fontWeight: 700,
                letterSpacing: '.08em',
                textTransform: 'uppercase',
                color: 'var(--c2-primary)',
              }}
            >
              Anamnese adicional
            </span>
            <span style={{ color: 'var(--c2-text-muted)' }}>·</span>
            <span style={{ fontSize: '.875rem', fontWeight: 600, color: 'var(--c2-text)' }}>
              {tpl.name}
            </span>
          </div>
          <div style={{ padding: '1.5rem 2rem' }}>
            {(() => {
              const customs = tpl.sections.filter((s): s is CustomSection => s.kind === 'custom');
              if (customs.length === 0) {
                return (
                  <p style={{ ...emptyMsg, textAlign: 'center', padding: '1rem' }}>
                    Esta anamnese não possui tópicos.
                  </p>
                );
              }
              return customs.map((s, i) => (
                <div key={`${tpl.id}:${s.id}`}>
                  {i > 0 && <Divider />}
                  <div style={{ scrollMarginTop: '5rem' }}>
                    {renderCustomSection(s)}
                  </div>
                </div>
              ));
            })()}
          </div>
        </div>
      ))}

      <AnalysisTemplateManagerModal
        open={managerOpen}
        onClose={() => setManagerOpen(false)}
        templates={templates}
        initialId={managerInitialId}
        onCreate={createTemplate}
        onUpdate={updateTemplate}
        onDelete={deleteTemplate}
        appendedIds={appendedTemplateIds}
        onToggleAppended={toggleAppendedTemplate}
      />

      <BackToTop />
    </div>
  );
}
