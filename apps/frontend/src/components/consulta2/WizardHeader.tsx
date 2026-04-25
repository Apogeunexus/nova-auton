'use client';

import { ArrowLeft } from 'lucide-react';
import { STEP_LABELS, type WizardStep } from '@/hooks/useNovaConsultaWizard';

interface WizardHeaderProps {
  steps: WizardStep[];
  activeIndex: number;
  onBack: () => void;
  title?: string;
  subtitle?: string;
}

export function WizardHeader({ steps, activeIndex, onBack, title, subtitle }: WizardHeaderProps) {
  return (
    <header className="nc2-wizard-header">
      <div className="nc2-wizard-header__left">
        <button type="button" onClick={onBack} className="nc2-wizard-header__back" aria-label="Voltar">
          <ArrowLeft size={14} />
          <span>Voltar</span>
        </button>
        <div className="nc2-wizard-header__title">
          <span className="nc2-wizard-header__title-main">{title ?? 'Nova Consulta'}</span>
          <span className="nc2-wizard-header__title-sub">
            {subtitle ?? `Etapa ${activeIndex + 1} de ${steps.length}`}
          </span>
        </div>
      </div>

      <div className="nc2-wizard-header__right">
        <Stepper steps={steps} activeIndex={activeIndex} />
      </div>
    </header>
  );
}

// ─── Stepper ──────────────────────────────────────────────────────────────

function Stepper({ steps, activeIndex }: { steps: WizardStep[]; activeIndex: number }) {
  return (
    <div className="nc2-stepper" role="progressbar" aria-valuenow={activeIndex + 1} aria-valuemax={steps.length}>
      {steps.map((step, i) => {
        const isActive = i === activeIndex;
        const isDone = i < activeIndex;
        return (
          <div key={step} className="nc2-stepper__step-wrap" style={{ display: 'contents' }}>
            <div className={`nc2-stepper__step${isActive ? ' is-active' : ''}${isDone ? ' is-done' : ''}`}>
              <span
                className={`nc2-stepper__dot${isActive ? ' is-active' : ''}${isDone ? ' is-done' : ''}`}
                aria-current={isActive ? 'step' : undefined}
              >
                {isDone ? '✓' : i + 1}
              </span>
              <span className="nc2-stepper__label">{STEP_LABELS[step]}</span>
            </div>
            {i < steps.length - 1 ? (
              <span className={`nc2-stepper__line${isDone ? ' is-done' : ''}`} aria-hidden />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
