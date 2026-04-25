'use client';

import { useEffect, useRef, useState } from 'react';

interface Props {
  initialValue: string;
  onSave: (value: string) => void;
  onCancel: () => void;
  placeholder?: string;
  selectAllOnFocus?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export default function RenameInlineInput({
  initialValue,
  onSave,
  onCancel,
  placeholder,
  selectAllOnFocus = true,
  className,
  style,
}: Props) {
  const [value, setValue] = useState(initialValue);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.focus();
    if (selectAllOnFocus) el.select();
  }, [selectAllOnFocus]);

  const commit = () => {
    const trimmed = value.trim();
    if (!trimmed) {
      onCancel();
      return;
    }
    onSave(trimmed);
  };

  return (
    <input
      ref={inputRef}
      type="text"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          commit();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          onCancel();
        }
      }}
      onBlur={commit}
      onClick={(e) => e.stopPropagation()}
      placeholder={placeholder}
      className={className}
      style={{
        width: '100%',
        padding: '2px 6px',
        border: '1px solid var(--c2-primary, #1e3a5f)',
        borderRadius: 4,
        fontSize: 13,
        background: 'var(--c2-surface, #fff)',
        color: 'var(--c2-text, #1a1a1a)',
        outline: 'none',
        ...style,
      }}
    />
  );
}
