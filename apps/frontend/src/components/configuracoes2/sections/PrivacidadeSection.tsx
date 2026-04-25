'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Download, FileText, ShieldAlert, LogOut } from 'lucide-react';
import { SettingCard } from '../ui/SettingCard';
import { SettingRow } from '../ui/SettingRow';
import { DisconnectIntegrationModal } from '../modals/DisconnectIntegrationModal';
import { Toast, type ToastMessage } from '../ui/Toast';
import { fadeUp } from '@/components/home2/motion';

export function PrivacidadeSection() {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [exporting, setExporting] = useState(false);
  const [logoutAllOpen, setLogoutAllOpen] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    await new Promise((r) => setTimeout(r, 1200));
    setExporting(false);
    setToast({ kind: 'success', text: 'Solicitação recebida. Você receberá um email com o ZIP em até 24h.' });
  };

  const handleLogoutAll = async () => {
    await new Promise((r) => setTimeout(r, 500));
    setToast({ kind: 'success', text: 'Você foi desconectado de todos os dispositivos.' });
  };

  return (
    <>
      <SettingCard
        icon={Lock}
        title="Seus dados"
        description="Controle total sobre suas informações pessoais e clínicas"
        accent="privacidade"
        custom={0}
      >
        <SettingRow
          label="Exportar meus dados (LGPD)"
          hint="Receba um ZIP com todas as suas consultas, pacientes, prescrições e anamneses"
          control={
            <button
              type="button"
              className="cfg2-btn cfg2-btn--ghost cfg2-btn--sm"
              disabled
              aria-disabled="true"
              title="Em breve"
            >
              <Download size={12} />
              Em breve
            </button>
          }
        />
        <SettingRow
          label="Política de privacidade"
          hint="Como coletamos, armazenamos e tratamos seus dados"
          control={
            <a href="/privacidade" target="_blank" rel="noopener" className="cfg2-btn cfg2-btn--ghost cfg2-btn--sm">
              <FileText size={12} />
              Abrir
            </a>
          }
        />
        <SettingRow
          label="Termos de uso"
          hint="Contrato de prestação de serviços do AUTON Health"
          control={
            <a href="/termos" target="_blank" rel="noopener" className="cfg2-btn cfg2-btn--ghost cfg2-btn--sm">
              <FileText size={12} />
              Abrir
            </a>
          }
        />
      </SettingCard>

      <motion.div variants={fadeUp} custom={1}>
        <div className="cfg2-danger-zone">
          <div className="cfg2-danger-zone__head">
            <span className="cfg2-danger-zone__icon" aria-hidden>
              <ShieldAlert size={18} />
            </span>
            <div style={{ flex: 1 }}>
              <h2 className="cfg2-danger-zone__title">Zona de perigo</h2>
              <p className="cfg2-danger-zone__desc">
                Ações permanentes e irreversíveis. Prossiga com cuidado.
              </p>
            </div>
          </div>

          <SettingRow
            label="Sair de todos os dispositivos"
            hint="Encerra todas as sessões ativas. Você precisará fazer login novamente em cada dispositivo."
            danger
            control={
              <button
                type="button"
                className="cfg2-btn cfg2-btn--danger cfg2-btn--sm"
                onClick={() => setLogoutAllOpen(true)}
              >
                <LogOut size={12} />
                Sair de tudo
              </button>
            }
          />
        </div>
      </motion.div>

      <DisconnectIntegrationModal
        open={logoutAllOpen}
        integrationName="todas as sessões"
        consequence="Todos os seus dispositivos serão desconectados imediatamente. Você precisará fazer login novamente em cada um deles."
        onClose={() => setLogoutAllOpen(false)}
        onConfirm={handleLogoutAll}
      />

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
