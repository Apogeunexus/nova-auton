'use client';

import { motion } from 'framer-motion';
import { ArrowDown, ArrowUp, CheckCircle2 } from 'lucide-react';
import { fadeUp } from './motion';

interface RadialProgressCardProps {
  taxaSucesso: number;       // 0-100
  consultasConcluidas: number;
  variacaoConsultas?: number;
  index?: number;
}

export function RadialProgressCard({
  taxaSucesso,
  consultasConcluidas,
  variacaoConsultas,
  index = 0,
}: RadialProgressCardProps) {
  const size = 160;
  const stroke = 14;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(100, taxaSucesso));
  const dashLen = (pct / 100) * circumference;

  const hasVar = typeof variacaoConsultas === 'number' && !Number.isNaN(variacaoConsultas);
  const positive = hasVar && variacaoConsultas! >= 0;

  const isEmpty = pct === 0 && consultasConcluidas === 0;

  return (
    <motion.article
      custom={index}
      variants={fadeUp}
      initial="hidden"
      animate="show"
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="h2-card h2-radial"
      aria-labelledby="h2-radial-title"
    >
      <header className="h2-card__header">
        <div className="h2-card__title-group">
          <span className="h2-icon-chip h2-icon-chip--orange" aria-hidden>
            <CheckCircle2 size={20} />
          </span>
          <span className="h2-kpi__label" id="h2-radial-title">Taxa de finalização</span>
        </div>
      </header>

      <div className="h2-radial__body">
        <div
          className="h2-radial__viz"
          role="img"
          aria-label={
            isEmpty
              ? 'Sem dados de finalização ainda'
              : `${pct.toFixed(0)} por cento de taxa de finalização`
          }
        >
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="var(--h2-border)"
              strokeWidth={stroke}
              fill="none"
            />
            {!isEmpty && (
              <motion.circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke="var(--h2-accent)"
                strokeWidth={stroke}
                fill="none"
                strokeLinecap="round"
                strokeDasharray={`${dashLen} ${circumference}`}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: 0 }}
                transition={{ duration: 1.1, delay: 0.3, ease: [0.4, 0, 0.2, 1] }}
                style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }}
              />
            )}
          </svg>
          <div className="h2-radial__percent">
            {isEmpty ? (
              <span className="h2-radial__percent-empty" aria-hidden>—</span>
            ) : (
              <>
                <span className="h2-radial__percent-value">{pct.toFixed(0)}</span>
                <span className="h2-radial__percent-sign">%</span>
              </>
            )}
          </div>
        </div>
        <div className="h2-radial__meta">
          {isEmpty ? (
            <p className="h2-radial__empty-msg">
              Aguardando a primeira consulta do período
            </p>
          ) : (
            <>
              <div className="h2-radial__caption">
                <span className="h2-radial__caption-value">{consultasConcluidas}</span>
                <span className="h2-radial__caption-label">concluídas</span>
              </div>
              {hasVar && (
                <span className={`h2-pill h2-pill--${positive ? 'success' : 'danger'}`}>
                  {positive ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                  {Math.abs(variacaoConsultas!).toFixed(0)}% vs período anterior
                </span>
              )}
            </>
          )}
        </div>
      </div>
    </motion.article>
  );
}
