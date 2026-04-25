'use client';

import { useEffect } from 'react';

/**
 * Avisa o usuário se tentar sair da página (fechar aba, refresh) com alterações
 * não salvas. Usa somente o beforeunload nativo — não intercepta navegação
 * client-side do Next.js (App Router não expõe router events).
 */
export function useUnsavedChangesGuard(isDirty: boolean): void {
  useEffect(() => {
    if (!isDirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);
}
