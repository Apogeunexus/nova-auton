'use client';

import { SPECIALTY_COLORS } from '@/lib/specialties';

interface SpecialtyBadgeProps {
  especialidade: string;
  size?: 'sm' | 'md';
}

export function SpecialtyBadge({ especialidade, size = 'md' }: SpecialtyBadgeProps) {
  const colors = SPECIALTY_COLORS[especialidade] || SPECIALTY_COLORS['Outro'];

  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold uppercase tracking-wide ${
        size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-[11px]'
      }`}
      style={{
        backgroundColor: colors.bg,
        color: colors.text,
      }}
    >
      {especialidade}
    </span>
  );
}
