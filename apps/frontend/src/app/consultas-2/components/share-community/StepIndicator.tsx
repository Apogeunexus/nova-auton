'use client';

import { Check } from 'lucide-react';

const STEPS = ['Selecionar dados', 'Formatar', 'Prévia'];

interface Props {
  current: number; // 0-based
}

export default function StepIndicator({ current }: Props) {
  return (
    <div className="c2d-share-modal__steps" style={{ display: 'flex', alignItems: 'center', gap: 0, padding: '0 4px' }}>
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <div key={label} className="c2d-share-modal__step" style={{ display: 'flex', alignItems: 'center', flex: i < STEPS.length - 1 ? 1 : 'none' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <div
                className={`c2d-share-modal__step-dot${done ? ' is-done' : active ? ' is-active' : ' is-idle'}`}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                  fontWeight: 700,
                  background: done ? '#16a34a' : active ? 'var(--c2-primary, #1e3a5f)' : '#e5e7eb',
                  color: done || active ? '#fff' : '#9ca3af',
                  transition: 'all .25s',
                }}
              >
                {done ? <Check size={14} /> : i + 1}
              </div>
              <span
                className={`c2d-share-modal__step-label${done ? ' is-done' : active ? ' is-active' : ' is-idle'}`}
                style={{
                  fontSize: 10,
                  fontWeight: active ? 700 : 500,
                  color: active ? 'var(--c2-primary, #1e3a5f)' : done ? '#16a34a' : '#9ca3af',
                  whiteSpace: 'nowrap',
                }}
              >
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={`c2d-share-modal__step-bar${done ? ' is-done' : ''}`}
                style={{
                  flex: 1,
                  height: 2,
                  background: done ? '#16a34a' : '#e5e7eb',
                  margin: '0 8px',
                  marginBottom: 18,
                  borderRadius: 1,
                  transition: 'background .25s',
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
