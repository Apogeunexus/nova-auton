'use client';

import { useState, useEffect } from 'react';
import { gatewayClient } from '@/lib/gatewayClient';
import {
  Calendar, Droplets, Flame, TrendingDown, TrendingUp, Weight,
  Activity, Ruler, AlertCircle, Heart, ArrowRight
} from 'lucide-react';
import Link from 'next/link';

// ── Types ────────────────────────────────────────────
interface AcompanhamentoData {
  periodo: { inicio: string; fim: string };
  calorias: { total: number; proteinas: number; lipidios: number; carboidratos: number };
  sintomas: { nome: string; frequencia: number }[];
  nutrientes_diario: { date: string; proteina: number; lipidios: number; carboidratos: number }[];
  atividade_diario: { date: string; calorias_queimadas: number }[];
  peso_diario: { date: string; peso: number }[];
  hidratacao_diario: { date: string; ml: number }[];
  antropometria: {
    peso_atual: number; altura: number; imc: number; classificacao_imc: string;
    circunferencia_abdominal: number; circunferencia_quadril: number;
    circunferencia_braco: number; percentual_gordura: number;
  };
}

// ── Helpers ──────────────────────────────────────────
function formatDate(d: string) {
  const dt = new Date(d + 'T00:00:00');
  return `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}`;
}

// ── Simple SVG donut ─────────────────────────────────
function DonutChart({ slices }: { slices: { value: number; color: string }[] }) {
  const total = slices.reduce((s, sl) => s + sl.value, 0) || 1;
  const r = 52, cx = 70, cy = 70;
  let cum = 0;
  return (
    <svg viewBox="0 0 140 140" width="120" height="120">
      {slices.map((sl, i) => {
        const pct = sl.value / total;
        const start = cum * 2 * Math.PI - Math.PI / 2;
        cum += pct;
        const end = cum * 2 * Math.PI - Math.PI / 2;
        const large = pct > 0.5 ? 1 : 0;
        const x1 = cx + r * Math.cos(start), y1 = cy + r * Math.sin(start);
        const x2 = cx + r * Math.cos(end), y2 = cy + r * Math.sin(end);
        return <path key={i} d={`M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`} fill={sl.color} />;
      })}
      <circle cx={cx} cy={cy} r={32} fill="var(--card-bg, #fff)" />
    </svg>
  );
}

// ── Compact SVG line chart with hover tooltip ────────
function LineChart({ data, series, compact }: {
  data: Record<string, any>[];
  series: { key: string; color: string; label: string }[];
  compact?: boolean;
}) {
  const [hover, setHover] = useState<number | null>(null);

  if (!data.length) return null;
  const w = compact ? 400 : 700, h = compact ? 70 : 50;
  const mx = 14, my = 5;
  const allVals = series.flatMap(s => data.map(d => d[s.key] as number));
  const rawMin = Math.min(...allVals, 0);
  const rawMax = Math.max(...allVals, 1);
  const pad = (rawMax - rawMin) * 0.12 || 1;
  const min = rawMin - pad, range = (rawMax + pad) - min;
  const step = (w - mx * 2) / (data.length - 1 || 1);

  // Calculate % position for HTML tooltip
  const getPercent = (i: number) => ((mx + i * step) / w) * 100;

  return (
    <div style={{ position: 'relative' }}>
      <svg viewBox={`0 0 ${w} ${h + 16}`} style={{ width: '100%', display: 'block' }} onMouseLeave={() => setHover(null)}>
        {/* Hover zones */}
        {data.map((_, i) => (
          <rect key={`z${i}`} x={mx + i * step - step / 2} y={0} width={step} height={h} fill="transparent" onMouseEnter={() => setHover(i)} />
        ))}

        {/* Hover vertical line */}
        {hover !== null && (
          <line x1={mx + hover * step} y1={my} x2={mx + hover * step} y2={h - my} stroke="var(--border-color,#ccc)" strokeWidth="0.5" strokeDasharray="2 2" />
        )}

        {/* Lines + dots */}
        {series.map(s => {
          const pts = data.map((d, i) => ({ x: mx + i * step, y: my + (h - my * 2) * (1 - (d[s.key] - min) / range) }));
          return (
            <g key={s.key}>
              <polyline points={pts.map(p => `${p.x},${p.y}`).join(' ')} fill="none" stroke={s.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              {pts.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r={hover === i ? 3 : 2} fill={hover === i ? s.color : '#fff'} stroke={s.color} strokeWidth="1" />
              ))}
            </g>
          );
        })}

        {/* X labels */}
        {data.map((d, i) => {
          const interval = data.length > 14 ? 5 : data.length > 7 ? 3 : 1;
          if (i % interval !== 0 && i !== data.length - 1) return null;
          return <text key={i} x={mx + i * step} y={h + 11} textAnchor="middle" fontSize="7" fill="var(--text-secondary,#999)">{formatDate(d.date)}</text>;
        })}
      </svg>

      {/* HTML Tooltip */}
      {hover !== null && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: `${getPercent(hover)}%`,
          transform: getPercent(hover) > 70 ? 'translateX(calc(-100% - 10px))' : 'translateX(10px)',
          background: '#1a1a1a',
          color: '#ffffff',
          borderRadius: '8px',
          padding: '8px 12px',
          fontSize: '.75rem',
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
          zIndex: 10,
          boxShadow: '0 4px 12px rgba(0,0,0,.2)',
        }}>
          <div style={{ fontWeight: 700, marginBottom: '4px' }}>{formatDate(data[hover].date)}</div>
          {series.map(s => (
            <div key={s.key} style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: s.color, flexShrink: 0 }} />
              <span>{s.label}: <strong>{Math.round(data[hover][s.key]).toLocaleString('pt-BR')}</strong></span>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: '.75rem', marginTop: '12px' }}>
        {series.map(s => (
          <span key={s.key} style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '.6875rem', color: 'var(--text-secondary)' }}>
            <span style={{ width: 8, height: 2, borderRadius: 1, background: s.color, display: 'inline-block' }} />{s.label}
          </span>
        ))}
      </div>
    </div>
  );
}

// ── Simple SVG bar chart ─────────────────────────────
function BarChart({ data, valueKey, color = 'var(--primary-color)', height = 220 }: {
  data: Record<string, any>[];
  valueKey: string;
  color?: string;
  height?: number;
}) {
  if (!data.length) return null;
  const max = Math.max(...data.map(d => d[valueKey] as number), 1);

  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '2px', height, padding: '0' }}>
      {data.map((d, i) => {
        const val = d[valueKey] as number;
        const h = (val / max) * (height - 28);
        return (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', justifyContent: 'flex-end', height: '100%' }}>
            <span style={{ fontSize: '.6875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{val > 0 ? val : ''}</span>
            <div style={{ width: '100%', height: `${Math.max(h, 3)}px`, background: val > 0 ? color : 'var(--border-color)', borderRadius: '6px 6px 0 0', transition: 'height .3s ease' }} />
            <span style={{ fontSize: '.6875rem', color: 'var(--text-secondary)' }}>{formatDate(d.date)}</span>
          </div>
        );
      })}
    </div>
  );
}

// ── Component ────────────────────────────────────────
export default function AcompanhamentoTab({ patientId }: { patientId: string }) {
  const [data, setData] = useState<AcompanhamentoData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await gatewayClient.get(`/patients/${patientId}/acompanhamento`);
        if (res.success && res.data) setData(res.data);
      } catch {}
      setLoading(false);
    })();
  }, [patientId]);

  if (loading) {
    return (
      <div className="det-loading" style={{ padding: '3rem' }}>
        <div className="det-spinner" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="det-empty">
        <div className="det-empty-icon"><Activity size={24} /></div>
        <h4>Sem dados de acompanhamento</h4>
        <p>Nenhum dado de acompanhamento disponível para este paciente.</p>
      </div>
    );
  }

  const calorias = data.calorias || {};
  const sintomas = Array.isArray(data.sintomas) ? data.sintomas : [];
  const nutrientes_diario = Array.isArray(data.nutrientes_diario) ? data.nutrientes_diario : [];
  const atividade_diario = Array.isArray(data.atividade_diario) ? data.atividade_diario : [];
  const peso_diario = Array.isArray(data.peso_diario) ? data.peso_diario : [];
  const hidratacao_diario = Array.isArray(data.hidratacao_diario) ? data.hidratacao_diario : [];
  const antropometria = data.antropometria || null;

  const totalAtiv = atividade_diario.reduce((s: number, d: any) => s + (d?.calorias_queimadas ?? 0), 0);
  const pesoInicio = peso_diario[0]?.peso ?? 0;
  const pesoFim = peso_diario[peso_diario.length - 1]?.peso ?? 0;
  const pesoVar = pesoFim - pesoInicio;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Row 1: Calorias + Sintomas */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        {/* Calorias */}
        <div className="det-card">
          <div className="det-card-title"><Flame size={16} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 6 }} />Calorias</div>
          <div className="det-card-subtitle">Macronutrientes do período</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <DonutChart slices={[
              { value: calorias.proteinas, color: '#ef4444' },
              { value: calorias.lipidios, color: '#eab308' },
              { value: calorias.carboidratos, color: '#3b82f6' },
            ]} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-.5px' }}>
                {calorias.total.toLocaleString('pt-BR')} <span style={{ fontSize: '.875rem', fontWeight: 500, color: 'var(--text-secondary)' }}>Kcal</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '.8125rem' }}>
                  <span style={{ width: 10, height: 10, borderRadius: 3, background: '#ef4444' }} />
                  <span style={{ color: 'var(--text-secondary)' }}>Proteínas</span>
                  <span style={{ marginLeft: 'auto', fontWeight: 600, color: 'var(--text-primary)' }}>{calorias.proteinas.toLocaleString('pt-BR')} Kcal</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '.8125rem' }}>
                  <span style={{ width: 10, height: 10, borderRadius: 3, background: '#eab308' }} />
                  <span style={{ color: 'var(--text-secondary)' }}>Lipídios</span>
                  <span style={{ marginLeft: 'auto', fontWeight: 600, color: 'var(--text-primary)' }}>{calorias.lipidios.toLocaleString('pt-BR')} Kcal</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '.8125rem' }}>
                  <span style={{ width: 10, height: 10, borderRadius: 3, background: '#3b82f6' }} />
                  <span style={{ color: 'var(--text-secondary)' }}>Carboidratos</span>
                  <span style={{ marginLeft: 'auto', fontWeight: 600, color: 'var(--text-primary)' }}>{calorias.carboidratos.toLocaleString('pt-BR')} Kcal</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sintomas */}
        <div className="det-card">
          <div className="det-card-title"><AlertCircle size={16} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 6 }} />Sintomas mais frequentes</div>
          <div className="det-card-subtitle">Registrados no período</div>
          {sintomas.length === 0 ? (
            <p style={{ fontSize: '.875rem', color: 'var(--text-secondary)', textAlign: 'center', padding: '1.5rem 0' }}>Nenhum sintoma registrado no período.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {sintomas.map((s, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', background: 'var(--bg-primary)', borderRadius: '.5rem' }}>
                  <span style={{ fontSize: '.875rem', color: 'var(--text-primary)', fontWeight: 500 }}>{s.nome}</span>
                  <span className="det-badge warning">{s.frequencia}x</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Nutrientes */}
      <div className="det-card">
        <div className="det-card-title">Nutrientes</div>
        <div className="det-card-subtitle">Distribuição diária de macronutrientes (Kcal/dia)</div>
        <LineChart
          data={nutrientes_diario}
          series={[
            { key: 'proteina', color: '#ef4444', label: 'Proteína' },
            { key: 'lipidios', color: '#eab308', label: 'Lipídios' },
            { key: 'carboidratos', color: '#3b82f6', label: 'Carboidratos' },
          ]}
        />
      </div>

      {/* Row 3: Atividade + Peso */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div className="det-card">
          <div className="det-card-title"><Activity size={16} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 6 }} />Atividade física</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', margin: '.25rem 0 .75rem' }}>
            <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>{totalAtiv.toLocaleString('pt-BR')} Kcal</span>
            <span style={{ fontSize: '.75rem', color: 'var(--text-secondary)' }}>em {atividade_diario.length} dias</span>
          </div>
          <LineChart data={atividade_diario} series={[{ key: 'calorias_queimadas', color: '#16a34a', label: 'Kcal queimadas' }]} compact />
        </div>

        <div className="det-card">
          <div className="det-card-title"><Weight size={16} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 6 }} />Peso</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', margin: '.25rem 0 .75rem' }}>
            <span style={{ fontSize: '1.25rem', fontWeight: 800, color: pesoVar <= 0 ? '#16a34a' : '#ef4444' }}>
              {pesoVar > 0 ? '+' : ''}{pesoVar.toFixed(1)} kg
            </span>
            <span style={{ fontSize: '.75rem', color: 'var(--text-secondary)' }}>em {peso_diario.length} dias</span>
            {pesoVar <= 0 ? <TrendingDown size={16} style={{ color: '#16a34a' }} /> : <TrendingUp size={16} style={{ color: '#ef4444' }} />}
          </div>
          <LineChart data={peso_diario.filter(d => typeof d?.peso === 'number').map(d => ({ ...d, peso: +d.peso.toFixed(1) }))} series={[{ key: 'peso', color: 'var(--primary-color)', label: 'Peso (kg)' }]} compact />
        </div>
      </div>

      {/* Row 4: Hidratação */}
      <div className="det-card">
        <div className="det-card-title"><Droplets size={16} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 6 }} />Ingestão hídrica</div>
        <div className="det-card-subtitle">Volume diário de água consumida (ml)</div>
        <BarChart data={hidratacao_diario} valueKey="ml" color="#3b82f6" />
      </div>

      {/* Row 5: Antropometria CTA */}
      <Link href={`/pacientes-2/antropometria/?id=${patientId}`} style={{ textDecoration: 'none' }}>
        <div className="det-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', transition: 'all .3s ease' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div className="antro-header-icon" style={{ width: 48, height: 48 }}>
              <Ruler size={22} />
            </div>
            <div>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-.2px' }}>Avaliação Antropométrica</div>
              <div style={{ fontSize: '.8125rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Registre e acompanhe medidas corporais, dobras cutâneas, circunferências e bioimpedância</div>
            </div>
          </div>
          <ArrowRight size={20} style={{ color: 'var(--text-secondary)', flexShrink: 0 }} />
        </div>
      </Link>
    </div>
  );
}
