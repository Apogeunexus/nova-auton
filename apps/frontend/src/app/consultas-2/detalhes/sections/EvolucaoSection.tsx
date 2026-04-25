'use client';

import {
  TrendingUp, TrendingDown, Minus, Weight, Ruler, Droplet,
  Activity, Moon, Apple, Calendar, CheckCircle, AlertTriangle
} from 'lucide-react';

interface Props {
  consultaId: string;
  patientId?: string;
}

// ── Mock data ───────────────────────────────────────
const HISTORICO_PESO = [
  { data: 'Jan/26', valor: 86 },
  { data: 'Fev/26', valor: 84.5 },
  { data: 'Mar/26', valor: 83.2 },
  { data: 'Abr/26', valor: 82 },
];

const INDICADORES = [
  { label: 'Peso', valor: '82 kg', anterior: '83.2 kg', trend: 'down' as const, icon: <Weight size={16} /> },
  { label: 'IMC', valor: '25.9', anterior: '26.3', trend: 'down' as const, icon: <Ruler size={16} /> },
  { label: 'Glicemia', valor: '92 mg/dL', anterior: '98 mg/dL', trend: 'down' as const, icon: <Droplet size={16} /> },
  { label: 'Pressão', valor: '120/80', anterior: '130/85', trend: 'down' as const, icon: <Activity size={16} /> },
  { label: 'Sono', valor: '7.5h', anterior: '6h', trend: 'up' as const, icon: <Moon size={16} /> },
  { label: 'Alimentação', valor: '4 ref/dia', anterior: '3 ref/dia', trend: 'up' as const, icon: <Apple size={16} /> },
];

const TIMELINE = [
  { data: '10/04/2026', titulo: 'Consulta atual', notas: 'Paciente relata melhora no sono e disposição. Peso em tendência de queda. Manter protocolo alimentar e suplementação.', status: 'atual' as const },
  { data: '12/03/2026', titulo: '3ª Consulta', notas: 'Ajuste na suplementação de Vitamina D. Redução de 1.3 kg. Incluído treino de força 3x/semana.', status: 'ok' as const },
  { data: '10/02/2026', titulo: '2ª Consulta', notas: 'Início do protocolo alimentar. Paciente aderente à suplementação. Redução de 1.5 kg desde a primeira consulta.', status: 'ok' as const },
  { data: '15/01/2026', titulo: '1ª Consulta', notas: 'Avaliação inicial. Peso 86 kg, IMC 27.2. Queixa de cansaço, sono irregular. Solicitados exames laboratoriais.', status: 'alerta' as const },
];

const trendIcon = (t: 'up' | 'down' | 'stable') => {
  if (t === 'up') return <TrendingUp size={13} />;
  if (t === 'down') return <TrendingDown size={13} />;
  return <Minus size={13} />;
};

export default function EvolucaoSection({ consultaId, patientId }: Props) {
  const pesoMax = Math.max(...HISTORICO_PESO.map(h => h.valor));
  const pesoMin = Math.min(...HISTORICO_PESO.map(h => h.valor));
  const range = pesoMax - pesoMin || 1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

      {/* Indicadores em grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '.75rem' }}>
        {INDICADORES.map((ind, i) => {
          const isGood = (ind.label === 'Sono' || ind.label === 'Alimentação') ? ind.trend === 'up' : ind.trend === 'down';
          const color = isGood ? '#16a34a' : ind.trend === 'stable' ? 'var(--c2-text-muted)' : '#f59e0b';
          return (
            <div key={i} style={{
              background: 'var(--c2-surface)', border: '1px solid var(--c2-border)',
              borderRadius: 'var(--c2-radius)', padding: '1rem 1.25rem',
              display: 'flex', alignItems: 'center', gap: '.75rem',
            }}>
              <div style={{
                width: 36, height: 36, borderRadius: '.5rem',
                background: 'rgba(30,58,95,.06)', color: 'var(--c2-primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                {ind.icon}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.5px', color: 'var(--c2-text-muted)' }}>
                  {ind.label}
                </div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--c2-text)' }}>
                  {ind.valor}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '.75rem', fontWeight: 600, color }}>
                  {trendIcon(ind.trend)}
                </span>
                <span style={{ fontSize: '.6875rem', color: 'var(--c2-text-muted)' }}>
                  ant: {ind.anterior}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Peso + Timeline lado a lado */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '.75rem' }}>
        {/* Gráfico de peso — barras verticais */}
        <div style={{
          background: 'var(--c2-surface)', border: '1px solid var(--c2-border)',
          borderRadius: 'var(--c2-radius)', padding: '1.25rem',
          display: 'flex', flexDirection: 'column',
        }}>
          <div style={{ fontSize: '.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.5px', color: 'var(--c2-text-muted)', marginBottom: '.75rem' }}>
            Evolução do Peso
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '.5rem', flex: 1, minHeight: 180 }}>
            {HISTORICO_PESO.map((h, i) => {
              const barH = 120 + ((h.valor - pesoMin) / (range || 1)) * 60;
              const isLast = i === HISTORICO_PESO.length - 1;
              return (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                  <span style={{ fontSize: '.75rem', fontWeight: 700, color: isLast ? 'var(--c2-primary)' : 'var(--c2-text)' }}>
                    {h.valor}
                  </span>
                  <div style={{
                    width: '100%', borderRadius: '.375rem .375rem 0 0',
                    height: barH,
                    background: isLast ? 'var(--c2-primary)' : 'rgba(30,58,95,.1)',
                  }} />
                  <span style={{ fontSize: '.6875rem', color: 'var(--c2-text-muted)' }}>{h.data}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Timeline de consultas */}
        <div style={{
          background: 'var(--c2-surface)', border: '1px solid var(--c2-border)',
          borderRadius: 'var(--c2-radius)', padding: '1.25rem',
        }}>
        <div style={{ fontSize: '.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.5px', color: 'var(--c2-text-muted)', marginBottom: '1rem' }}>
          Histórico de Acompanhamento
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {TIMELINE.map((item, i) => {
            const isLast = i === TIMELINE.length - 1;
            return (
              <div key={i} style={{ display: 'flex', gap: '1rem', position: 'relative' }}>
                {/* Linha vertical + dot */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 24, flexShrink: 0 }}>
                  <div style={{
                    width: 24, height: 24, borderRadius: '50%', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: item.status === 'atual' ? 'var(--c2-primary)' : item.status === 'alerta' ? 'rgba(245,158,11,.15)' : 'rgba(22,163,106,.1)',
                    color: item.status === 'atual' ? '#fff' : item.status === 'alerta' ? '#d97706' : '#16a34a',
                  }}>
                    {item.status === 'atual' ? <Calendar size={12} /> : item.status === 'alerta' ? <AlertTriangle size={12} /> : <CheckCircle size={12} />}
                  </div>
                  {!isLast && (
                    <div style={{ width: 2, flex: 1, background: 'var(--c2-border)' }} />
                  )}
                </div>
                {/* Conteúdo */}
                <div style={{ flex: 1, paddingBottom: isLast ? 0 : '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', marginBottom: '.25rem' }}>
                    <span style={{ fontSize: '.875rem', fontWeight: 600, color: 'var(--c2-text)' }}>{item.titulo}</span>
                    <span style={{ fontSize: '.75rem', color: 'var(--c2-text-muted)' }}>{item.data}</span>
                  </div>
                  <p style={{ fontSize: '.8125rem', color: 'var(--c2-text-muted)', margin: 0, lineHeight: 1.5 }}>
                    {item.notas}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      </div>
    </div>
  );
}
