'use client';

import type { ButtonHTMLAttributes } from 'react';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon: LucideIcon;
  title: string;
  description?: string;
  selected?: boolean;
  /** id do layoutId do anel animado — use o MESMO string para todos os cards de um grupo */
  ringLayoutId?: string;
}

export function AuthRoleSelectCard({
  icon: Icon,
  title,
  description,
  selected,
  ringLayoutId,
  className,
  ...rest
}: Props) {
  return (
    <button
      type="button"
      className={`lg2-role-card${selected ? ' is-selected' : ''}${className ? ` ${className}` : ''}`}
      aria-pressed={selected}
      {...rest}
    >
      <span className="lg2-role-card__icon" aria-hidden>
        <Icon size={18} />
      </span>
      <span className="lg2-role-card__body">
        <span className="lg2-role-card__title">{title}</span>
        {description && <span className="lg2-role-card__desc">{description}</span>}
      </span>
      {selected && ringLayoutId && (
        <motion.span
          layoutId={ringLayoutId}
          className="lg2-role-card__ring"
          transition={{ type: 'spring', stiffness: 500, damping: 32 }}
          aria-hidden
        />
      )}
    </button>
  );
}

export default AuthRoleSelectCard;
