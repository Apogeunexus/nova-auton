'use client';

import type { ReactNode } from 'react';

interface SettingRowProps {
  label: string;
  hint?: ReactNode;
  control?: ReactNode;
  stacked?: boolean;
  danger?: boolean;
  disabled?: boolean;
  children?: ReactNode;
}

export function SettingRow({ label, hint, control, stacked, danger, disabled, children }: SettingRowProps) {
  const cls = [
    'cfg2-row',
    stacked ? 'cfg2-row--stacked' : '',
    danger ? 'cfg2-row--danger' : '',
    disabled ? 'cfg2-row--disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cls}>
      <div className="cfg2-row__body">
        <span className="cfg2-row__label">{label}</span>
        {hint ? <span className="cfg2-row__hint">{hint}</span> : null}
      </div>
      {control || children ? (
        <div className="cfg2-row__control">
          {control}
          {children}
        </div>
      ) : null}
    </div>
  );
}
