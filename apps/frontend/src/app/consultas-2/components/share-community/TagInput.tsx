'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { SUGGESTED_TAGS } from './types';

interface Props {
  tags: string[];
  onChange: (tags: string[]) => void;
}

export default function TagInput({ tags, onChange }: Props) {
  const [input, setInput] = useState('');

  const addTag = (tag: string) => {
    const trimmed = tag.trim();
    if (!trimmed || tags.includes(trimmed)) return;
    onChange([...tags, trimmed]);
    setInput('');
  };

  const removeTag = (tag: string) => {
    onChange(tags.filter((t) => t !== tag));
  };

  const suggestions = SUGGESTED_TAGS.filter(
    (t) => !tags.includes(t) && t.toLowerCase().includes(input.toLowerCase()),
  );

  return (
    <div>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 6,
          padding: '8px 10px',
          border: '1px solid var(--c2-border, #e5e7eb)',
          borderRadius: 8,
          background: '#fff',
          minHeight: 40,
          alignItems: 'center',
        }}
      >
        {tags.map((t) => (
          <span
            key={t}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '3px 8px',
              borderRadius: 100,
              background: 'rgba(30, 58, 95, .08)',
              border: '1px solid rgba(30, 58, 95, .2)',
              color: '#1e3a5f',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            {t}
            <button
              type="button"
              onClick={() => removeTag(t)}
              style={{
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                color: '#1e3a5f',
                padding: 0,
                display: 'inline-flex',
                alignItems: 'center',
              }}
            >
              <X size={11} />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ',') && input.trim()) {
              e.preventDefault();
              addTag(input);
            }
            if (e.key === 'Backspace' && !input && tags.length > 0) {
              removeTag(tags[tags.length - 1]);
            }
          }}
          placeholder={tags.length === 0 ? 'Digite uma tag e pressione Enter...' : 'Adicionar...'}
          style={{
            border: 'none',
            outline: 'none',
            background: 'transparent',
            flex: 1,
            minWidth: 120,
            fontSize: 13,
            color: 'var(--c2-text, #1a1a1a)',
          }}
        />
      </div>
      {suggestions.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 8 }}>
          <span style={{ fontSize: 11, color: 'var(--c2-text-muted, #64748b)', marginRight: 4, lineHeight: '22px' }}>
            Sugestões:
          </span>
          {suggestions.slice(0, 8).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => addTag(s)}
              style={{
                border: '1px dashed var(--c2-border, #d1d5db)',
                borderRadius: 100,
                padding: '2px 10px',
                background: 'transparent',
                color: 'var(--c2-text-muted, #64748b)',
                fontSize: 11,
                cursor: 'pointer',
                transition: 'all .15s',
              }}
              onMouseEnter={(e) => {
                (e.target as HTMLButtonElement).style.borderColor = '#1e3a5f';
                (e.target as HTMLButtonElement).style.color = '#1e3a5f';
              }}
              onMouseLeave={(e) => {
                (e.target as HTMLButtonElement).style.borderColor = '';
                (e.target as HTMLButtonElement).style.color = '';
              }}
            >
              + {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
