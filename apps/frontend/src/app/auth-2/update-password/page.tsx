'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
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
import { PasswordStrengthMeter } from '@/components/auth2/PasswordStrengthMeter';

export default function UpdatePasswordPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);

  const passwordsMatch = confirmPassword === '' || password === confirmPassword;
  const confirmError = !passwordsMatch ? 'As senhas não coincidem' : null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError('As senhas não coincidem');
      setShakeKey((k) => k + 1);
      return;
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`A senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres`);
      setShakeKey((k) => k + 1);
      return;
    }
    setLoading(true);
    try {
      const { error: authError } = await (supabase.auth.updateUser as any)({ password });
      if (authError) throw authError;

      const userId = (user as { id?: string } | null)?.id;
      if (userId) {
        const queryResult = await supabase
          .from('medicos')
          .update({ primeiro_acesso: false })
          .eq('user_auth', userId);
        const dbError = (queryResult as { error?: { message?: string } } | null)?.error;
        if (dbError) throw dbError;
      }
      router.replace('/dashboard-2');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao atualizar senha';
      setError(translateAuthError(message));
      setShakeKey((k) => k + 1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <AuthCard error={!!error} key={shakeKey}>
        <AuthHeader
          icon={ShieldCheck}
          title="Primeiro acesso"
          subtitle="Para sua segurança, defina uma nova senha para continuar."
        />

        <AuthInfoBanner variant="info">
          Escolha uma senha forte que você não use em outros sites. Recomendamos usar um gerenciador de senhas.
        </AuthInfoBanner>

        <motion.form
          className="lg2-form"
          onSubmit={handleSubmit}
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          aria-label="Formulário de nova senha (primeiro acesso)"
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
              label="Definir senha e entrar"
              loadingLabel="Atualizando..."
              loading={loading}
              disabled={!!confirmError}
            />
          </motion.div>
        </motion.form>
      </AuthCard>
    </AuthLayout>
  );
}
