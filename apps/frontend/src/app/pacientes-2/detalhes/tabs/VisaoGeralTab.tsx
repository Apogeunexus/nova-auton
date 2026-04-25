'use client';

import AcompanhamentoTab from './AcompanhamentoTab';
import {
  Mail, Phone, MapPin, Calendar, Heart,
  Moon, Activity, Utensils, Scale
} from 'lucide-react';

interface Patient {
  id: string; name: string; email?: string; phone?: string; city?: string; state?: string;
  birth_date?: string; gender?: string; cpf?: string; address?: string; status: string;
  created_at: string; updated_at: string; profile_pic?: string;
}

interface PatientMetrics {
  media_sono: { score: number; tempo_medio_horas?: number } | null;
  atividade_fisica: { score: number; tempo_medio_horas?: number; intensidade_media?: number } | null;
  alimentacao: { score: number; refeicoes_media?: number; agua_media_litros?: number } | null;
  equilibrio_geral: number | null;
  total_registros: number;
  periodo_dias: number;
}

function fmtDate(d: string) {
  const dt = new Date(d);
  return `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()}`;
}

function calcAge(b: string) {
  const bd = new Date(b), n = new Date();
  let a = n.getFullYear() - bd.getFullYear();
  if (n.getMonth() < bd.getMonth() || (n.getMonth() === bd.getMonth() && n.getDate() < bd.getDate())) a--;
  return a;
}

function fmt(v: number) { return v.toFixed(1).replace('.', ','); }

export default function VisaoGeralTab({ patient, metrics, patientId }: { patient: Patient; metrics: PatientMetrics | null; patientId: string }) {
  const age = patient.birth_date ? calcAge(patient.birth_date) : null;
  const gender = patient.gender === 'M' ? 'Masculino' : patient.gender === 'F' ? 'Feminino' : patient.gender === 'O' ? 'Outro' : '—';

  const infoItems = [
    { label: 'Nascimento', value: patient.birth_date ? `${fmtDate(patient.birth_date)}` : '—', sub: age ? `${age} anos` : undefined },
    { label: 'Gênero', value: gender },
    { label: 'CPF', value: patient.cpf || '—' },
    { label: 'Cidade / Estado', value: patient.city && patient.state ? `${patient.city} / ${patient.state}` : '—' },
    { label: 'Endereço', value: patient.address || '—' },
    { label: 'Cadastrado em', value: fmtDate(patient.created_at) },
  ].filter(i => i.value !== '—');

  const metricItems = [
    { icon: <Moon size={20} />, label: 'Sono', score: metrics?.media_sono?.score ?? null, detail: metrics?.media_sono?.tempo_medio_horas ? `~${metrics.media_sono.tempo_medio_horas}h` : undefined, color: '#1e3a5f' },
    { icon: <Activity size={20} />, label: 'Atividade', score: metrics?.atividade_fisica?.score ?? null, detail: metrics?.atividade_fisica?.tempo_medio_horas ? `~${metrics.atividade_fisica.tempo_medio_horas}h/sem` : undefined, color: '#16a34a' },
    { icon: <Utensils size={20} />, label: 'Alimentação', score: metrics?.alimentacao?.score ?? null, detail: metrics?.alimentacao ? `${metrics.alimentacao.refeicoes_media} ref.` : undefined, color: '#eab308' },
    { icon: <Scale size={20} />, label: 'Equilíbrio', score: metrics?.equilibrio_geral ?? null, color: '#3b82f6' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* ── Sobre o paciente ── */}
      <div>
        <div style={{ fontSize: '.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--text-secondary)', marginBottom: '.75rem' }}>
          Sobre o paciente
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.375rem' }}>
          {infoItems.map((item, i) => (
            <span key={i} style={{
              fontSize: '.8125rem', color: 'var(--text-primary)', padding: '5px 0',
              display: 'inline-flex', alignItems: 'center', gap: '4px',
            }}>
              <span style={{ fontWeight: 400, color: 'var(--text-secondary)' }}>{item.label}</span>
              <span style={{ fontWeight: 600 }}>{item.value}</span>
              {item.sub && <span style={{ fontSize: '.75rem', color: 'var(--text-secondary)' }}>({item.sub})</span>}
              {i < infoItems.length - 1 && <span style={{ color: 'var(--border-color)', margin: '0 6px' }}>·</span>}
            </span>
          ))}
        </div>
      </div>

      {/* ── Divider ── */}
      <div style={{ height: '1px', background: 'var(--border-color)' }} />

      {/* ── Check-in Diário ── */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div style={{ fontSize: '.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--text-secondary)' }}>
            Check-in Diário
          </div>
          {metrics && metrics.total_registros > 0 && (
            <span style={{ fontSize: '.75rem', color: 'var(--text-secondary)' }}>
              {metrics.periodo_dias} dias · {metrics.total_registros} registros
            </span>
          )}
        </div>

        {!metrics || metrics.total_registros === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '.875rem' }}>
            Nenhum registro de check-in encontrado.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '.75rem' }}>
            {metricItems.map((m, i) => (
              <div key={i} className="det-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
                <div style={{ width: 40, height: 40, borderRadius: '.75rem', background: `${m.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: m.color }}>{m.icon}</div>
                <span style={{ fontSize: '.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>{m.label}</span>
                <div>
                  <span style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-.5px' }}>{m.score !== null ? fmt(m.score) : '—'}</span>
                  <span style={{ fontSize: '.875rem', color: 'var(--text-secondary)', marginLeft: '2px' }}>/10</span>
                </div>
                {m.detail && <span style={{ fontSize: '.75rem', color: 'var(--text-secondary)' }}>{m.detail}</span>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Acompanhamento ── */}
      <AcompanhamentoTab patientId={patientId} />
    </div>
  );
}
