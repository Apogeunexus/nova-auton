'use client';

import { Suspense, useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { Stethoscope, User as UserIcon, ArrowLeft, KeyRound, Loader2, ShieldCheck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { translateAuthError } from '@/lib/auth/errorTranslation';
import { MIN_PASSWORD_LENGTH } from '@/lib/auth/validation';
import { fadeUp, staggerContainer } from '@/components/home2/motion';
import { AuthLayout } from '@/components/auth2/AuthLayout';
import { AuthCard } from '@/components/auth2/AuthCard';
import { AuthHeader } from '@/components/auth2/AuthHeader';
import { AuthPasswordInput } from '@/components/auth2/AuthPasswordInput';
import { AuthSubmitButton } from '@/components/auth2/AuthSubmitButton';
import { AuthErrorBanner } from '@/components/auth2/AuthErrorBanner';
import { AuthInfoBanner } from '@/components/auth2/AuthInfoBanner';
import { AuthRoleSelectCard } from '@/components/auth2/AuthRoleSelectCard';
import { PasswordStrengthMeter } from '@/components/auth2/PasswordStrengthMeter';

type Role = 'medico' | 'paciente';
type Phase = 'verifying' | 'invalid' | 'role-select' | 'password-form' | 'success';

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<LoadingShell />}>
      <ResetPasswordContent />
    </Suspense>
  );
}

function LoadingShell() {
  return (
    <div className="lg2-loading-shell">
      <div className="lg2-loading-card">
        <Loader2 size={32} className="lg2-loading-card__spinner" />
        <p className="lg2-loading-card__desc">Carregando...</p>
      </div>
    </div>
  );
}

function ResetPasswordContent() {
  const searchParams = useSearchParams();

  const [phase, setPhase] = useState<Phase>('verifying');
  const [role, setRole] = useState<Role | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Recovery session bootstrap — preserva 100% da lógica da v1 (token_hash + PKCE + onAuthStateChange)
  useEffect(() => {
    let settled = false;

    const init = async () => {
      await supabase.auth.signOut();

      // Mock client não tipa verifyOtp / exchangeCodeForSession; produção tem.
      const authAny = supabase.auth as any;

      const { data: { subscription } } = authAny.onAuthStateChange((event: string, session: unknown) => {
        if (settled) return;
        if (event === 'PASSWORD_RECOVERY' && session) {
          settled = true;
          setPhase('role-select');
        }
      });

      const tryEstablish = async () => {
        await new Promise((r) => setTimeout(r, 500));
        if (settled) return;

        const tokenHash = searchParams.get('token_hash');
        const type = searchParams.get('type');
        if (tokenHash && type === 'recovery') {
          try {
            const { error: otpError } = await authAny.verifyOtp({
              token_hash: tokenHash,
              type: 'recovery',
            });
            if (!otpError) {
              settled = true;
              setPhase('role-select');
              return;
            }
          } catch {
            /* continue to PKCE fallback */
          }
        }

        const code = searchParams.get('code');
        if (code) {
          try {
            const { error: pkceError } = await authAny.exchangeCodeForSession(code);
            if (!pkceError) {
              settled = true;
              setPhase('role-select');
              return;
            }
          } catch {
            /* continue */
          }
        }

        await new Promise((r) => setTimeout(r, 2000));
        if (settled) return;
        setPhase('invalid');
      };

      tryEstablish();
      return subscription;
    };

    let subscription: { unsubscribe: () => void } | undefined;
    init().then((sub) => {
      subscription = sub;
    });

    return () => subscription?.unsubscribe();
  }, [searchParams]);

  const handleSelectRole = (r: Role) => {
    setRole(r);
    setPhase('password-form');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError('As senhas não coincidem');
      return;
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`A senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres`);
      return;
    }
    setLoading(true);
    try {
      // Mock client sobrecarrega sem args; produção aceita { password }
      const { error: updateError } = await (supabase.auth.updateUser as any)({ password });
      if (updateError) throw updateError;
      setPhase('success');
      const redirectUrl =
        role === 'medico'
          ? 'https://autonhealth.com.br/auth/signin/'
          : 'https://pacientes.autonhealth.com.br/authentication/sign-in';
      setTimeout(() => { window.location.href = redirectUrl; }, 3000);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao redefinir senha. Tente novamente.';
      setError(translateAuthError(message));
    } finally {
      setLoading(false);
    }
  };

  const passwordsMatch = confirmPassword === '' || password === confirmPassword;
  const confirmError = !passwordsMatch ? 'As senhas não coincidem' : null;

  return (
    <AuthLayout>
      <AuthCard tight>
        <AnimatePresence mode="wait">
          {phase === 'verifying' && (
            <motion.div
              key="verifying"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', padding: '1.5rem 0' }}
            >
              <Loader2 size={28} className="lg2-loading-card__spinner" />
              <div style={{ textAlign: 'center' }}>
                <h2 className="lg2-header__title">Verificando link</h2>
                <p className="lg2-header__subtitle">Aguarde enquanto validamos seu link de recuperação...</p>
              </div>
            </motion.div>
          )}

          {phase === 'invalid' && (
            <motion.div
              key="invalid"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
            >
              <AuthHeader
                icon={KeyRound}
                iconVariant="danger"
                title="Link expirado"
                subtitle="Este link de recuperação é inválido ou já expirou. Solicite um novo link para redefinir sua senha."
                centered
              />
              <Link href="/auth-2/forgot-password" className="lg2-submit" style={{ textDecoration: 'none' }}>
                Solicitar novo link
              </Link>
              <div className="lg2-footer-nav">
                <Link href="/auth-2/signin" className="lg2-link">
                  <ArrowLeft size={14} /> Voltar para o login
                </Link>
              </div>
            </motion.div>
          )}

          {phase === 'role-select' && (
            <motion.div
              key="role"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
            >
              <AuthHeader
                icon={ShieldCheck}
                title="Redefinir senha"
                subtitle="Selecione seu perfil para continuar."
              />
              <LayoutGroup id="lg2-reset-role">
                <div className="lg2-role-grid">
                  <AuthRoleSelectCard
                    icon={Stethoscope}
                    title="Sou Médico"
                    description="Profissional de saúde"
                    selected={role === 'medico'}
                    ringLayoutId="lg2-reset-role"
                    onClick={() => handleSelectRole('medico')}
                  />
                  <AuthRoleSelectCard
                    icon={UserIcon}
                    title="Sou Paciente"
                    description="Paciente da plataforma"
                    selected={role === 'paciente'}
                    ringLayoutId="lg2-reset-role"
                    onClick={() => handleSelectRole('paciente')}
                  />
                </div>
              </LayoutGroup>
            </motion.div>
          )}

          {phase === 'password-form' && (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}
            >
              <AuthHeader
                icon={KeyRound}
                title="Nova senha"
                subtitle="Digite sua nova senha para continuar."
              />

              <motion.form
                className="lg2-form"
                onSubmit={handleSubmit}
                variants={staggerContainer}
                initial="hidden"
                animate="show"
                aria-label="Formulário de nova senha"
              >
                <motion.div variants={fadeUp} custom={0}>
                  <AuthPasswordInput
                    label="Nova senha"
                    placeholder={`Mínimo ${MIN_PASSWORD_LENGTH} caracteres`}
                    required
                    minLength={MIN_PASSWORD_LENGTH}
                    autoComplete="new-password"
                    value={password}
                    onChange={setPassword}
                    belowInput={<PasswordStrengthMeter value={password} />}
                  />
                </motion.div>

                <motion.div variants={fadeUp} custom={1}>
                  <AuthPasswordInput
                    label="Confirmar senha"
                    placeholder="Digite a senha novamente"
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={setConfirmPassword}
                    error={confirmError}
                  />
                </motion.div>

                <AuthErrorBanner message={error} />

                <motion.div variants={fadeUp} custom={2}>
                  <AuthSubmitButton
                    label="Redefinir senha"
                    loadingLabel="Atualizando..."
                    loading={loading}
                    disabled={!!confirmError}
                  />
                </motion.div>
              </motion.form>

              <div className="lg2-footer-nav">
                <button
                  type="button"
                  onClick={() => { setPhase('role-select'); setRole(null); setError(null); }}
                  className="lg2-link"
                  style={{ background: 'transparent', border: 0, cursor: 'pointer' }}
                >
                  <ArrowLeft size={14} /> Voltar
                </button>
              </div>
            </motion.div>
          )}

          {phase === 'success' && (
            <motion.div
              key="success"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
            >
              <AuthHeader
                icon={ShieldCheck}
                title="Senha atualizada"
                subtitle="Sua senha foi redefinida com sucesso. Redirecionando para o login..."
                centered
              />
              <AuthInfoBanner variant="success">
                Redirecionando em alguns segundos...
              </AuthInfoBanner>
            </motion.div>
          )}
        </AnimatePresence>
      </AuthCard>
    </AuthLayout>
  );
}
