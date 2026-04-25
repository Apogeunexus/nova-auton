'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, X, Loader2, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { heroScaleIn } from '@/components/home2/motion';
import { useAccountDeletion } from '@/hooks/useAccountDeletion';

interface DeleteAccountModalProps {
  open: boolean;
  onClose: () => void;
  onDeleted: () => void;
}

export function DeleteAccountModal({ open, onClose, onDeleted }: DeleteAccountModalProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const handleConfirm = async () => {
    // Mock: em produção, chamaria gateway `POST /account/delete` com senha
    await new Promise((r) => setTimeout(r, 1000));
  };

  const deletion = useAccountDeletion(handleConfirm);

  useEffect(() => {
    if (!open) return;
    deletion.reset();
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape' && !deletion.loading) onClose(); };
    document.addEventListener('keydown', handler);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handler);
      document.body.style.overflow = prev;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (deletion.step === 'confirmed') {
      const t = setTimeout(() => {
        onDeleted();
      }, 1600);
      return () => clearTimeout(t);
    }
  }, [deletion.step, onDeleted]);

  if (!mounted || typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="cfg2-modal-overlay"
          onClick={(e) => e.target === e.currentTarget && !deletion.loading && onClose()}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <motion.div
            className="cfg2-modal cfg2-modal--danger"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cfg2-del-title"
            variants={heroScaleIn}
            initial="hidden" animate="show"
            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.14 } }}
          >
            <div className="cfg2-modal__head">
              <span className="cfg2-modal__icon cfg2-modal__icon--danger" aria-hidden>
                {deletion.step === 'confirmed' ? <CheckCircle2 size={18} /> : <ShieldAlert size={18} />}
              </span>
              <div className="cfg2-modal__title-group">
                <h2 className="cfg2-modal__title" id="cfg2-del-title">
                  {deletion.step === 'confirmed' ? 'Conta programada para exclusão' : 'Excluir conta permanentemente'}
                </h2>
                <p className="cfg2-modal__desc">
                  {deletion.step === 'typed-confirm' && 'Passo 1 de 2 — Confirmação'}
                  {deletion.step === 'reauth' && 'Passo 2 de 2 — Autenticação'}
                  {deletion.step === 'confirmed' && 'Você tem 24h para reverter'}
                </p>
              </div>
              <button type="button" className="cfg2-modal__close" onClick={onClose} aria-label="Fechar" disabled={deletion.loading}>
                <X size={18} />
              </button>
            </div>

            <div className="cfg2-modal__body">
              {deletion.step === 'typed-confirm' && (
                <>
                  <div style={{
                    padding: '0.875rem 1rem',
                    background: 'rgba(239,68,68,0.08)',
                    border: '1px solid rgba(239,68,68,0.2)',
                    borderRadius: 'var(--h2-radius-sm)',
                    fontSize: '0.8125rem',
                    color: 'var(--h2-text)',
                    lineHeight: 1.5,
                  }}>
                    <strong style={{ color: 'var(--h2-danger)', display: 'block', marginBottom: 4 }}>
                      Esta ação é irreversível após 24h
                    </strong>
                    Você perderá permanentemente:
                    <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
                      <li>Todas as consultas e gravações</li>
                      <li>Pacientes e anamneses cadastrados</li>
                      <li>Histórico de prescrições</li>
                      <li>Integrações conectadas</li>
                    </ul>
                  </div>
                  <div className="cad2-field">
                    <label className="cad2-field__label" htmlFor="cfg2-del-confirm">
                      Digite <strong style={{ color: 'var(--h2-danger)' }}>EXCLUIR</strong> para confirmar
                    </label>
                    <input
                      id="cfg2-del-confirm"
                      className="cad2-input"
                      type="text"
                      value={deletion.typedValue}
                      onChange={(e) => deletion.setTypedValue(e.target.value)}
                      placeholder="EXCLUIR"
                      autoComplete="off"
                      autoFocus
                    />
                  </div>
                  {deletion.error && (
                    <div className="cfg2-feedback-chip cfg2-feedback-chip--error" style={{ alignSelf: 'flex-start' }}>
                      {deletion.error}
                    </div>
                  )}
                </>
              )}

              {deletion.step === 'reauth' && (
                <>
                  <p style={{ fontSize: '0.875rem', color: 'var(--h2-text-secondary)', margin: 0, lineHeight: 1.55 }}>
                    Confirme sua senha atual para prosseguir. Após a exclusão, você será deslogado.
                  </p>
                  <div className="cad2-field">
                    <label className="cad2-field__label" htmlFor="cfg2-del-pwd">Senha atual</label>
                    <input
                      id="cfg2-del-pwd"
                      className="cad2-input"
                      type="password"
                      value={deletion.password}
                      onChange={(e) => deletion.setPassword(e.target.value)}
                      autoComplete="current-password"
                      autoFocus
                      disabled={deletion.loading}
                    />
                  </div>
                  {deletion.error && (
                    <div className="cfg2-feedback-chip cfg2-feedback-chip--error" style={{ alignSelf: 'flex-start' }}>
                      {deletion.error}
                    </div>
                  )}
                </>
              )}

              {deletion.step === 'confirmed' && (
                <div style={{ textAlign: 'center', padding: '1rem 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <CheckCircle2 size={48} color="var(--h2-success)" style={{ margin: '0 auto' }} />
                  <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--h2-text)' }}>
                    Sua conta será excluída em 24h
                  </div>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--h2-text-muted)', margin: 0, lineHeight: 1.5 }}>
                    Enviamos um email com instruções para reverter a exclusão.<br />
                    Você será deslogado em instantes.
                  </p>
                </div>
              )}
            </div>

            <div className="cfg2-modal__foot">
              {deletion.step === 'reauth' && (
                <button type="button" className="cfg2-btn cfg2-btn--ghost" onClick={deletion.back} disabled={deletion.loading}>
                  <ArrowLeft size={14} />
                  Voltar
                </button>
              )}
              {deletion.step !== 'confirmed' && (
                <>
                  <button type="button" className="cfg2-btn cfg2-btn--ghost" onClick={onClose} disabled={deletion.loading} style={{ marginLeft: deletion.step === 'reauth' ? 0 : 'auto' }}>
                    Cancelar
                  </button>
                  <button
                    type="button"
                    className="cfg2-btn cfg2-btn--danger-solid"
                    onClick={deletion.advance}
                    disabled={
                      (deletion.step === 'typed-confirm' && !deletion.canProceedFromStep1) ||
                      (deletion.step === 'reauth' && !deletion.canProceedFromStep2) ||
                      deletion.loading
                    }
                  >
                    {deletion.loading && <Loader2 size={14} style={{ animation: 'h2-rotate 1s linear infinite' }} />}
                    {deletion.step === 'typed-confirm' ? 'Continuar' : 'Excluir conta'}
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
