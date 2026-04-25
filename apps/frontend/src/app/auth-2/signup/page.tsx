'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, LayoutGroup } from 'framer-motion';
import { User as UserRound, Building2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { LoadingScreen } from '@/components/shared/LoadingScreen';
import { translateAuthError } from '@/lib/auth/errorTranslation';
import { MIN_PASSWORD_LENGTH } from '@/lib/auth/validation';
import { fadeUp, staggerContainer } from '@/components/home2/motion';
import { AuthLayout } from '@/components/auth2/AuthLayout';
import { AuthCard } from '@/components/auth2/AuthCard';
import { AuthHeader } from '@/components/auth2/AuthHeader';
import { AuthField } from '@/components/auth2/AuthField';
import { AuthPasswordInput } from '@/components/auth2/AuthPasswordInput';
import { AuthSubmitButton } from '@/components/auth2/AuthSubmitButton';
import { AuthErrorBanner } from '@/components/auth2/AuthErrorBanner';
import { AuthInfoBanner } from '@/components/auth2/AuthInfoBanner';
import { AuthDivider } from '@/components/auth2/AuthDivider';
import { AuthGoogleButton } from '@/components/auth2/AuthGoogleButton';
import { AuthRoleSelectCard } from '@/components/auth2/AuthRoleSelectCard';
import { PasswordStrengthMeter } from '@/components/auth2/PasswordStrengthMeter';

type AccountType = 'doctor' | 'clinic';

export default function SignUpPage() {
  const router = useRouter();
  const { signUp, signInWithGoogle, user, loading: authLoading } = useAuth();

  const [accountType, setAccountType] = useState<AccountType>('doctor');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  useEffect(() => {
    if (!authLoading && user) {
      router.push('/dashboard-2');
    }
  }, [user, authLoading, router]);

  const passwordsMatch = confirmPassword === '' || password === confirmPassword;
  const confirmError = !passwordsMatch ? 'As senhas não coincidem' : null;

  const triggerShake = () => setShakeKey((k) => k + 1);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError('Por favor, informe seu nome');
      triggerShake();
      return;
    }
    if (password !== confirmPassword) {
      setError('As senhas não coincidem');
      triggerShake();
      return;
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`A senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres`);
      triggerShake();
      return;
    }
    setLoading(true);
    try {
      const { error: signUpError } = await signUp(email, password, name.trim(), accountType);
      if (signUpError) {
        setError(translateAuthError(signUpError.message));
        triggerShake();
      } else {
        setSuccess(true);
        setTimeout(() => router.push('/auth-2/signin'), 3000);
      }
    } catch {
      setError('Erro inesperado. Tente novamente.');
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      const { error: googleError } = await signInWithGoogle();
      if (googleError) {
        setError(translateAuthError(googleError.message));
        triggerShake();
      }
    } catch {
      setError('Erro ao conectar com Google. Tente novamente.');
      triggerShake();
    } finally {
      setGoogleLoading(false);
    }
  };

  if (authLoading) return <LoadingScreen message="Carregando..." />;

  const accountHint = accountType === 'doctor'
    ? 'Você está criando uma conta para atendimento médico individual.'
    : 'Você está criando uma conta administrativa para sua clínica.';

  return (
    <AuthLayout>
      <AuthCard error={!!error} key={shakeKey}>
        <AuthHeader
          title="Criar conta"
          subtitle="Configure sua conta em alguns minutos"
        />

        <motion.form
          className="lg2-form"
          onSubmit={handleSubmit}
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          aria-label="Formulário de cadastro"
        >
          {/* Seletor de tipo de conta */}
          <motion.div variants={fadeUp} custom={0}>
            <div className="cad2-field__label" style={{ marginBottom: '.375rem' }}>
              Tipo de conta <em>*</em>
            </div>
            <LayoutGroup id="lg2-account-ring">
              <div className="lg2-role-grid">
                <AuthRoleSelectCard
                  icon={UserRound}
                  title="Médico independente"
                  description="Atendimento individual"
                  selected={accountType === 'doctor'}
                  ringLayoutId="lg2-account-ring"
                  onClick={() => setAccountType('doctor')}
                />
                <AuthRoleSelectCard
                  icon={Building2}
                  title="Clínica"
                  description="Conta administrativa"
                  selected={accountType === 'clinic'}
                  ringLayoutId="lg2-account-ring"
                  onClick={() => setAccountType('clinic')}
                />
              </div>
            </LayoutGroup>
            <span className="cad2-field__hint" style={{ marginTop: '.375rem' }}>
              {accountHint}
            </span>
          </motion.div>

          <motion.div variants={fadeUp} custom={1}>
            <AuthField
              label="Nome completo"
              type="text"
              placeholder="Seu nome completo"
              required
              autoComplete="name"
              value={name}
              onChange={setName}
              disabled={loading || googleLoading || success}
            />
          </motion.div>

          <motion.div variants={fadeUp} custom={2}>
            <AuthField
              label="Email"
              type="email"
              placeholder="seu@email.com"
              required
              autoComplete="email"
              value={email}
              onChange={setEmail}
              disabled={loading || googleLoading || success}
            />
          </motion.div>

          <motion.div variants={fadeUp} custom={3}>
            <AuthPasswordInput
              label="Senha"
              placeholder={`Mínimo ${MIN_PASSWORD_LENGTH} caracteres`}
              required
              minLength={MIN_PASSWORD_LENGTH}
              autoComplete="new-password"
              value={password}
              onChange={setPassword}
              belowInput={<PasswordStrengthMeter value={password} />}
            />
          </motion.div>

          <motion.div variants={fadeUp} custom={4}>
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

          {success && (
            <AuthInfoBanner variant="success">
              Verifique seu email para confirmar sua conta! Redirecionando para o login...
            </AuthInfoBanner>
          )}

          <motion.div variants={fadeUp} custom={5}>
            <AuthSubmitButton
              label="Criar conta"
              loadingLabel="Criando conta..."
              loading={loading}
              success={success}
              successLabel="Conta criada"
              disabled={googleLoading || !!confirmError}
            />
          </motion.div>
        </motion.form>

        <AuthDivider />

        <AuthGoogleButton
          label="Continuar com Google"
          loading={googleLoading}
          onClick={handleGoogle}
          disabled={loading || success}
        />

        <div className="lg2-footer-nav">
          Já tem uma conta?
          <Link href="/auth-2/signin" className="lg2-link">Fazer login</Link>
        </div>
      </AuthCard>
    </AuthLayout>
  );
}
