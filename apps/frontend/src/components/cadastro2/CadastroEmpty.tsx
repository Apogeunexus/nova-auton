'use client';

import { Plus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface CadastroEmptyProps {
  icon: LucideIcon;
  title: string;
  text?: string;
  ctaLabel?: string;
  onCtaClick?: () => void;
}

export function CadastroEmpty({ icon: Icon, title, text, ctaLabel, onCtaClick }: CadastroEmptyProps) {
  return (
    <div className="cad2-empty" role="status">
      <div className="cad2-empty__icon" aria-hidden>
        <Icon size={24} />
      </div>
      <p className="cad2-empty__title">{title}</p>
      {text && <p className="cad2-empty__text">{text}</p>}
      {ctaLabel && onCtaClick && (
        <button type="button" className="cad2-btn cad2-btn--primary cad2-empty__cta" onClick={onCtaClick}>
          <Plus size={15} /> {ctaLabel}
        </button>
      )}
    </div>
  );
}
