'use client';

import type { ReactNode, ButtonHTMLAttributes } from 'react';
import { Loader2, Check } from 'lucide-react';

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  label: string;
  loadingLabel?: string;
  successLabel?: string;
  loading?: boolean;
  success?: boolean;
  icon?: ReactNode;
}

export function AuthSubmitButton({
  label,
  loadingLabel,
  successLabel,
  loading,
  success,
  icon,
  disabled,
  className,
  ...rest
}: Props) {
  const isBusy = !!loading;
  const isSuccess = !!success;

  return (
    <button
      type="submit"
      className={`lg2-submit${isSuccess ? ' is-success' : ''}${className ? ` ${className}` : ''}`}
      disabled={disabled || isBusy || isSuccess}
      {...rest}
    >
      {isBusy ? (
        <>
          <Loader2 className="lg2-submit__spinner" size={16} />
          {loadingLabel ?? label}
        </>
      ) : isSuccess ? (
        <>
          <Check size={16} />
          {successLabel ?? 'Pronto'}
        </>
      ) : (
        <>
          {icon}
          {label}
        </>
      )}
    </button>
  );
}

export default AuthSubmitButton;
