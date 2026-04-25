'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, Download, ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react';
import { PlanCard } from '../cards/PlanCard';
import { SettingCard } from '../ui/SettingCard';
import { Toast, type ToastMessage } from '../ui/Toast';
import { fadeUp } from '@/components/home2/motion';
import type { MedicoProfile } from '@/hooks/useMedicoProfile';

interface AssinaturaSectionProps {
  profile: MedicoProfile | null;
}

const MOCK_BILLING_HISTORY = [
  { id: 'inv-2026-04', date: '15/04/2026', amount: 'R$ 89,00', status: 'Pago' },
  { id: 'inv-2026-03', date: '15/03/2026', amount: 'R$ 89,00', status: 'Pago' },
  { id: 'inv-2026-02', date: '15/02/2026', amount: 'R$ 89,00', status: 'Pago' },
  { id: 'inv-2026-01', date: '15/01/2026', amount: 'R$ 89,00', status: 'Pago' },
  { id: 'inv-2025-12', date: '15/12/2025', amount: 'R$ 89,00', status: 'Pago' },
  { id: 'inv-2025-11', date: '15/11/2025', amount: 'R$ 89,00', status: 'Pago' },
];

export function AssinaturaSection({ profile }: AssinaturaSectionProps) {
  const [showAll, setShowAll] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const tier = profile?.subscription_type || 'PRO';
  const visible = showAll ? MOCK_BILLING_HISTORY : MOCK_BILLING_HISTORY.slice(0, 3);

  const handleManage = () => {
    setToast({ kind: 'info', text: 'Redirecionando para o portal de assinatura...' });
  };

  return (
    <>
      <PlanCard
        tier={tier}
        renewalDate="15 mai 2026"
        priceLabel="R$ 89/mês"
        onManage={handleManage}
      />

      <SettingCard
        icon={CreditCard}
        title="Método de pagamento"
        description="Cartão de crédito vinculado à sua assinatura"
        accent="assinatura"
        custom={0}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.5rem 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
            <div style={{
              width: 48, height: 32, borderRadius: 6,
              background: 'linear-gradient(135deg, #1e3a5f, #4765eb)',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontSize: '.625rem', fontWeight: 800, letterSpacing: '.08em',
            }}>VISA</div>
            <div>
              <div style={{ fontSize: '.9375rem', fontWeight: 600, color: 'var(--h2-text)' }}>
                •••• •••• •••• 4242
              </div>
              <div style={{ fontSize: '.75rem', color: 'var(--h2-text-muted)' }}>
                Expira 07/28 · Visa Black
              </div>
            </div>
          </div>
          <button type="button" className="cfg2-btn cfg2-btn--ghost cfg2-btn--sm" onClick={handleManage}>
            Alterar
          </button>
        </div>
      </SettingCard>

      <SettingCard
        icon={Download}
        title="Histórico de cobranças"
        description="Baixe invoices para sua contabilidade"
        accent="assinatura"
        custom={1}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          {visible.map((inv, i) => (
            <motion.div
              key={inv.id}
              variants={fadeUp}
              custom={i}
              initial="hidden"
              animate="show"
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '0.75rem 0', borderBottom: '1px solid var(--h2-border-subtle)',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span style={{ fontSize: '.875rem', fontWeight: 600, color: 'var(--h2-text)' }}>{inv.date}</span>
                <span style={{ fontSize: '.75rem', color: 'var(--h2-text-muted)' }}>
                  <CheckCircle2 size={10} style={{ verticalAlign: -1, marginRight: 4, color: 'var(--h2-success)' }} />
                  {inv.status}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ fontSize: '.875rem', fontWeight: 700, color: 'var(--h2-text)', fontVariantNumeric: 'tabular-nums' }}>
                  {inv.amount}
                </span>
                <button type="button" className="cfg2-btn cfg2-btn--ghost cfg2-btn--sm">
                  <Download size={12} />
                  PDF
                </button>
              </div>
            </motion.div>
          ))}
        </div>
        {MOCK_BILLING_HISTORY.length > 3 && (
          <button
            type="button"
            className="cfg2-btn cfg2-btn--ghost cfg2-btn--sm"
            onClick={() => setShowAll((v) => !v)}
            style={{ alignSelf: 'flex-start', marginTop: 8 }}
          >
            {showAll ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            {showAll ? 'Recolher' : `Ver todas (${MOCK_BILLING_HISTORY.length})`}
          </button>
        )}
      </SettingCard>

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
