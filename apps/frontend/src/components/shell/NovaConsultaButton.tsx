'use client';

import Link from 'next/link';
import { Plus } from 'lucide-react';
import { PRIMARY_ACTION } from '@/lib/nav/routes';

export function NovaConsultaButton({ compact = false }: { compact?: boolean }) {
  const label = 'Iniciar Consulta';
  return (
    <Link
      href={PRIMARY_ACTION.href}
      aria-keyshortcuts="n"
      aria-label={`${label} (tecla N)`}
      className={`h2-action-btn ${compact ? 'is-compact' : ''}`}
    >
      <Plus size={16} aria-hidden />
      {!compact && <span>{label}</span>}
      {!compact && <kbd className="h2-kbd">N</kbd>}
    </Link>
  );
}
