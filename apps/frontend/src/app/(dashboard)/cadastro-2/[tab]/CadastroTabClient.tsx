'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { notFound, useParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Check, X } from 'lucide-react';
import { H2_EASE } from '@/components/home2/motion';
import { useRolePermissions } from '@/hooks/useRolePermissions';
import { useCadastroCounts } from '@/hooks/useCadastroCounts';
import { CadastroShell, type CadastroTabKey } from '@/components/cadastro2/CadastroShell';
import { PacientesTab } from '@/components/cadastro2/tabs/PacientesTab';
import { AlimentosTab } from '@/components/cadastro2/tabs/AlimentosTab';
import { RefeicoesTab } from '@/components/cadastro2/tabs/RefeicoesTab';
import { TreinosTab } from '@/components/cadastro2/tabs/TreinosTab';
import { PrescricoesTab } from '@/components/cadastro2/tabs/PrescricoesTab';
import { ClinicaTab } from '@/components/cadastro2/tabs/ClinicaTab';

import '../../dashboard-2/tokens.css';
import '../../dashboard-2/home2.css';
import '../cadastro2.css';

const VALID_TABS: CadastroTabKey[] = ['pacientes', 'alimentos', 'refeicoes', 'treinos', 'prescricoes', 'clinica'];

export function CadastroTabClient() {
  const params = useParams();
  const tab = params?.tab as string;
  const { isClinicAdmin, checked } = useRolePermissions();

  // Contagens fictícias de TODAS as abas (sem ligação com banco).
  const { counts } = useCadastroCounts();
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Callbacks no-op: ignoramos onCountChange dos filhos para manter os
  // valores fictícios intactos. Referências estáveis via useMemo([]).
  const countSetters = useMemo(() => {
    const noop = (_n: number) => {};
    return {
      pacientes: noop,
      alimentos: noop,
      refeicoes: noop,
      treinos: noop,
      prescricoes: noop,
      clinica: noop,
    } satisfies Record<CadastroTabKey, (n: number) => void>;
  }, []);

  const showMessage = useCallback((msg: { type: 'success' | 'error'; text: string }) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(t);
  }, [toast]);

  if (!VALID_TABS.includes(tab as CadastroTabKey)) {
    return notFound();
  }

  const activeTab = tab as CadastroTabKey;

  // Bloqueia aba clínica se não for admin (enquanto checked é false, mostra loading)
  if (activeTab === 'clinica') {
    if (!checked) {
      return (
        <CadastroShell activeTab={activeTab} counts={counts} isClinicAdmin={isClinicAdmin}>
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--h2-text-muted)' }}>
            Verificando permissões…
          </div>
        </CadastroShell>
      );
    }
    if (!isClinicAdmin) return notFound();
  }

  return (
    <CadastroShell activeTab={activeTab} counts={counts} isClinicAdmin={isClinicAdmin}>
      {activeTab === 'pacientes' && (
        <PacientesTab onMessage={showMessage} onCountChange={countSetters.pacientes} />
      )}
      {activeTab === 'alimentos' && (
        <AlimentosTab onMessage={showMessage} onCountChange={countSetters.alimentos} />
      )}
      {activeTab === 'refeicoes' && (
        <RefeicoesTab onMessage={showMessage} onCountChange={countSetters.refeicoes} />
      )}
      {activeTab === 'treinos' && (
        <TreinosTab onMessage={showMessage} onCountChange={countSetters.treinos} />
      )}
      {activeTab === 'prescricoes' && (
        <PrescricoesTab onMessage={showMessage} onCountChange={countSetters.prescricoes} />
      )}
      {activeTab === 'clinica' && isClinicAdmin && (
        <ClinicaTab onMessage={showMessage} onCountChange={countSetters.clinica} />
      )}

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
              background: toast.type === 'success'
                ? 'rgba(16,185,129,.10)'
                : 'rgba(239,68,68,.10)',
              color: toast.type === 'success' ? 'var(--h2-success)' : 'var(--h2-danger)',
              border: toast.type === 'success'
                ? '1px solid rgba(16,185,129,.3)'
                : '1px solid rgba(239,68,68,.3)',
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
                marginLeft: 'auto',
                background: 'transparent',
                border: 0,
                cursor: 'pointer',
                color: 'inherit',
                padding: 2,
                display: 'inline-flex',
                alignItems: 'center',
                opacity: 0.7,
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
