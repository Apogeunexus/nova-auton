'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { gatewayClient } from '@/lib/gatewayClient';
import { Edit, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import DataField from '../../components/DataField';
import BackToTop from '../../components/BackToTop';
import AnalysisTemplateManagerModal from '../../components/AnalysisTemplateManagerModal';
import { useFieldEditor } from '../../hooks/useFieldEditor';
import { useAnalysisTemplates } from '../../hooks/useAnalysisTemplates';
import { useProtocolChanges } from '../../context/ProtocolChangesContext';
import { CustomAnalysisTemplate, CustomSection } from '../../types/analysisTemplates';

const DIAG_APPENDED_STORAGE_KEY = 'auton:diagnostico:appended:v1';

// ── Subsection anchors ──────────────────────────────
const SUBSECTIONS = [
  { id: 'principal', label: 'Diagnóstico Principal' },
  { id: 'estado_geral', label: 'Estado Geral' },
  { id: 'estado_mental', label: 'Estado Mental' },
  { id: 'estado_fisio', label: 'Estado Fisiológico' },
  { id: 'integracao', label: 'Integração Diagnóstica' },
  { id: 'habitos', label: 'Hábitos de Vida' },
];

// ── Field groupings per subsection ──────────────────
const GROUPS: Record<string, { title: string; fields: string[] }[]> = {
  principal: [
    { title: 'CID e Diagnósticos', fields: ['cid_principal', 'diagnosticos_associados_cid'] },
    { title: 'Avaliação Diagnóstica Sistemática', fields: ['ads_sintese', 'ads_biologico', 'ads_psicologico', 'ads_emocional', 'ads_social', 'ads_espiritual', 'ads_trilha_causal_sintetica', 'ads_tipo_sindrome'] },
    { title: 'Gravidade', fields: ['grav_nivel', 'grav_justificativa', 'grav_janela_intervencao', 'grav_risco_iminente'] },
    { title: 'Homeopatia', fields: ['reino_predominante', 'reino_caracteristicas', 'homeo_medicamento_principal', 'homeo_justificativa', 'homeo_potencia_inicial', 'homeo_frequencia', 'medicamentos_complementares'] },
    { title: 'Florais de Bach', fields: ['florais_bach_indicados', 'formula_floral_sugerida'] },
    { title: 'Prognóstico', fields: ['prognostico_fatores_favoraveis', 'prognostico_fatores_desfavoraveis', 'prob_sucesso_adesao_total', 'prob_sucesso_adesao_parcial', 'prob_sucesso_sem_adesao'] },
    { title: 'Alertas', fields: ['alertas_criticos'] },
  ],
  estado_geral: [
    { title: 'Avaliação Global', fields: ['avaliacao_estado', 'avaliacao_score_vitalidade', 'avaliacao_tendencia', 'avaliacao_reserva_fisiologica'] },
    { title: 'Energia Vital', fields: ['energia_vital_nivel', 'energia_vital_descricao', 'energia_vital_manifestacao', 'energia_vital_impacto'] },
    { title: 'Adaptação ao Stress', fields: ['adapt_stress_nivel', 'adapt_stress_descricao', 'adapt_stress_reserva_adaptativa', 'adapt_stress_manifestacao'] },
    { title: 'Resiliência', fields: ['resiliencia_nivel', 'resiliencia_descricao', 'resiliencia_elasticidade', 'resiliencia_tempo_recuperacao'] },
    { title: 'Observação Clínica', fields: ['obs_facies', 'obs_postura', 'obs_marcha', 'obs_tonus_muscular', 'obs_aparencia_geral', 'obs_contato_visual', 'obs_voz'] },
    { title: 'Atividades de Vida Diária', fields: ['avd_autocuidado_basico', 'avd_trabalho_profissional', 'avd_cuidado_filhos', 'avd_tarefas_domesticas', 'avd_lazer_social', 'avd_autocuidado_ampliado'] },
    { title: 'Funcionalidade', fields: ['funcionalidade_score_karnofsky', 'limitacoes_funcionais_especificas', 'whoqol_score_geral'] },
    { title: 'Evolução', fields: ['sinais_alerta_deterioracao', 'evo_atual', 'projecao_6_meses_sem_intervencao'] },
    { title: 'Impacto', fields: ['impacto_profissional', 'impacto_familiar', 'impacto_social', 'impacto_pessoal', 'impacto_saude'] },
  ],
  estado_mental: [
    { title: 'Memória', fields: ['memoria_curto_prazo', 'memoria_longo_prazo', 'memoria_de_trabalho', 'memoria_score'] },
    { title: 'Atenção', fields: ['atencao_sustentada', 'atencao_seletiva', 'atencao_score'] },
    { title: 'Funções Executivas', fields: ['exec_planejamento', 'exec_organizacao', 'exec_tomada_decisao', 'exec_score'] },
    { title: 'Humor e Afeto', fields: ['humor_tipo', 'humor_intensidade', 'humor_variabilidade', 'afeto_expressao'] },
    { title: 'Ansiedade', fields: ['ansiedade_nivel', 'ansiedade_tipo_predominante', 'ansiedade_score_gad7_estimado'] },
    { title: 'Depressão (PHQ-9)', fields: ['phq9_humor_deprimido', 'phq9_anedonia', 'phq9_fadiga', 'phq9_score_estimado'] },
    { title: 'Autoestima', fields: ['autoestima_global', 'autopercepcao', 'autoeficacia'] },
    { title: 'Risco', fields: ['risco_nivel', 'risco_ideacao', 'risco_acao_requerida'] },
    { title: 'Diagnósticos e Intervenções', fields: ['diagnosticos_mentais_dsm5_sugeridos', 'intervencao_psicoterapia', 'intervencao_psiquiatria'] },
  ],
  estado_fisio: [
    { title: 'Tireoide', fields: ['end_tireo_status', 'end_tireo_diagnostico', 'end_tireo_acao_terapeutica'] },
    { title: 'Insulina / Glicose', fields: ['end_insgl_status', 'end_insgl_diagnostico', 'end_insgl_acao_terapeutica'] },
    { title: 'Intestino', fields: ['gi_int_status', 'gi_int_diagnostico', 'gi_int_acao_prioritaria'] },
    { title: 'Cardiovascular', fields: ['cv_status', 'cv_pressao_arterial', 'cv_acao'] },
    { title: 'Inflamação', fields: ['infl_sist_nivel', 'infl_sist_causas', 'oxi_nivel'] },
    { title: 'Exames', fields: ['exames_urgente_0_15_dias', 'exames_alta_prioridade_30_dias', 'exames_media_prioridade_60_90_dias'] },
  ],
  integracao: [
    { title: 'Diagnóstico Integrado', fields: ['diagnostico_titulo', 'diagnostico_cid_primario', 'diagnostico_cids_associados', 'diagnostico_sintese_executiva'] },
    { title: 'Metáfora da Casa', fields: ['fundacao_status', 'fundacao_eventos', 'colunas_status', 'colunas_eventos', 'cumeeira_status', 'cumeeira_eventos'] },
    { title: 'Diagnósticos Específicos', fields: ['diagnostico_biologico', 'diagnostico_emocional', 'diagnostico_social', 'diagnostico_energetico', 'diagnostico_espiritual'] },
    { title: 'Confiança', fields: ['nivel_confianca_diagnostico'] },
  ],
  habitos: [
    { title: 'Alimentação', fields: ['pilar1_alimentacao_status_global', 'pilar1_alimentacao_score_qualidade', 'pilar1_alimentacao_problemas_identificados', 'pilar1_intervencao_requerida_nutricional'] },
    { title: 'Atividade Física', fields: ['pilar2_atividade_fisica_status_global', 'pilar2_atividade_fisica_score', 'pilar2_padrao_pratica_exercicio', 'pilar2_prescricao_fase1_objetivo'] },
    { title: 'Sono', fields: ['pilar3_sono_status_global', 'pilar3_sono_score', 'pilar3_padrao_qualidade_subjetiva', 'pilar3_intervencao_prioridade'] },
    { title: 'Gestão de Stress', fields: ['pilar4_stress_status_global', 'pilar4_stress_score', 'pilar4_stress_nivel_atual', 'pilar4_fontes_stress_profissional'] },
    { title: 'Espiritualidade', fields: ['pilar5_espiritualidade_status_global', 'pilar5_espiritualidade_score', 'pilar5_espiritualidade_praticas_atuais'] },
    { title: 'Ritmo Circadiano', fields: ['ritmo_circadiano_status', 'ritmo_circadiano_problemas', 'ritmo_circadiano_impacto'] },
    { title: 'Resumo', fields: ['score_habitos_vida_geral', 'prioridades_intervencao_habitos'] },
  ],
};

// ── Data key map per subsection ─────────────────────
const DATA_KEYS: Record<string, string> = {
  principal: 'diagnostico_principal',
  estado_geral: 'estado_geral',
  estado_mental: 'estado_mental',
  estado_fisio: 'estado_fisiologico',
  integracao: 'agente_integracao_diagnostica',
  habitos: 'agente_habitos_vida_sistemica',
};

const TABLE_PREFIXES: Record<string, string> = {
  principal: 'd_diagnostico_principal',
  estado_geral: 'd_estado_geral',
  estado_mental: 'd_estado_mental',
  estado_fisio: 'd_estado_fisiologico',
  integracao: 'd_agente_integracao_diagnostica',
  habitos: 'd_agente_habitos_vida_sistemica',
};

// ── Styles ──────────────────────────────────────────
const emptyMsg: React.CSSProperties = {
  fontSize: '.875rem', color: 'var(--c2-text-muted)', fontStyle: 'italic',
};

const fieldWrapper: React.CSSProperties = {
  paddingLeft: 12, borderLeft: '2px solid var(--c2-border)', marginBottom: 6,
};

const subGroupHeader: React.CSSProperties = {
  fontSize: 12, fontWeight: 600, color: 'var(--c2-primary)',
  textTransform: 'uppercase', letterSpacing: '0.04em',
  marginTop: 16, marginBottom: 8, paddingBottom: 4,
  borderBottom: '1px solid var(--c2-border)',
};

// ── Topic divider ───────────────────────────────────
const Divider = () => <div style={{ margin: '1.5rem 0', borderTop: '1px solid var(--c2-border)' }} />;

// ── Topic header with edit button ───────────────────
function TopicHeader({ title, isEditing, onToggleEdit }: { title: string; isEditing: boolean; onToggleEdit: () => void }) {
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
      {!readOnly && (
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

// ── Render grouped fields ───────────────────────────
function renderGroupedFields(
  sectionData: Record<string, any> | null | undefined,
  groups: { title: string; fields: string[] }[],
  onSave: (fp: string, val: string, cid: string) => Promise<void>,
  consultaId: string,
  prefix: string,
  forceEdit?: boolean,
) {
  if (!sectionData) return <p style={emptyMsg}>Nenhum dado disponível.</p>;

  let hasAnyField = false;

  const content = groups.map((group, gi) => {
    const fieldsWithValue = group.fields.filter(f => {
      const v = sectionData[f];
      return v !== null && v !== undefined && v !== '';
    });

    if (fieldsWithValue.length === 0) return null;
    hasAnyField = true;

    return (
      <div key={gi}>
        <div style={subGroupHeader}>{group.title}</div>
        {fieldsWithValue.map(key => (
          <div key={key} style={fieldWrapper}>
            <DataField
              label={key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
              value={sectionData[key]}
              fieldPath={`${prefix}.${key}`}
              consultaId={consultaId}
              onSave={onSave}
              forceEdit={forceEdit}
              etapa="diagnostico"
            />
          </div>
        ))}
      </div>
    );
  });

  if (!hasAnyField) return <p style={emptyMsg}>Nenhum dado disponível.</p>;
  return <>{content}</>;
}

// ── Component ────────────────────────────────────────
export default function DiagnosticoSection({ consultaId }: { consultaId: string }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('principal');
  const [editingSections, setEditingSections] = useState<Record<string, boolean>>({});
  const { saveDiagnosticoField } = useFieldEditor();
  const { readOnly } = useProtocolChanges();

  // ── Anamnese personalizada (templates custom anexados após o diagnóstico) ──
  const { templates, createTemplate, updateTemplate, deleteTemplate } = useAnalysisTemplates();
  const [managerOpen, setManagerOpen] = useState(false);
  const [managerInitialId, setManagerInitialId] = useState<string | null>(null);
  const [appendedTemplateIds, setAppendedTemplateIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(DIAG_APPENDED_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((x: unknown) => typeof x === 'string') : [];
    } catch { return []; }
  });
  const toggleAppendedTemplate = (id: string, checked: boolean) => {
    setAppendedTemplateIds(prev => {
      const next = checked
        ? Array.from(new Set([...prev, id]))
        : prev.filter(x => x !== id);
      try { localStorage.setItem(DIAG_APPENDED_STORAGE_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  };
  const appendedTemplates: CustomAnalysisTemplate[] = useMemo(() => {
    return appendedTemplateIds
      .map(id => templates.find(t => t.id === id))
      .filter((t): t is CustomAnalysisTemplate => !!t);
  }, [appendedTemplateIds, templates]);
  const [customFieldValues, setCustomFieldValues] = useState<Record<string, string>>({});
  const handleCustomFieldChange = async (fieldId: string, value: string) => {
    setCustomFieldValues(prev => ({ ...prev, [`${consultaId}:${fieldId}`]: value }));
  };

  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const setSectionRef = (id: string) => (el: HTMLElement | null) => { sectionRefs.current[id] = el; };

  const toggleSectionEdit = (id: string) => {
    setEditingSections(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // ── Carrossel de anchor tabs (mesmo padrão da Anamnese) ──
  const tabsTrackRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // Listener do evento global para abrir o modal de personalização
  useEffect(() => {
    const handler = () => { setManagerInitialId(null); setManagerOpen(true); };
    window.addEventListener('diagnostico:open-customizer', handler);
    return () => window.removeEventListener('diagnostico:open-customizer', handler);
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await gatewayClient.get(`/diagnostico/${consultaId}`);
        if (res.success) setData(res);
      } catch {}
      setLoading(false);
    })();
  }, [consultaId]);

  useEffect(() => {
    if (loading) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActiveTab((visible.target as HTMLElement).dataset.subId || 'principal');
      },
      { rootMargin: '-20% 0px -70% 0px', threshold: 0 }
    );
    Object.values(sectionRefs.current).forEach(el => el && observer.observe(el));
    return () => observer.disconnect();
  }, [loading, appendedTemplateIds, templates]);

  // Atualiza estado das setas do carrossel (scroll / resize)
  useEffect(() => {
    if (loading) return;
    const el = tabsTrackRef.current;
    if (!el) return;
    const update = () => {
      const hasOverflow = el.scrollWidth - el.clientWidth > 2;
      setCanScrollLeft(hasOverflow && el.scrollLeft > 2);
      setCanScrollRight(hasOverflow && el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
    };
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
  }, [loading, appendedTemplateIds, templates]);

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
    if (btnLeft < viewLeft) {
      el.scrollTo({ left: btnLeft - 24, behavior: 'smooth' });
    } else if (btnRight > viewRight) {
      el.scrollTo({ left: btnRight - el.clientWidth + 24, behavior: 'smooth' });
    }
  }, [activeTab]);

  if (loading) return <div className="c2-loading" style={{ padding: '3rem' }}><div className="c2-spinner" /></div>;

  const scrollToSection = (id: string) => {
    const el = sectionRefs.current[id];
    if (el) {
      setActiveTab(id);
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const onSave = saveDiagnosticoField;

  const scrollTabsBy = (direction: 1 | -1) => {
    const el = tabsTrackRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.7, behavior: 'smooth' });
  };

  return (
    <div style={{ width: '100%', minWidth: 0 }}>

      {/* ── Anchor tabs: carrossel horizontal com setas (mesmo padrão da Anamnese) ── */}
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
          {SUBSECTIONS.map((s) => (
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

      {/* ── Single main card with all topics ── */}
      <div style={{
        background: 'var(--c2-surface)', border: '1px solid var(--c2-border)',
        borderRadius: 'var(--c2-radius)', padding: '1.5rem 2rem',
      }}>
        {SUBSECTIONS.map((sub, i) => (
          <div key={sub.id}>
            {i > 0 && <Divider />}
            <div ref={setSectionRef(sub.id)} data-sub-id={sub.id} style={{ scrollMarginTop: '5rem' }}>
              <TopicHeader
                title={sub.label}
                isEditing={!!editingSections[sub.id]}
                onToggleEdit={() => toggleSectionEdit(sub.id)}
              />
              {renderGroupedFields(
                data?.[DATA_KEYS[sub.id]],
                GROUPS[sub.id],
                onSave,
                consultaId,
                TABLE_PREFIXES[sub.id],
                !!editingSections[sub.id],
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ── Anamneses personalizadas anexadas ao final ── */}
      {appendedTemplates.map((tpl) => {
        const customs = tpl.sections.filter((s): s is CustomSection => s.kind === 'custom');
        return (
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
            <div style={{
              display: 'flex', alignItems: 'center', gap: '.5rem',
              padding: '.875rem 1.5rem',
              background: 'linear-gradient(90deg, rgba(71, 101, 235, .1), rgba(71, 101, 235, .02))',
              borderBottom: '2px solid var(--c2-primary)',
            }}>
              <Sparkles size={14} style={{ color: 'var(--c2-primary)', flexShrink: 0 }} />
              <span style={{
                fontSize: '.6875rem', fontWeight: 700, letterSpacing: '.08em',
                textTransform: 'uppercase', color: 'var(--c2-primary)',
              }}>Anamnese personalizada</span>
              <span style={{ color: 'var(--c2-text-muted)' }}>·</span>
              <span style={{ fontSize: '.875rem', fontWeight: 600, color: 'var(--c2-text)' }}>{tpl.name}</span>
            </div>
            <div style={{ padding: '1.5rem 2rem' }}>
              {customs.length === 0 ? (
                <p style={{ ...emptyMsg, textAlign: 'center', padding: '1rem' }}>
                  Esta anamnese não possui tópicos.
                </p>
              ) : customs.map((s, i) => (
                <div key={`${tpl.id}:${s.id}`}>
                  {i > 0 && <Divider />}
                  <TopicHeader title={s.title || '(sem título)'} isEditing={false} onToggleEdit={() => {}} />
                  {s.fields.length === 0 ? (
                    <p style={emptyMsg}>Esta seção não possui campos configurados.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      {s.fields.map(f => (
                        <div key={f.id} style={fieldWrapper}>
                          <DataField
                            label={f.label}
                            value={customFieldValues[`${consultaId}:${f.id}`] ?? ''}
                            fieldPath={`custom.${s.id}.${f.id}`}
                            consultaId={consultaId}
                            onSave={(_, val) => handleCustomFieldChange(f.id, val)}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}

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
