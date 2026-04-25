'use client';

import { Suspense, useEffect, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShieldCheck, Lock as LockIcon } from 'lucide-react';
import { useAuth, getSubscriptionMessage } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import { LoadingScreen } from '@/components/shared/LoadingScreen';
import { translateAuthError } from '@/lib/auth/errorTranslation';
import { fadeUp, staggerContainer } from '@/components/home2/motion';
import { AuthLayout } from '@/components/auth2/AuthLayout';
import { AuthCard } from '@/components/auth2/AuthCard';
import { AuthHeader } from '@/components/auth2/AuthHeader';
import { AuthField } from '@/components/auth2/AuthField';
import { AuthPasswordInput } from '@/components/auth2/AuthPasswordInput';
import { AuthSubmitButton } from '@/components/auth2/AuthSubmitButton';
import { AuthErrorBanner } from '@/components/auth2/AuthErrorBanner';
import { AuthInfoBanner } from '@/components/auth2/AuthInfoBanner';

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signIn, user, loading: authLoading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);

  const reasonPatient = searchParams.get('reason') === 'patient';
  const subscriptionInactive = searchParams.get('subscription') === 'inactive';
  const subscriptionEvent = searchParams.get('event');

  // Redireciona se já estiver logado (médicos → dashboard-2; pacientes são bloqueados)
  useEffect(() => {
    if (!authLoading && user) {
      const role = (user as { user_metadata?: { role?: string } })?.user_metadata?.role;
      if (role !== 'patient') {
        router.push('/dashboard-2');
      }
    }
  }, [user, authLoading, router]);

  const triggerShake = () => setShakeKey((k) => k + 1);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { error: signInError } = await signIn(email, password);
      if (signInError) {
        setError(translateAuthError(signInError.message));
        triggerShake();
      } else {
        const sessionResult = await supabase.auth.getSession();
        const session = sessionResult.data.session as
          | { user?: { user_metadata?: { role?: string } } }
          | null;
        const role = session?.user?.user_metadata?.role;
        if (role === 'patient') {
          await supabase.auth.signOut();
          setError('Esta área é apenas para médicos. Como paciente, use o link enviado no seu email para acessar suas informações.');
          triggerShake();
          return;
        }
        router.push('/dashboard-2');
      }
    } catch {
      setError('Erro inesperado. Tente novamente.');
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return <LoadingScreen message="Carregando..." />;
  }

  return (
    <AuthLayout>
      <AuthCard error={!!error} key={shakeKey}>
        <AuthHeader
          brand="AUTON Health"
          subtitle="Acesse sua conta para continuar"
        />

        {reasonPatient && (
          <AuthInfoBanner variant="info">
            A área do médico é restrita. Como paciente, use o link enviado no seu email para acessar suas informações.
          </AuthInfoBanner>
        )}

        {subscriptionInactive && (
          <AuthInfoBanner variant="warning">
            {getSubscriptionMessage(subscriptionEvent)}
          </AuthInfoBanner>
        )}

        <motion.form
          className="lg2-form"
          onSubmit={handleSubmit}
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          aria-label="Formulário de entrada"
        >
          <motion.div variants={fadeUp} custom={0}>
            <AuthField
              label="Email"
              type="email"
              placeholder="seu@email.com"
              required
              autoComplete="email"
              autoFocus
              value={email}
              onChange={setEmail}
              disabled={loading}
            />
          </motion.div>

          <motion.div variants={fadeUp} custom={1}>
            <AuthPasswordInput
              label="Senha"
              placeholder="Sua senha"
              required
              value={password}
              onChange={setPassword}
              autoComplete="current-password"
            />
          </motion.div>

          <motion.div variants={fadeUp} custom={2} className="lg2-meta-row">
            <label className="lg2-checkbox">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Lembrar de mim</span>
            </label>
            <Link href="/auth-2/forgot-password" className="lg2-link-muted">
              Esqueceu a senha?
            </Link>
          </motion.div>

          <AuthErrorBanner message={error} />

          <motion.div variants={fadeUp} custom={3}>
            <AuthSubmitButton
              label="Entrar"
              loadingLabel="Entrando..."
              loading={loading}
            />
          </motion.div>
        </motion.form>

        <div className="lg2-trust">
          <span className="lg2-trust__item">
            <LockIcon size={11} /> Criptografia TLS
          </span>
          <span className="lg2-trust__sep" aria-hidden />
          <span className="lg2-trust__item">
            <ShieldCheck size={11} /> Conformidade LGPD
          </span>
        </div>

        <div className="lg2-hr" aria-hidden />

        <div className="lg2-cta-inline">
          <span>Novo aqui?</span>
          <a href="/landing/#checkout" className="lg2-cta-inline__link">
            Assinar agora
          </a>
        </div>
      </AuthCard>
    </AuthLayout>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<LoadingScreen message="Carregando..." />}>
      <SignInContent />
    </Suspense>
  );
}
