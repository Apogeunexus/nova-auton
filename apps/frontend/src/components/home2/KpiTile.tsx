'use client';

import { motion } from 'framer-motion';
import { ArrowDown, ArrowUp, LucideIcon } from 'lucide-react';
import { ReactNode } from 'react';
import { fadeUp } from './motion';
import { CountUp } from './CountUp';

interface KpiTileProps {
  label: string;
  value: number | string;
  Icon?: LucideIcon;
  iconColor?: 'blue' | 'orange' | 'violet' | 'mint' | 'slate';
  variation?: number; // in percent
  index?: number;
  children?: ReactNode; // optional extra content below (e.g., nudge, bars)
  valueFormatter?: (n: number) => string;
  emptyHint?: string;
}

export function KpiTile({
  label,
  value,
  Icon,
  iconColor = 'blue',
  variation,
  index = 0,
  children,
  valueFormatter,
  emptyHint,
}: KpiTileProps) {
  const numericValue = typeof value === 'number' ? value : null;
  const isEmpty = numericValue === 0;

  const hasVariation = typeof variation === 'number' && !Number.isNaN(variation);
  const isPositive = hasVariation && variation! >= 0;

  return (
    <motion.article
      custom={index}
      variants={fadeUp}
      initial="hidden"
      animate="show"
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="h2-card h2-kpi"
    >
      <header className="h2-kpi__header">
        {Icon && (
          <span className={`h2-icon-chip h2-icon-chip--${iconColor}`} aria-hidden>
            <Icon size={20} />
          </span>
        )}
        <span className="h2-kpi__label">{label}</span>
      </header>
      <div className="h2-kpi__body">
        <div className="h2-kpi__value" aria-live="polite">
          {numericValue !== null ? (
            <CountUp value={numericValue} format={valueFormatter} />
          ) : (
            <span>{value}</span>
          )}
        </div>
        {hasVariation && !isEmpty && (
          <span
            className={`h2-pill h2-pill--${isPositive ? 'success' : 'danger'}`}
            aria-label={`Variação ${isPositive ? 'positiva' : 'negativa'} de ${Math.abs(variation!)}%`}
          >
            {isPositive ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
            {Math.abs(variation!).toFixed(0)}%
          </span>
        )}
      </div>
      {isEmpty && emptyHint && <p className="h2-kpi__empty-hint">{emptyHint}</p>}
      {children && <div className="h2-kpi__extra">{children}</div>}
    </motion.article>
  );
}
