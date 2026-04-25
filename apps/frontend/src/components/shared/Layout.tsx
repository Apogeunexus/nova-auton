'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { LoadingScreen } from './LoadingScreen';
import { useAuth } from '@/hooks/useAuth';
import { AppShell } from '@/components/shell/AppShell';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [isLayoutReady, setIsLayoutReady] = useState(false);
  const { user, loading: authLoading, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // Telas de consulta em andamento usam shell minimal (sem rail + topbar)
  const isConsultationPage =
    pathname?.includes('/consulta/online') ||
    pathname?.startsWith('/consulta-2/online') ||
    pathname?.startsWith('/consulta-2/presencial');

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.push('/auth-2/signin');
      return;
    }

    const role = (user as { user_metadata?: { role?: string } })?.user_metadata?.role;
    if (role === 'patient') {
      signOut();
      router.replace('/auth-2/signin?reason=patient');
      return;
    }

    const timer = setTimeout(() => setIsLayoutReady(true), 500);
    return () => clearTimeout(timer);
  }, [user, authLoading, router, signOut]);

  if (authLoading || !isLayoutReady || !user) {
    return <LoadingScreen message="Carregando..." />;
  }

  return <AppShell minimal={!!isConsultationPage}>{children}</AppShell>;
}
