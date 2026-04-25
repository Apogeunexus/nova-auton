'use client';

import { useCallback, useEffect, useState } from 'react';
import { notFound, useParams, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Check, X } from 'lucide-react';
import { H2_EASE } from '@/components/home2/motion';
import { useRolePermissions } from '@/hooks/useRolePermissions';
import { CadastroShell, type CadastroTabKey } from '@/components/cadastro2/CadastroShell';
import { RefeicaoDetailShell } from '@/components/cadastro2/details/RefeicaoDetailShell';
import { TreinoDetailShell } from '@/components/cadastro2/details/TreinoDetailShell';

import '../../../dashboard-2/tokens.css';
import '../../../dashboard-2/home2.css';
import '../../cadastro2.css';

const VALID_DETAIL_TABS: CadastroTabKey[] = ['refeicoes', 'treinos'];

export function DetalheClient() {
  const params = useParams();
  const searchParams = useSearchParams();
  const tab = params?.tab as string;
  const id = searchParams?.get('id') || '';
  const { isClinicAdmin } = useRolePermissions();

  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showMessage = useCallback((msg: { type: 'success' | 'error'; text: string }) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(t);
  }, [toast]);

  if (!VALID_DETAIL_TABS.includes(tab as CadastroTabKey)) {
    return notFound();
  }
  if (!id) return notFound();

  const activeTab = tab as CadastroTabKey;

  return (
    <CadastroShell activeTab={activeTab} isClinicAdmin={isClinicAdmin}>
      {activeTab === 'refeicoes' && <RefeicaoDetailShell refeicaoId={id} onMessage={showMessage} />}
      {activeTab === 'treinos' && <TreinoDetailShell treinoId={id} onMessage={showMessage} />}

      <AnimatePresence>
        {toast && (
          <motion.div
            className={`cad2-alert cad2-alert--${toast.type}`}
            style={{
              position: 'fixed',
              bottom: '1.5rem',
              right: '1.5rem',
              maxWidth: 420,
              zIndex: 99998,
              boxShadow: 'var(--h2-shadow-lg)',
              background: toast.type === 'success' ? 'rgba(16,185,129,.10)' : 'rgba(239,68,68,.10)',
              color: toast.type === 'success' ? 'var(--h2-success)' : 'var(--h2-danger)',
              border: toast.type === 'success' ? '1px solid rgba(16,185,129,.3)' : '1px solid rgba(239,68,68,.3)',
              padding: '0.625rem 0.875rem',
              borderRadius: 'var(--h2-radius-sm)',
              fontSize: '0.8125rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.22, ease: H2_EASE }}
            role="status"
            aria-live="polite"
          >
            {toast.type === 'success' ? <Check size={15} /> : <AlertTriangle size={15} />}
            <span>{toast.text}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Fechar"
              style={{
                marginLeft: 'auto', background: 'transparent', border: 0,
                cursor: 'pointer', color: 'inherit', padding: 2,
                display: 'inline-flex', alignItems: 'center', opacity: 0.7,
              }}
            >
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </CadastroShell>
  );
}
