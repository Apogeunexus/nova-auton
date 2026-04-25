'use client';

import { useCallback, useState } from 'react';

export type DeletionStep = 'typed-confirm' | 'reauth' | 'confirmed';

export interface UseAccountDeletionResult {
  step: DeletionStep;
  typedValue: string;
  password: string;
  loading: boolean;
  error: string | null;
  setTypedValue: (v: string) => void;
  setPassword: (v: string) => void;
  canProceedFromStep1: boolean;
  canProceedFromStep2: boolean;
  advance: () => Promise<void>;
  reset: () => void;
  back: () => void;
}

const REQUIRED_TEXT = 'EXCLUIR';

export function useAccountDeletion(onConfirmDelete: () => Promise<void>): UseAccountDeletionResult {
  const [step, setStep] = useState<DeletionStep>('typed-confirm');
  const [typedValue, setTypedValue] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canProceedFromStep1 = typedValue.trim().toUpperCase() === REQUIRED_TEXT;
  const canProceedFromStep2 = password.length >= 4;

  const reset = useCallback(() => {
    setStep('typed-confirm');
    setTypedValue('');
    setPassword('');
    setLoading(false);
    setError(null);
  }, []);

  const back = useCallback(() => {
    if (step === 'reauth') setStep('typed-confirm');
  }, [step]);

  const advance = useCallback(async () => {
    setError(null);
    if (step === 'typed-confirm') {
      if (!canProceedFromStep1) {
        setError('Digite EXCLUIR exatamente para confirmar.');
        return;
      }
      setStep('reauth');
      return;
    }
    if (step === 'reauth') {
      if (!canProceedFromStep2) {
        setError('Digite sua senha atual.');
        return;
      }
      setLoading(true);
      try {
        await onConfirmDelete();
        setStep('confirmed');
      } catch (e: any) {
        setError(e?.message || 'Falha ao excluir a conta. Verifique sua senha.');
      } finally {
        setLoading(false);
      }
      return;
    }
  }, [step, canProceedFromStep1, canProceedFromStep2, onConfirmDelete]);

  return {
    step,
    typedValue,
    password,
    loading,
    error,
    setTypedValue,
    setPassword,
    canProceedFromStep1,
    canProceedFromStep2,
    advance,
    reset,
    back,
  };
}
