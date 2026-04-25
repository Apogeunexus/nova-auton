'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';

interface WizardActionsProps {
  onCancel: () => void;
  onBack: () => void;
  onNext: () => void;
  canGoBack: boolean;
  canContinue: boolean;
  isLastStep: boolean;
  /** Se o último passo tiver seu próprio CTA (Review), esconde o Continuar. */
  hideContinueOnLast?: boolean;
}

/**
 * Barra de ações inline do wizard — renderizada ao final do step, NÃO sticky.
 * Mantém o nome do arquivo por continuidade de imports, mas o componente
 * não é mais um <footer> sticky.
 */
export function WizardFooter({
  onCancel,
  onBack,
  onNext,
  canGoBack,
  canContinue,
  isLastStep,
  hideContinueOnLast = true,
}: WizardActionsProps) {
  const showContinue = !(isLastStep && hideContinueOnLast);

  return (
    <div className="nc2-wizard-actions" role="group" aria-label="Ações do passo">
      <button type="button" onClick={onCancel} className="nc2-btn nc2-btn--link">
        Cancelar
      </button>

      <div className="nc2-wizard-actions__nav">
        {canGoBack ? (
          <button type="button" onClick={onBack} className="nc2-btn nc2-btn--ghost">
            <ArrowLeft size={14} />
            Voltar
          </button>
        ) : null}
        {showContinue ? (
          <button
            type="button"
            onClick={onNext}
            disabled={!canContinue}
            className="nc2-btn nc2-btn--primary"
          >
            Continuar
            <ArrowRight size={14} />
          </button>
        ) : null}
      </div>
    </div>
  );
}
