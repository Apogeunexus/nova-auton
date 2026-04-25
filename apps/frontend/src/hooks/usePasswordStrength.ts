'use client';

import { useMemo } from 'react';
import {
  checkPassword,
  passwordScore,
  passwordStrength,
  type PasswordChecks,
  type PasswordStrength,
} from '@/lib/auth/validation';

export interface PasswordStrengthInfo {
  strength: PasswordStrength;
  score: number;
  checks: PasswordChecks;
  label: string;
}

const LABELS: Record<PasswordStrength, string> = {
  empty: 'Digite uma senha',
  weak: 'Fraca',
  fair: 'Razoável',
  good: 'Boa',
  strong: 'Forte',
};

export function usePasswordStrength(password: string): PasswordStrengthInfo {
  return useMemo(() => {
    const checks = checkPassword(password);
    const score = passwordScore(password);
    const strength = passwordStrength(password);
    return { strength, score, checks, label: LABELS[strength] };
  }, [password]);
}
