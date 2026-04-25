'use client';

import { Mic, Users } from 'lucide-react';
import type { MicMode } from '@/hooks/useNovaConsultaWizard';

interface MicModeSelectorProps {
  value: MicMode;
  onChange: (m: MicMode) => void;
}

export function MicModeSelector({ value, onChange }: MicModeSelectorProps) {
  return (
    <div className="nc2-mic-mode-grid" role="radiogroup" aria-label="Configuração de microfone">
      <button
        type="button"
        role="radio"
        aria-checked={value === 'single'}
        onClick={() => onChange('single')}
        className={`nc2-mic-mode-card${value === 'single' ? ' is-selected' : ''}`}
      >
        <Mic size={18} color="var(--h2-action)" />
        <span className="nc2-mic-mode-card__title">Microfone único</span>
        <span className="nc2-mic-mode-card__sub">
          Uma entrada compartilhada. A diarização separa os falantes automaticamente.
        </span>
      </button>
      <button
        type="button"
        role="radio"
        aria-checked={value === 'dual'}
        onClick={() => onChange('dual')}
        className={`nc2-mic-mode-card${value === 'dual' ? ' is-selected' : ''}`}
      >
        <Users size={18} color="var(--h2-accent)" />
        <span className="nc2-mic-mode-card__title">Dois microfones</span>
        <span className="nc2-mic-mode-card__sub">
          Mic do médico + mic do paciente. Diarização 100% precisa.
        </span>
      </button>
    </div>
  );
}
