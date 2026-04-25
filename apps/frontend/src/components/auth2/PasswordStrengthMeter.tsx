'use client';

import { Check, Minus } from 'lucide-react';
import { usePasswordStrength } from '@/hooks/usePasswordStrength';

interface Props {
  value: string;
}

export function PasswordStrengthMeter({ value }: Props) {
  const { strength, score, checks, label } = usePasswordStrength(value);

  // Não mostra o meter quando o campo está vazio — só ruído visual.
  if (!value) return null;

  const hints: Array<{ label: string; met: boolean }> = [
    { label: '8+ caracteres', met: checks.minLength },
    { label: 'Caixa mista', met: checks.hasMixedCase },
    { label: 'Número', met: checks.hasNumber },
    { label: 'Símbolo', met: checks.hasSpecial },
  ];

  return (
    <div
      className={`lg2-strength lg2-strength--${strength}`}
      aria-label={`Força da senha: ${label}`}
    >
      <div className="lg2-strength__bars" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="lg2-strength__bar" />
        ))}
      </div>
      <div className="lg2-strength__meta">
        <span className="lg2-strength__label">{label}</span>
        <progress
          value={score}
          max={4}
          style={{ position: 'absolute', left: -9999, top: -9999, width: 1, height: 1 }}
          aria-label="Força da senha"
        />
      </div>
      <div className="lg2-strength__hints">
        {hints.map((h) => (
          <span
            key={h.label}
            className={`lg2-strength__hint${h.met ? ' is-met' : ''}`}
          >
            {h.met ? <Check size={11} /> : <Minus size={11} />}
            {h.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export default PasswordStrengthMeter;
