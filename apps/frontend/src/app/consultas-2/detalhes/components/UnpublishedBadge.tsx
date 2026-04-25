'use client';

import { AlertCircle } from 'lucide-react';

interface Props {
  variant?: 'inline' | 'dot';
  count?: number;
}

export default function UnpublishedBadge({ variant = 'inline', count }: Props) {
  if (variant === 'dot') {
    return (
      <span
        title="Alterações não publicadas"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          minWidth: 20,
          height: 20,
          borderRadius: 10,
          background: '#f59e0b',
          color: '#fff',
          fontSize: 10,
          fontWeight: 700,
          padding: count && count > 9 ? '0 6px' : 0,
          boxShadow: '0 0 0 2px #fff, 0 2px 6px rgba(245,158,11,.35)',
          animation: 'unpublished-pulse 2s ease-in-out infinite',
        }}
      >
        {count !== undefined ? count : <AlertCircle size={12} strokeWidth={2.5} />}
      </span>
    );
  }

  return (
    <span
      title="Alteração não publicada"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 3,
        color: '#b45309',
        fontSize: '.6875rem',
        fontWeight: 600,
        marginLeft: 4,
      }}
    >
      <AlertCircle size={12} strokeWidth={2.5} style={{ color: '#f59e0b' }} />
    </span>
  );
}
