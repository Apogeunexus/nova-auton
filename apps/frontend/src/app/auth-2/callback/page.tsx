'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Loader2, AlertCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function AuthCallbackPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const validateSubscription = async (email: string | undefined) => {
      if (!email) {
        setError('Não foi possível obter o email da conta Google.');
        await supabase.auth.signOut();
        setTimeout(() => router.push('/auth-2/signup'), 3000);
        return;
      }

      const result = await supabase
        .from('assinaturas')
        .select('id')
        .eq('email', email.toLowerCase().trim())
        .limit(1)
        .maybeSingle();
      const assinatura = (result as { data?: unknown } | null)?.data;

      if (!assinatura) {
        await supabase.auth.signOut();
        setError('Este email não possui uma assinatura válida. Entre em contato com o suporte para adquirir uma assinatura antes de criar sua conta.');
        setTimeout(() => router.push('/auth-2/signup'), 5000);
        return;
      }

      router.push('/dashboard-2');
    };

    const handleCallback = async () => {
      try {
        const sessionResult = await supabase.auth.getSession();
        const initialSession = sessionResult.data.session as
          | { user?: { email?: string } }
          | null;

        if (!initialSession?.user) {
          await new Promise((resolve) => setTimeout(resolve, 1500));
          const retryResult = await supabase.auth.getSession();
          const retrySession = retryResult.data.session as
            | { user?: { email?: string } }
            | null;

          if (!retrySession?.user) {
            setError('Erro ao autenticar com Google. Tente novamente.');
            setTimeout(() => router.push('/auth-2/signup'), 3000);
            return;
          }
          await validateSubscription(retrySession.user.email);
          return;
        }
        await validateSubscription(initialSession.user.email);
      } catch {
        setError('Erro inesperado. Tente novamente.');
        setTimeout(() => router.push('/auth-2/signup'), 3000);
      }
    };

    handleCallback();
  }, [router]);

  if (error) {
    return (
      <div className="lg2-loading-shell">
        <div className="lg2-loading-card">
          <div className="lg2-header__icon lg2-header__icon--danger" aria-hidden>
            <AlertCircle size={24} />
          </div>
          <h1 className="lg2-loading-card__title">Ops, algo deu errado</h1>
          <p className="lg2-loading-card__desc">{error}</p>
          <p className="lg2-loading-card__desc" style={{ opacity: 0.7 }}>
            Redirecionando...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="lg2-loading-shell">
      <div className="lg2-loading-card">
        <Image
          src="/auton-isologo.png"
          alt="AUTON Health"
          width={72}
          height={72}
          className="lg2-loading-card__logo"
          priority
          unoptimized
        />
        <h1 className="lg2-loading-card__title">Verificando sua conta</h1>
        <p className="lg2-loading-card__desc">
          Estamos validando suas credenciais e preparando sua sessão. Um instante...
        </p>
        <Loader2 size={22} className="lg2-loading-card__spinner" />
      </div>
    </div>
  );
}
