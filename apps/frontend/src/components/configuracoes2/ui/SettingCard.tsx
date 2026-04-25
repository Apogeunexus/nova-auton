'use client';

import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { fadeUp } from '@/components/home2/motion';

export type SectionAccent =
  | 'conta'
  | 'notificacoes'
  | 'integracoes'
  | 'seguranca'
  | 'aparencia'
  | 'assinatura'
  | 'privacidade';

interface SettingCardProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  accent?: SectionAccent;
  actions?: ReactNode;
  footer?: ReactNode;
  soon?: boolean;
  children: ReactNode;
  custom?: number;
  className?: string;
}

export function SettingCard({
  icon: Icon,
  title,
  description,
  accent,
  actions,
  footer,
  soon,
  children,
  custom = 0,
  className = '',
}: SettingCardProps) {
  const cls = [
    'cfg2-section',
    accent ? `cfg2-section--${accent}` : '',
    soon ? 'cfg2-soon-section' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <motion.section variants={fadeUp} custom={custom} className={cls}>
      <div className="cfg2-section__head">
        {Icon ? (
          <span className="cfg2-section__icon" aria-hidden>
            <Icon size={18} />
          </span>
        ) : null}
        <div className="cfg2-section__title-group">
          <h2 className="cfg2-section__title">{title}</h2>
          {description ? <p className="cfg2-section__desc">{description}</p> : null}
        </div>
        {actions ? <div className="cfg2-section__actions">{actions}</div> : null}
      </div>
      <div className="cfg2-section__body">{children}</div>
      {footer ? <div className="cfg2-section__foot">{footer}</div> : null}
    </motion.section>
  );
}
