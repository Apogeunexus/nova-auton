'use client';

import type { ChangeEvent, InputHTMLAttributes, ReactNode } from 'react';

interface Props
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  id?: string;
  label: string;
  hint?: ReactNode;
  error?: string | null;
  value: string;
  onChange: (value: string) => void;
  /** Conteúdo extra abaixo do input (ex.: caps-lock warning, strength meter) */
  belowInput?: ReactNode;
  /** Ícone absoluto à esquerda do input (ex.: Mail, Lock) */
  leading?: ReactNode;
  /** Conteúdo em posição absoluta à direita do input (ex.: toggle senha) */
  trailing?: ReactNode;
  required?: boolean;
}

export function AuthField({
  id,
  label,
  hint,
  error,
  value,
  onChange,
  belowInput,
  leading,
  trailing,
  required,
  className,
  ...rest
}: Props) {
  const autoId = id || `lg2-${label.replace(/\s+/g, '-').toLowerCase()}`;
  const isInvalid = !!error;
  const wrapClass = `lg2-input-wrap${leading ? ' has-leading' : ''}${trailing ? ' has-trailing' : ''}`;

  return (
    <div className={`cad2-field${isInvalid ? ' is-invalid' : ''}`}>
      <label className="cad2-field__label" htmlFor={autoId}>
        {label}
        {required && <em>*</em>}
      </label>
      <div className={wrapClass}>
        {leading && <span className="lg2-input-leading" aria-hidden>{leading}</span>}
        <input
          id={autoId}
          className={`cad2-input${className ? ` ${className}` : ''}`}
          value={value}
          onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
          aria-required={required || undefined}
          aria-invalid={isInvalid || undefined}
          {...rest}
        />
        {trailing}
      </div>
      {belowInput}
      {error && <span className="lg2-field-error" role="alert">{error}</span>}
      {!error && hint && <span className="cad2-field__hint">{hint}</span>}
    </div>
  );
}

export default AuthField;
