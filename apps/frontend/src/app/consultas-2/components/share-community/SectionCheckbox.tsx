'use client';

import type { SelectedSection } from './types';

interface Props {
  section: SelectedSection;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export default function SectionCheckbox({ section, checked, onChange }: Props) {
  const preview =
    section.content.length > 120 ? section.content.slice(0, 120) + '…' : section.content;
  const isEmpty = section.content === '(Não preenchido)';

  return (
    <label
      className={`c2d-share-modal__check${checked ? ' is-checked' : ''}`}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 10,
        padding: '10px 12px',
        borderRadius: 8,
        border: `1px solid ${checked ? 'var(--c2-primary, #1e3a5f)' : 'var(--c2-border, #e5e7eb)'}`,
        background: checked ? 'rgba(30, 58, 95, .03)' : 'transparent',
        cursor: isEmpty ? 'not-allowed' : 'pointer',
        opacity: isEmpty ? 0.5 : 1,
        transition: 'all .15s',
      }}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        disabled={isEmpty}
        style={{ marginTop: 3, cursor: isEmpty ? 'not-allowed' : 'pointer', accentColor: '#1e3a5f' }}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--c2-text, #1a1a1a)', marginBottom: 2 }}>
          {section.label}
        </div>
        <div
          style={{
            fontSize: 12,
            color: 'var(--c2-text-muted, #64748b)',
            lineHeight: 1.4,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical' as const,
          }}
        >
          {preview}
        </div>
      </div>
    </label>
  );
}
