'use client';

import { motion } from 'framer-motion';
import { Suspense } from 'react';
import type { SectionKey } from '@/app/(dashboard)/configuracoes-2/[section]/page';
import { staggerContainer, fadeUp } from '@/components/home2/motion';
import { ConfiguracoesSidebar } from './ConfiguracoesSidebar';
import { PageHeader } from './PageHeader';
import { useMedicoProfile } from '@/hooks/useMedicoProfile';

import { ContaSection } from './sections/ContaSection';
import { NotificacoesSection } from './sections/NotificacoesSection';
import { IntegracoesSection } from './sections/IntegracoesSection';
import { SegurancaSection } from './sections/SegurancaSection';
import { AparenciaSection } from './sections/AparenciaSection';
import { AssinaturaSection } from './sections/AssinaturaSection';
import { PrivacidadeSection } from './sections/PrivacidadeSection';

interface ConfiguracoesShellProps {
  activeSection: SectionKey;
}

const SECTION_SUBTITLE: Record<SectionKey, string> = {
  conta: 'Informações do seu perfil profissional',
  notificacoes: 'Defina como e quando você é notificado',
  integracoes: 'Conecte suas ferramentas externas',
  seguranca: 'Senha, autenticação e sessões ativas',
  aparencia: 'Tema, idioma e densidade da interface',
  assinatura: 'Seu plano, cobrança e histórico',
  privacidade: 'Controle sobre seus dados e privacidade',
};

export function ConfiguracoesShell({ activeSection }: ConfiguracoesShellProps) {
  const { profile, loading, refresh, setLocalProfile } = useMedicoProfile();

  return (
    <div className="cfg2-root">
      <PageHeader
        medicoName={profile?.name}
        medicoEmail={profile?.email}
        avatarUrl={profile?.profile_pic}
        subtitle={SECTION_SUBTITLE[activeSection]}
      />

      <div className="cfg2-shell">
        <ConfiguracoesSidebar activeSection={activeSection} />

        <motion.main
          id="cfg2-content"
          className="cfg2-content"
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          key={activeSection}
        >
          <Suspense fallback={<SectionSkeleton />}>
            <SectionRouter
              activeSection={activeSection}
              profile={profile}
              loading={loading}
              refresh={refresh}
              setLocalProfile={setLocalProfile}
            />
          </Suspense>
        </motion.main>
      </div>
    </div>
  );
}

function SectionRouter({
  activeSection,
  profile,
  loading,
  refresh,
  setLocalProfile,
}: {
  activeSection: SectionKey;
  profile: ReturnType<typeof useMedicoProfile>['profile'];
  loading: boolean;
  refresh: ReturnType<typeof useMedicoProfile>['refresh'];
  setLocalProfile: ReturnType<typeof useMedicoProfile>['setLocalProfile'];
}) {
  switch (activeSection) {
    case 'conta':
      return <ContaSection profile={profile} loading={loading} refresh={refresh} setLocalProfile={setLocalProfile} />;
    case 'notificacoes':
      return <NotificacoesSection />;
    case 'integracoes':
      return <IntegracoesSection />;
    case 'seguranca':
      return <SegurancaSection />;
    case 'aparencia':
      return <AparenciaSection />;
    case 'assinatura':
      return <AssinaturaSection profile={profile} />;
    case 'privacidade':
      return <PrivacidadeSection />;
    default:
      return null;
  }
}

function SectionSkeleton() {
  return (
    <motion.div variants={fadeUp} className="cfg2-section" aria-hidden>
      <div style={{ height: 38, width: 38, borderRadius: 11, background: 'var(--h2-bg-tinted)' }} />
      <div style={{ height: 18, width: '40%', borderRadius: 8, background: 'var(--h2-bg-tinted)' }} />
      <div style={{ height: 14, width: '70%', borderRadius: 8, background: 'var(--h2-bg-tinted)' }} />
    </motion.div>
  );
}
