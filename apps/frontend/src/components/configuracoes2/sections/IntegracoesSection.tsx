'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plug } from 'lucide-react';
import { SettingCard } from '../ui/SettingCard';
import { IntegrationCard } from '../cards/IntegrationCard';
import { WhatsAppLogo, GoogleLogo, AutonLogo } from '../cards/BrandLogos';
import { DisconnectIntegrationModal } from '../modals/DisconnectIntegrationModal';
import { Toast, type ToastMessage } from '../ui/Toast';
import { InfoCallout } from '../ui/InfoCallout';
import { useIntegrationStatus, type IntegrationKey } from '@/hooks/useIntegrationStatus';
import { fadeUp, staggerContainer } from '@/components/home2/motion';

const INTEGRATIONS_META = {
  whatsapp: {
    name: 'WhatsApp',
    description: 'Envie lembretes, confirmações e anamneses direto pelo WhatsApp do paciente.',
    manageUrl: '/conexao',
    manageLabel: 'Gerenciar QR',
    consequence: 'Seus pacientes deixarão de receber mensagens automáticas até você reconectar.',
  },
  gcal: {
    name: 'Google Calendar',
    description: 'Sincroniza todas as consultas com seu Google Calendar, nos dois sentidos.',
    manageUrl: undefined,
    manageLabel: undefined,
    consequence: 'As consultas existentes permanecem, mas novas não serão sincronizadas.',
  },
  community: {
    name: 'Comunidade AUTON',
    description: 'Compartilhe casos clínicos anonimizados e discuta com outros profissionais.',
    manageUrl: undefined,
    manageLabel: undefined,
    consequence: 'Você perderá acesso aos fóruns e posts publicados. Os dados anonimizados permanecem.',
  },
} as const;

export function IntegracoesSection() {
  const { integrations, loading, connect, disconnect } = useIntegrationStatus();
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [disconnectTarget, setDisconnectTarget] = useState<IntegrationKey | null>(null);

  const handleConnect = async (key: IntegrationKey) => {
    if (key === 'gcal') {
      // Em produção: window.location.href = `/api/auth/google-calendar/start?returnTo=/configuracoes-2/integracoes`
      await connect(key, 'agenda@gmail.com');
      setToast({ kind: 'success', text: 'Google Calendar conectado.' });
    } else if (key === 'community') {
      await connect(key, 'perfil@comunidade.auton');
      setToast({ kind: 'success', text: 'Conectado à Comunidade AUTON.' });
    } else if (key === 'whatsapp') {
      setToast({ kind: 'info', text: 'Abra a página de conexão para escanear o QR.' });
    }
  };

  const handleDisconnect = async () => {
    if (!disconnectTarget) return;
    await disconnect(disconnectTarget);
    const meta = INTEGRATIONS_META[disconnectTarget];
    setToast({ kind: 'success', text: `${meta.name} desconectado.` });
  };

  return (
    <>
      <SettingCard
        icon={Plug}
        title="Integrações"
        description="Conecte ferramentas externas para expandir seu fluxo de trabalho"
        accent="integracoes"
        custom={0}
      >
        <motion.div
          className="cfg2-integration-grid"
          variants={staggerContainer}
          initial="hidden"
          animate="show"
        >
          <IntegrationCard
            brand="whatsapp"
            icon={<WhatsAppLogo size={24} />}
            title={INTEGRATIONS_META.whatsapp.name}
            description={INTEGRATIONS_META.whatsapp.description}
            status={integrations.whatsapp.status}
            identifier={integrations.whatsapp.identifier}
            loading={loading.whatsapp}
            externalManageUrl={INTEGRATIONS_META.whatsapp.manageUrl}
            externalManageLabel={INTEGRATIONS_META.whatsapp.manageLabel}
            onConnect={() => handleConnect('whatsapp')}
            onDisconnect={() => setDisconnectTarget('whatsapp')}
            custom={0}
          />
          <IntegrationCard
            brand="gcal"
            icon={<GoogleLogo size={24} />}
            title={INTEGRATIONS_META.gcal.name}
            description={INTEGRATIONS_META.gcal.description}
            status={integrations.gcal.status}
            identifier={integrations.gcal.identifier}
            loading={loading.gcal}
            onConnect={() => handleConnect('gcal')}
            onDisconnect={() => setDisconnectTarget('gcal')}
            custom={1}
          />
          <IntegrationCard
            brand="community"
            icon={<AutonLogo size={24} />}
            title={INTEGRATIONS_META.community.name}
            description={INTEGRATIONS_META.community.description}
            status={integrations.community.status}
            identifier={integrations.community.identifier}
            loading={loading.community}
            onConnect={() => handleConnect('community')}
            onDisconnect={() => setDisconnectTarget('community')}
            custom={2}
          />
        </motion.div>
      </SettingCard>

      <motion.div variants={fadeUp} custom={1}>
        <InfoCallout>
          Todas as integrações usam OAuth seguro. Você pode revogar o acesso a qualquer momento — os dados já sincronizados permanecem no AUTON.
        </InfoCallout>
      </motion.div>

      <DisconnectIntegrationModal
        open={disconnectTarget !== null}
        integrationName={disconnectTarget ? INTEGRATIONS_META[disconnectTarget].name : ''}
        consequence={disconnectTarget ? INTEGRATIONS_META[disconnectTarget].consequence : ''}
        onClose={() => setDisconnectTarget(null)}
        onConfirm={handleDisconnect}
      />
      <Toast message={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
