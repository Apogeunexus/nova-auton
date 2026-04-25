'use client';

import { motion } from 'framer-motion';

interface ToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  loading?: boolean;
  disabled?: boolean;
  ariaLabel: string;
  ariaDescribedBy?: string;
}

export function Toggle({ checked, onChange, loading, disabled, ariaLabel, ariaDescribedBy }: ToggleProps) {
  const cls = [
    'cfg2-toggle',
    checked ? 'is-on' : '',
    loading ? 'is-loading' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
      onClick={() => !disabled && !loading && onChange(!checked)}
      disabled={disabled}
      className={cls}
    >
      <motion.span
        className="cfg2-toggle__thumb"
        animate={{ x: checked ? 18 : 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        aria-hidden
      />
    </button>
  );
}
