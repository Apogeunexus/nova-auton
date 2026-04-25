'use client';

import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import type { ReactNode } from 'react';

interface RadioCardProps {
  label: string;
  icon?: ReactNode;
  previewVariant?: 'light' | 'dark' | 'system';
  selected: boolean;
  onSelect: () => void;
  ariaLabel?: string;
}

export function RadioCard({ label, icon, previewVariant = 'light', selected, onSelect, ariaLabel }: RadioCardProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={ariaLabel ?? label}
      onClick={onSelect}
      className={`cfg2-radio-card${selected ? ' is-selected' : ''}`}
    >
      <span className={`cfg2-radio-card__preview cfg2-radio-card__preview--${previewVariant}`} aria-hidden />
      <span className="cfg2-radio-card__label">
        {icon}
        {label}
      </span>
      <motion.span
        className="cfg2-radio-card__check"
        aria-hidden
        initial={false}
        animate={selected ? { scale: 1, opacity: 1 } : { scale: 0.6, opacity: 0 }}
        transition={{ duration: 0.15 }}
      >
        <Check size={11} strokeWidth={3} />
      </motion.span>
    </button>
  );
}
