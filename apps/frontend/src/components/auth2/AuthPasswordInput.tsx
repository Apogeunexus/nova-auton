'use client';

import { useState, type KeyboardEvent, type ReactNode } from 'react';
import { Eye, EyeOff, AlertTriangle } from 'lucide-react';
import { AuthField } from './AuthField';

interface Props {
  id?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  autoComplete?: string;
  error?: string | null;
  hint?: ReactNode;
  belowInput?: ReactNode;
  showCapsLockWarning?: boolean;
  minLength?: number;
}

export function AuthPasswordInput({
  id,
  label,
  value,
  onChange,
  placeholder = 'Sua senha',
  required,
  autoComplete = 'current-password',
  error,
  hint,
  belowInput,
  showCapsLockWarning = true,
  minLength,
}: Props) {
  const [visible, setVisible] = useState(false);
  const [capsLock, setCapsLock] = useState(false);

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!showCapsLockWarning) return;
    if (typeof e.getModifierState === 'function') {
      setCapsLock(e.getModifierState('CapsLock'));
    }
  };

  return (
    <AuthField
      id={id}
      label={label}
      type={visible ? 'text' : 'password'}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      required={required}
      autoComplete={autoComplete}
      minLength={minLength}
      error={error}
      hint={hint}
      onKeyDown={handleKey}
      onKeyUp={handleKey}
      trailing={
        <button
          type="button"
          className="lg2-password-toggle"
          onClick={() => setVisible((v) => !v)}
          aria-pressed={visible}
          aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
          tabIndex={-1}
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      }
      belowInput={
        <>
          {showCapsLockWarning && capsLock && (
            <span className="lg2-caps-warn" aria-live="polite">
              <AlertTriangle size={12} /> Caps Lock ativado
            </span>
          )}
          {belowInput}
        </>
      }
    />
  );
}

export default AuthPasswordInput;
