'use client';

import type { LucideIcon } from 'lucide-react';
import { Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { fadeUp } from '@/components/home2/motion';

interface ChoiceCardProps {
  index: number;
  icon: LucideIcon;
  kicker: string;
  title: string;
  description: string;
  features?: string[];
  variant?: 'action' | 'accent';
  selected: boolean;
  onSelect: () => void;
  disabled?: boolean;
}

export function ChoiceCard({
  index,
  icon: Icon,
  kicker,
  title,
  description,
  features,
  variant = 'action',
  selected,
  onSelect,
  disabled,
}: ChoiceCardProps) {
  return (
    <motion.button
      type="button"
      custom={index}
      variants={fadeUp}
      initial="hidden"
      animate="show"
      onClick={() => !disabled && onSelect()}
      disabled={disabled}
      aria-pressed={selected}
      className={[
        'nc2-choice-card',
        `nc2-choice-card--${variant}`,
        selected ? 'is-selected' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="nc2-choice-card__head">
        <span className="nc2-choice-card__icon" aria-hidden>
          <Icon size={28} strokeWidth={2.2} />
        </span>
        <span className="nc2-choice-card__check" aria-hidden>
          <Check size={16} strokeWidth={3} />
        </span>
      </div>

      <span className="nc2-choice-card__kicker">{kicker}</span>
      <h3 className="nc2-choice-card__title">{title}</h3>
      <p className="nc2-choice-card__desc">{description}</p>

      {features && features.length > 0 ? (
        <div className="nc2-choice-card__features">
          {features.map((f) => (
            <span key={f}>{f}</span>
          ))}
        </div>
      ) : null}
    </motion.button>
  );
}
