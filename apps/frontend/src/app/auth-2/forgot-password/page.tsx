'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { translateAuthError } from '@/lib/auth/errorTranslation';
import { fadeUp, staggerContainer } from '@/components/home2/motion';
import { AuthLayout } from '@/components/auth2/AuthLayout';
import { AuthCard } from '@/components/auth2/AuthCard';
import { AuthHeader } from '@/components/auth2/AuthHeader';
import { AuthField } from '@/components/auth2/AuthField';
import { AuthSubmitButton } from '@/components/auth2/AuthSubmitButton';
import { AuthErrorBanner } from '@/components/auth2/AuthErrorBanner';
import { AuthInfoBanner } from '@/components/auth2/AuthInfoBanner';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { resetPassword } = useAuth();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { error: resetError } = await resetPassword(email);
      if (resetError) {
        setError(translateAuthError(resetError.message));
        setShakeKey((k) => k + 1);
      } else {
        setSuccess(true);
        setTimeout(() => router.push('/auth-2/signin'), 5000);
      }
    } catch {
      setError('Erro ao enviar email. Tente novamente.');
      setShakeKey((k) => k + 1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <AuthCard error={!!error} key={shakeKey} tight>
        <AuthHeader
          icon={Mail}
          title="Recuperar acesso"
          subtitle="Enviaremos um link de redefinição de senha para o seu email cadastrado."
          centered
        />

        <motion.form
          className="lg2-form"
          onSubmit={handleSubmit}
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          aria-label="Formulário de recuperação de senha"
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
              disabled={loading || success}
            />
          </motion.div>

          <AuthErrorBanner message={error} />

          {success && (
            <AuthInfoBanner variant="success">
              Email de recuperação enviado! Verifique sua caixa de entrada. Redirecionando para o login...
            </AuthInfoBanner>
          )}

          <motion.div variants={fadeUp} custom={1}>
            <AuthSubmitButton
              label="Enviar link de recuperação"
              loadingLabel="Enviando..."
              loading={loading}
              success={success}
              successLabel="Link enviado"
            />
          </motion.div>
        </motion.form>

        <div className="lg2-footer-nav">
          <Link href="/auth-2/signin" className="lg2-link">
            <ArrowLeft size={14} /> Voltar para o login
          </Link>
        </div>
      </AuthCard>
    </AuthLayout>
  );
}
