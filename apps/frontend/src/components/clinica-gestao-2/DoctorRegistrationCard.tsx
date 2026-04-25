'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Check, KeyRound, Loader2, UserPlus } from 'lucide-react';
import { fadeUp } from '@/components/home2/motion';
import type { OpResult } from '@/hooks/useClinicDoctors';

interface DoctorRegistrationCardProps {
  submitting: boolean;
  onRegister: (name: string, email: string) => Promise<OpResult>;
  onMessage: (msg: { type: 'success' | 'error'; text: string }) => void;
  localAlert?: { type: 'success' | 'error'; text: string } | null;
}

export function DoctorRegistrationCard({
  submitting,
  onRegister,
  onMessage,
  localAlert,
}: DoctorRegistrationCardProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [inlineMsg, setInlineMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || !name.trim() || !email.trim()) return;
    setInlineMsg(null);

    const res = await onRegister(name.trim(), email.trim());
    if (res.success) {
      const successText = `Médico ${res.doctorName} cadastrado com sucesso! Senha: meuprimeiroacesso_123456789`;
      setInlineMsg({ type: 'success', text: successText });
      onMessage({ type: 'success', text: successText });
      setName('');
      setEmail('');
    } else {
      const text = res.error || 'Erro desconhecido ao cadastrar médico';
      setInlineMsg({ type: 'error', text });
      onMessage({ type: 'error', text });
    }
  };

  const currentAlert = inlineMsg ?? localAlert ?? null;

  return (
    <motion.article
      className="h2-card cg2-register-card"
      variants={fadeUp}
      custom={0}
      initial="hidden"
      animate="show"
      aria-label="Cadastrar novo médico"
    >
      <header className="h2-card__header">
        <div className="h2-card__title-group">
          <span className="h2-icon-chip h2-icon-chip--blue" aria-hidden>
            <UserPlus size={18} />
          </span>
          <span className="h2-card__title">Cadastrar novo</span>
        </div>
      </header>

      <form className="cg2-register-card__form" onSubmit={handleSubmit}>
        <div className="cg2-field">
          <label className="cg2-field__label" htmlFor="cg2-new-name">
            Nome completo <em>*</em>
          </label>
          <input
            id="cg2-new-name"
            type="text"
            className="cg2-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Dr. João Silva"
            required
            disabled={submitting}
          />
        </div>

        <div className="cg2-field">
          <label className="cg2-field__label" htmlFor="cg2-new-email">
            E-mail profissional <em>*</em>
          </label>
          <input
            id="cg2-new-email"
            type="email"
            className="cg2-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="medico@clinica.com"
            required
            disabled={submitting}
          />
        </div>

        <div className="cg2-hint">
          <KeyRound size={14} className="cg2-hint__icon" aria-hidden />
          <span>
            Senha padrão do primeiro acesso: <code>meuprimeiroacesso_123456789</code>
          </span>
        </div>

        <button
          type="submit"
          className="cg2-register-card__submit"
          disabled={submitting || !name.trim() || !email.trim()}
        >
          {submitting ? (
            <>
              <Loader2 size={15} className="cg2-inline-spin" /> Cadastrando…
            </>
          ) : (
            <>
              <UserPlus size={15} /> Cadastrar médico
            </>
          )}
        </button>

        <AnimatePresence>
          {currentAlert && (
            <motion.div
              key={currentAlert.text}
              className={`cg2-alert cg2-alert--${currentAlert.type}`}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6, transition: { duration: 0.15 } }}
              role="status"
              aria-live="polite"
            >
              {currentAlert.type === 'success' ? (
                <Check size={15} className="cg2-alert__icon" aria-hidden />
              ) : (
                <AlertTriangle size={15} className="cg2-alert__icon" aria-hidden />
              )}
              <span>{currentAlert.text}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </form>
    </motion.article>
  );
}
