'use client';

import { motion, LayoutGroup } from 'framer-motion';
import { PeriodKey } from './types';

interface PeriodFilterProps {
  value: PeriodKey;
  onChange: (v: PeriodKey) => void;
  className?: string;
}

const OPTIONS: Array<{ key: PeriodKey; label: string }> = [
  { key: 'hoje', label: 'Hoje' },
  { key: '7d', label: '7 dias' },
  { key: '15d', label: '15 dias' },
  { key: '30d', label: '30 dias' },
];

export function PeriodFilter({ value, onChange, className = '' }: PeriodFilterProps) {
  return (
    <LayoutGroup id="h2-period-filter">
      <div
        role="tablist"
        aria-label="Período"
        className={`h2-period-filter ${className}`}
      >
        {OPTIONS.map((opt) => {
          const isActive = opt.key === value;
          return (
            <button
              key={opt.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              className={`h2-period-filter__segment ${isActive ? 'is-active' : ''}`}
              onClick={() => onChange(opt.key)}
            >
              {isActive && (
                <motion.span
                  layoutId="h2-period-pill"
                  className="h2-period-filter__pill"
                  transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                />
              )}
              <span className="h2-period-filter__label">{opt.label}</span>
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}
