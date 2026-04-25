'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface Props {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
  badge?: React.ReactNode;
  headerRight?: React.ReactNode;
}

export default function CollapsibleSection({ title, icon, children, defaultOpen = false, badge, headerRight }: Props) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div style={{ border: '1px solid var(--c2-border)', borderRadius: 'var(--c2-radius)', marginBottom: '.5rem', background: 'var(--c2-surface, #fff)' }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%',
          padding: '.875rem 1.25rem', border: 'none', background: 'var(--c2-surface, #fff)',
          borderRadius: open ? 'var(--c2-radius) var(--c2-radius) 0 0' : 'var(--c2-radius)',
          cursor: 'pointer', transition: 'background .15s ease',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
          {icon && <div style={{ color: 'var(--c2-primary)', opacity: .7 }}>{icon}</div>}
          <span style={{ fontSize: '.875rem', fontWeight: 600, color: 'var(--c2-text)' }}>{title}</span>
          {badge}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
          {headerRight}
          <ChevronDown size={16} style={{ color: 'var(--c2-text-muted)', transition: 'transform .25s ease', transform: open ? 'rotate(180deg)' : 'none' }} />
        </div>
      </button>
      {open && (
        <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid var(--c2-border)' }}>
          {children}
        </div>
      )}
    </div>
  );
}
