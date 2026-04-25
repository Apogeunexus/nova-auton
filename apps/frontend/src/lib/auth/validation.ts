/**
 * Regras compartilhadas de validação para formulários de auth 2.0.
 */

export const MIN_PASSWORD_LENGTH = 6;

export interface PasswordChecks {
  minLength: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
  hasMixedCase: boolean;
}

export function checkPassword(password: string): PasswordChecks {
  return {
    minLength: password.length >= 8,
    hasNumber: /\d/.test(password),
    hasSpecial: /[^a-zA-Z0-9]/.test(password),
    hasMixedCase: /[a-z]/.test(password) && /[A-Z]/.test(password),
  };
}

/**
 * Retorna um score de 0 a 4 somando os critérios atendidos.
 */
export function passwordScore(password: string): number {
  const checks = checkPassword(password);
  return Object.values(checks).filter(Boolean).length;
}

export type PasswordStrength = 'empty' | 'weak' | 'fair' | 'good' | 'strong';

export function passwordStrength(password: string): PasswordStrength {
  if (!password) return 'empty';
  const score = passwordScore(password);
  if (score <= 1) return 'weak';
  if (score === 2) return 'fair';
  if (score === 3) return 'good';
  return 'strong';
}

export function isEmailValid(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
