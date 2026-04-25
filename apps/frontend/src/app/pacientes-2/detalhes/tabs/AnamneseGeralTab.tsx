'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { gatewayClient } from '@/lib/gatewayClient';
import Link from 'next/link';
import {
  Plus, FileText, FileDown, Eye, Edit, Trash2, X, ChevronDown,
  User, Ruler, Utensils, Activity, Pill, Heart, Moon
} from 'lucide-react';

// ── Types ────────────────────────────────────────────
interface AnamneseData {
  nome_completo?: string; cpf?: string; email?: string; genero?: string;
  data_nascimento?: string; idade?: number; tipo_saguineo?: string;
  estado_civil?: string; profissao?: string;
  altura?: string; peso_atual?: string; peso_antigo?: string; peso_desejado?: string;
  objetivo_principal?: string;
  proteinas?: string[]; carboidratos?: string[]; vegetais?: string[];
  legumes?: string[]; leguminosas?: string[]; gorduras?: string[]; frutas?: string[];
  patrica_atividade_fisica?: string; frequencia_deseja_treinar?: string;
  modalidades_atividade?: string[]; restricao_movimento?: string;
  medicamentos?: string[]; suplementos?: string[]; condicoes_saude?: string[]; cirurgias?: string;
  velocidade_mastigacao?: string; alergias_alimentares?: string[];
  desconforto_intestinal?: string[]; escala_bristol?: number; avaliacao_intestinal?: number;
  qualidade_sono?: number; consumo_agua_litros?: number; cor_urina?: string;
  pratica_jejum_intermitente?: string;
  NecessidadeEnergeticaDiaria?: string; informacoes_importantes?: string;
}

interface AnamneseEntry {
  id: string; titulo: string; tipo: string; created_at: string; status: string; conteudo_texto?: string; data: AnamneseData;
}

// ── Helpers ──────────────────────────────────────────
function fmtDate(d: string) { const dt = new Date(d + 'T00:00:00'); return `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()}`; }

const BRISTOL: Record<number, string> = {
  1: 'Tipo 1 — Carocos duros separados', 2: 'Tipo 2 — Forma de salsicha com carocos',
  3: 'Tipo 3 — Salsicha com rachaduras', 4: 'Tipo 4 — Salsicha lisa e macia (ideal)',
  5: 'Tipo 5 — Pedacos macios', 6: 'Tipo 6 — Pedacos fofos irregulares', 7: 'Tipo 7 — Aquoso',
};

// ── Sub-components ───────────────────────────────────
function SectionCard({ id, icon, title, children, sections, toggle }: {
  id: string; icon: React.ReactNode; title: string; children: React.ReactNode;
  sections: Record<string, boolean>; toggle: (k: string) => void;
}) {
  const open = !!sections[id];
  return (
    <div style={{ border: '1px solid var(--border-color)', borderRadius: '.75rem' }}>
      <div onClick={() => toggle(id)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '.875rem 1rem', background: 'var(--bg-primary)', cursor: 'pointer', userSelect: 'none', transition: 'background .15s ease' }}
        onMouseEnter={e => (e.currentTarget.style.background = 'var(--hover-bg, #e8f0f4)')}
        onMouseLeave={e => (e.currentTarget.style.background = 'var(--bg-primary)')}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
          <div className="antro-header-icon" style={{ width: 28, height: 28 }}>{icon}</div>
          <span style={{ fontSize: '.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>{title}</span>
        </div>
        <ChevronDown size={15} style={{ color: 'var(--text-secondary)', transition: 'transform .25s ease', transform: open ? 'rotate(180deg)' : 'none' }} />
      </div>
      {open && <div style={{ padding: '1rem' }}>{children}</div>}
    </div>
  );
}

function Field({ label, value }: { label: string; value: string | number | undefined }) {
  return (
    <div>
      <div style={{ fontSize: '.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.5px', color: 'var(--text-secondary)', marginBottom: '3px' }}>{label}</div>
      <div style={{ fontSize: '.875rem', fontWeight: 500, color: 'var(--text-primary)' }}>{value || '—'}</div>
    </div>
  );
}

function Chips({ items, color }: { items: string[] | string | undefined; color: string }) {
  const arr = Array.isArray(items) ? items : typeof items === 'string' ? items.split(',').map(s => s.trim()).filter(Boolean) : [];
  if (!arr.length) return <span style={{ fontSize: '.8125rem', color: 'var(--text-secondary)' }}>Nenhum selecionado</span>;
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
      {arr.map((item, i) => (
        <span key={i} className="anamnese-chip" style={{ display: 'inline-flex', alignItems: 'center', padding: '4px 10px', borderRadius: '100px', fontSize: '.75rem', fontWeight: 600, background: `${color}12`, color, border: `1px solid ${color}25` }}>{item}</span>
      ))}
    </div>
  );
}

function ScoreBar({ label, value, max = 10, color }: { label: string; value: number | undefined; max?: number; color: string }) {
  const v = value ?? 0;
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
        <span style={{ fontSize: '.8125rem', fontWeight: 500, color: 'var(--text-secondary)' }}>{label}</span>
        <span className="anamnese-score-value" style={{ fontSize: '.875rem', fontWeight: 700, color }}>{v}/{max}</span>
      </div>
      <div style={{ height: '8px', borderRadius: '4px', background: 'var(--border-color)' }}>
        <div className="anamnese-score-bar" style={{ height: '100%', width: `${(v / max) * 100}%`, borderRadius: '4px', background: color, transition: 'width .4s ease' }} />
      </div>
    </div>
  );
}

function ChipCategory({ label, items, color }: { label: string; items: string[] | string | undefined; color: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <span style={{ fontSize: '.8125rem', fontWeight: 600, color: 'var(--text-primary)' }}>{label}</span>
      <Chips items={items} color={color} />
    </div>
  );
}

// ── Main Component ───────────────────────────────────
export default function AnamneseGeralTab({ patientId }: { patientId: string }) {
  const [anamneses, setAnamneses] = useState<AnamneseEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<AnamneseEntry | null>(null);
  const [sections, setSections] = useState<Record<string, boolean>>({});
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const anyModalOpen = !!(confirmDelete || selected);

  useEffect(() => {
    if (anyModalOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [anyModalOpen]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await gatewayClient.get(`/patients/${patientId}/anamneses`);
        if (res.success && res.anamneses) setAnamneses(res.anamneses);
      } catch {}
      setLoading(false);
    })();
  }, [patientId]);

  const toggle = (k: string) => setSections(p => ({ ...p, [k]: !p[k] }));

  if (loading) return <div className="det-loading" style={{ padding: '3rem' }}><div className="det-spinner" /></div>;

  // Detail view content (used inside portal)
  const renderDetail = (sel: AnamneseEntry) => {
    const d = sel.data;
    return (
      <>
        {/* Section 1: Dados Cadastrais */}
        <SectionCard id="cadastrais" icon={<User size={16} />} title="Dados Cadastrais" sections={sections} toggle={toggle}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem 1.5rem' }}>
            <Field label="Nome completo" value={d.nome_completo} />
            <Field label="CPF" value={d.cpf} />
            <Field label="Email" value={d.email} />
            <Field label="Gênero" value={d.genero} />
            <Field label="Nascimento" value={d.data_nascimento ? fmtDate(d.data_nascimento) : undefined} />
            <Field label="Idade" value={d.idade ? `${d.idade} anos` : undefined} />
            <Field label="Tipo sanguíneo" value={d.tipo_saguineo} />
            <Field label="Estado civil" value={d.estado_civil} />
            <Field label="Profissão" value={d.profissao} />
          </div>
        </SectionCard>

        {/* Section 2: Medidas */}
        <SectionCard id="medidas" icon={<Ruler size={16} />} title="Medidas" sections={sections} toggle={toggle}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
            <Field label="Peso atual" value={d.peso_atual ? `${d.peso_atual} kg` : undefined} />
            <Field label="Altura" value={d.altura ? `${d.altura} cm` : undefined} />
            <Field label="Peso anterior" value={d.peso_antigo ? `${d.peso_antigo} kg` : undefined} />
            <Field label="Peso desejado" value={d.peso_desejado ? `${d.peso_desejado} kg` : undefined} />
          </div>
          {d.peso_atual && d.peso_desejado && (
            <div style={{ marginTop: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.75rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                <span>Peso desejado: {d.peso_desejado} kg</span>
                <span>Atual: {d.peso_atual} kg</span>
              </div>
              <div style={{ height: '6px', borderRadius: '3px', background: 'var(--border-color)', position: 'relative' }}>
                <div style={{ position: 'absolute', height: '100%', width: `${Math.min(100, (parseFloat(d.peso_desejado) / parseFloat(d.peso_atual)) * 100)}%`, borderRadius: '3px', background: 'var(--primary-color)' }} />
              </div>
            </div>
          )}
        </SectionCard>

        {/* Section 3: Preferencias Alimentares */}
        <SectionCard id="alimentares" icon={<Utensils size={16} />} title="Preferências Alimentares" sections={sections} toggle={toggle}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <ChipCategory label="Proteínas" items={d.proteinas} color="var(--primary-color)" />
            <ChipCategory label="Carboidratos" items={d.carboidratos} color="var(--primary-color)" />
            <ChipCategory label="Vegetais" items={d.vegetais} color="var(--primary-color)" />
            <ChipCategory label="Legumes" items={d.legumes} color="var(--primary-color)" />
            <ChipCategory label="Leguminosas" items={d.leguminosas} color="var(--primary-color)" />
            <ChipCategory label="Gorduras boas" items={d.gorduras} color="var(--primary-color)" />
            <ChipCategory label="Frutas" items={d.frutas} color="var(--primary-color)" />
          </div>
        </SectionCard>

        {/* Section 4: Atividade Fisica */}
        <SectionCard id="atividade" icon={<Activity size={16} />} title="Atividade Física e Saúde" sections={sections} toggle={toggle}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem 1.5rem', marginBottom: '1rem' }}>
            <Field label="Pratica atividade física" value={d.patrica_atividade_fisica} />
            <Field label="Frequência desejada" value={d.frequencia_deseja_treinar} />
            <Field label="Restrições" value={d.restricao_movimento} />
          </div>
          {d.modalidades_atividade && d.modalidades_atividade.length > 0 && (
            <ChipCategory label="Modalidades" items={d.modalidades_atividade} color="#16a34a" />
          )}
          {d.objetivo_principal && (
            <div style={{ marginTop: '1rem' }}>
              <Field label="Objetivo principal" value={d.objetivo_principal} />
            </div>
          )}
        </SectionCard>

        {/* Section 5: Saude e Medicamentos */}
        <SectionCard id="medicamentos" icon={<Pill size={16} />} title="Saúde e Medicamentos" sections={sections} toggle={toggle}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <ChipCategory label="Medicamentos contínuos" items={d.medicamentos} color="#1e3a5f" />
            <ChipCategory label="Suplementos" items={d.suplementos} color="#06b6d4" />
            <ChipCategory label="Condições diagnosticadas" items={d.condicoes_saude} color="#ef4444" />
            <Field label="Cirurgias anteriores" value={d.cirurgias} />
          </div>
        </SectionCard>

        {/* Section 6: Saude Digestiva */}
        <SectionCard id="digestiva" icon={<Heart size={16} />} title="Saúde Digestiva" sections={sections} toggle={toggle}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem 1.5rem', marginBottom: '1rem' }}>
            <Field label="Mastigação e ritmo" value={d.velocidade_mastigacao} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1rem' }}>
            <ChipCategory label="Alergias ou sensibilidades" items={d.alergias_alimentares} color="#ef4444" />
            <ChipCategory label="Desconfortos intestinais" items={d.desconforto_intestinal} color="#eab308" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <Field label="Escala de Bristol" value={d.escala_bristol ? BRISTOL[d.escala_bristol] : undefined} />
            </div>
            <ScoreBar label="Avaliação do intestino" value={d.avaliacao_intestinal} color="#16a34a" />
          </div>
        </SectionCard>

        {/* Section 7: Sono, Agua e Jejum */}
        <SectionCard id="sono" icon={<Moon size={16} />} title="Sono, Água e Jejum" sections={sections} toggle={toggle}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <ScoreBar label="Avaliação do sono" value={d.qualidade_sono} color="#1e3a5f" />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem 1.5rem' }}>
              <Field label="Consumo diário de água" value={d.consumo_agua_litros ? `${d.consumo_agua_litros} L/dia` : undefined} />
              <Field label="Cor da urina habitual" value={d.cor_urina} />
              <Field label="Pratica jejum intermitente" value={d.pratica_jejum_intermitente} />
            </div>
          </div>
        </SectionCard>

        {/* Info adicional */}
        {d.informacoes_importantes && (
          <div style={{ padding: '0 .25rem' }}>
            <Field label="Informações adicionais" value={d.informacoes_importantes} />
          </div>
        )}
      </>
    );
  };

  // ── List View ──
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="det-section-header">
        <h2 className="det-section-title">Anamnese Geral</h2>
        <Link href={`/anamnese-inicial?paciente_id=${patientId}`} className="det-btn det-btn-primary" style={{ textDecoration: 'none' }}>
          <Plus size={16} /> Nova anamnese
        </Link>
      </div>

      {anamneses.length === 0 ? (
        <div className="det-card"><div className="det-empty">
          <div className="det-empty-icon"><FileText size={24} /></div>
          <h4>Nenhuma anamnese registrada</h4>
          <p>Envie a anamnese inicial para este paciente.</p>
        </div></div>
      ) : (
        <div className="det-card" style={{ padding: 0, overflow: 'hidden' }}>
          {anamneses.map((a, i) => (
            <div key={a.id} className="det-list-item">
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                  <span style={{ fontSize: '.9375rem', fontWeight: 600, color: 'var(--text-primary)' }}>{a.titulo}</span>
                  <span className={`det-badge ${a.status === 'preenchida' ? 'success' : 'warning'}`}>{a.status === 'preenchida' ? 'Preenchida' : 'Pendente'}</span>
                </div>
                <div style={{ fontSize: '.75rem', color: 'var(--text-secondary)', marginTop: '3px' }}>Criado em {fmtDate(a.created_at)}</div>
              </div>
              <div style={{ display: 'flex', gap: '.375rem', flexShrink: 0 }}>
                <button className="det-btn det-btn-primary det-btn-sm" onClick={() => setSelected(a)}><Eye size={13} /> Visualizar</button>
                <Link href={`/anamnese-inicial?paciente_id=${patientId}`} className="det-btn det-btn-secondary det-btn-sm" style={{ textDecoration: 'none' }}><Edit size={13} /> Editar</Link>
                <button className="det-btn det-btn-secondary det-btn-sm"><FileDown size={13} /> PDF</button>
                <button className="det-btn det-btn-sm" style={{ background: 'transparent', border: '1px solid var(--border-color)', color: '#ef4444' }} onClick={() => setConfirmDelete(a.id)}><Trash2 size={13} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selected && createPortal(
        <div className="portal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelected(null); }}>
          <div className="portal-modal" style={{ maxWidth: selected.tipo === 'inicial' ? 960 : 640, maxHeight: '90vh' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.25rem 1.75rem', borderBottom: '1px solid var(--border-color)', flexShrink: 0 }}>
              <div>
                <h3 style={{ fontSize: '1.1875rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{selected.titulo}</h3>
                <span style={{ fontSize: '.8125rem', color: 'var(--text-secondary)' }}>
                  {selected.tipo === 'inicial' ? 'Preenchido' : 'Registrado'} em {fmtDate(selected.created_at)}
                </span>
              </div>
              <button className="det-modal-close" onClick={() => setSelected(null)}><X size={18} /></button>
            </div>
            <div style={{ padding: '1.25rem 1.75rem', display: 'flex', flexDirection: 'column', gap: '.75rem', overflowY: 'auto', flex: 1 }}>
              {selected.tipo === 'inicial' ? renderDetail(selected) : (
                <div style={{ whiteSpace: 'pre-wrap', fontSize: '.9375rem', lineHeight: 1.7, color: 'var(--text-primary)' }}>
                  {selected.conteudo_texto || 'Sem conteúdo registrado.'}
                </div>
              )}
            </div>
          </div>
        </div>,
      document.body)}

      {/* Delete Modal */}
      {confirmDelete && createPortal(
        <div className="portal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setConfirmDelete(null); }}>
          <div className="portal-modal" style={{ maxWidth: 400 }}>
            <div className="det-modal-body" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'rgba(239,68,68,.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto .75rem', color: '#ef4444' }}><Trash2 size={24} /></div>
              <h3 style={{ fontSize: '1.0625rem', fontWeight: 600, margin: '0 0 .5rem' }}>Excluir anamnese?</h3>
              <p style={{ fontSize: '.875rem', color: 'var(--text-secondary)', margin: '0 0 1.25rem' }}>Esta ação não pode ser desfeita.</p>
              <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'center' }}>
                <button className="det-btn det-btn-secondary" onClick={() => setConfirmDelete(null)}>Cancelar</button>
                <button className="det-btn" style={{ background: '#ef4444', color: '#fff' }} onClick={() => { setAnamneses(prev => prev.filter(a => a.id !== confirmDelete)); setConfirmDelete(null); }}><Trash2 size={14} /> Excluir</button>
              </div>
            </div>
          </div>
        </div>,
      document.body)}
    </div>
  );
}
