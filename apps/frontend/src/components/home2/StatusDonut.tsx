'use client';

import { motion } from 'framer-motion';
import { fadeUp } from './motion';
import { PeriodKey } from './types';

interface StatusDonutProps {
  nova: number;
  retorno: number;
  cancelado: number;
  concluidosNova: number;
  concluidosRetorno: number;
  period: PeriodKey;
  index?: number;
}

const PERIOD_LABEL: Record<PeriodKey, string> = {
  hoje: 'Hoje',
  '7d': '7 dias',
  '15d': '15 dias',
  '30d': '30 dias',
};

export function StatusDonut({
  nova,
  retorno,
  cancelado,
  concluidosNova,
  concluidosRetorno,
  period,
  index = 0,
}: StatusDonutProps) {
  const total = nova + retorno + cancelado;
  const size = 160;
  const stroke = 14;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  const safeTotal = total || 1;
  const seg = [
    { key: 'nova', label: 'Primeira vez', value: nova, done: concluidosNova, color: 'var(--h2-series-nova)' },
    { key: 'retorno', label: 'Retorno', value: retorno, done: concluidosRetorno, color: 'var(--h2-series-retorno)' },
    { key: 'cancelado', label: 'Canceladas', value: cancelado, done: null, color: 'var(--h2-series-cancelado)' },
  ];

  // Build offsets
  let cumulative = 0;
  const segs = seg.map((s) => {
    const pct = s.value / safeTotal;
    const length = pct * circumference;
    const data = {
      ...s,
      length,
      offset: cumulative,
      percent: pct,
    };
    cumulative += length;
    return data;
  });

  const ariaSummary = [
    `Total de ${total} consultas no período.`,
    `${concluidosNova} de ${nova} primeira vez concluídas.`,
    `${concluidosRetorno} de ${retorno} retorno concluídas.`,
    `${cancelado} canceladas.`,
  ].join(' ');

  return (
    <motion.article
      custom={index}
      variants={fadeUp}
      initial="hidden"
      animate="show"
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="h2-card h2-donut"
      aria-labelledby="h2-donut-title"
    >
      <header className="h2-card__header">
        <div className="h2-card__title-group">
          <span className="h2-kpi__label" id="h2-donut-title">Status do período</span>
        </div>
        <span className="h2-chip h2-chip--muted" aria-label={`Período: ${PERIOD_LABEL[period]}`}>
          {PERIOD_LABEL[period]}
        </span>
      </header>

      <div className="h2-donut__viz" role="img" aria-label={ariaSummary}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="h2-donut__svg"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="var(--h2-border)"
            strokeWidth={stroke}
            fill="none"
          />
          {total > 0 &&
            segs.map((s, i) => (
              <motion.circle
                key={s.key}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke={s.color}
                strokeWidth={stroke}
                fill="none"
                strokeLinecap="round"
                strokeDasharray={`${s.length} ${circumference}`}
                initial={{ strokeDashoffset: circumference, opacity: 0 }}
                animate={{ strokeDashoffset: -s.offset, opacity: 1 }}
                transition={{
                  strokeDashoffset: { duration: 0.9, delay: 0.25 + i * 0.18, ease: [0.4, 0, 0.2, 1] },
                  opacity: { duration: 0.3, delay: 0.25 + i * 0.18 },
                }}
                style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }}
              />
            ))}
        </svg>
        <div className="h2-donut__center">
          <div className="h2-donut__total">{total}</div>
          <div className="h2-donut__total-label">consultas</div>
        </div>
      </div>

      <ul className="h2-donut__legend" aria-hidden>
        {segs.map((s) => (
          <li key={s.key} className="h2-donut__legend-row">
            <span
              className="h2-donut__legend-dot"
              style={{ background: s.color }}
            />
            <span className="h2-donut__legend-label">{s.label}</span>
            <span className="h2-donut__legend-value">
              {s.done !== null ? `${s.done} de ${s.value} concluídas` : `${s.value}`}
            </span>
          </li>
        ))}
      </ul>
    </motion.article>
  );
}
