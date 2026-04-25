'use client';

import { createPortal } from 'react-dom';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Trash2, Unlock, X } from 'lucide-react';
import { heroScaleIn } from '@/components/home2/motion';
import type { Doctor, OpResult } from '@/hooks/useClinicDoctors';

interface BlockDoctorModalProps {
  state: { doctor: Doctor; block: boolean } | null;
  onClose: () => void;
  onConfirm: (id: string, blocked: boolean) => Promise<OpResult>;
  onMessage: (msg: { type: 'success' | 'error'; text: string }) => void;
}

export function BlockDoctorModal({ state, onClose, onConfirm, onMessage }: BlockDoctorModalProps) {
  const [busy, setBusy] = useState(false);

  // Escape
  useEffect(() => {
    if (!state) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [state, onClose]);

  // Body scroll lock
  useEffect(() => {
    if (!state) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [state]);

  const handleConfirm = async () => {
    if (!state || busy) return;
    setBusy(true);
    const res = await onConfirm(state.doctor.id, state.block);
    setBusy(false);

    if (res.success) {
      onMessage({
        type: 'success',
        text: state.block
          ? 'Acesso do médico bloqueado com sucesso!'
          : `Acesso do médico ${state.doctor.name} liberado com sucesso!`,
      });
      onClose();
    } else {
      onMessage({
        type: 'error',
        text: res.error || (state.block ? 'Erro ao bloquear médico' : 'Erro ao liberar acesso do médico'),
      });
    }
  };

  if (typeof document === 'undefined') return null;

  const blocking = state?.block === true;

  return createPortal(
    <AnimatePresence>
      {state && (
        <motion.div
          key="cg2-block-overlay"
          className="cg2-modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
          role="presentation"
        >
          <motion.div
            className="cg2-modal cg2-modal--sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cg2-block-title"
            variants={heroScaleIn}
            initial="hidden"
            animate="show"
            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.14 } }}
          >
            <header className="cg2-modal__header">
              <div className="cg2-modal__title-group">
                <span
                  className={`h2-icon-chip ${blocking ? 'h2-icon-chip--orange' : 'h2-icon-chip--mint'}`}
                  aria-hidden
                >
                  {blocking ? <Trash2 size={16} /> : <Unlock size={16} />}
                </span>
                <h3 id="cg2-block-title" className="cg2-modal__title">
                  {blocking ? 'Bloquear acesso?' : 'Liberar acesso?'}
                </h3>
              </div>
              <button
                type="button"
                className="cg2-modal__close"
                onClick={onClose}
                aria-label="Fechar"
              >
                <X size={16} />
              </button>
            </header>

            <div className="cg2-modal__body">
              <p className="cg2-modal__text">
                Tem certeza que deseja {blocking ? 'bloquear' : 'liberar'} o acesso de{' '}
                <strong>{state.doctor.name}</strong>?{' '}
                {blocking
                  ? 'Ele não poderá mais acessar a plataforma.'
                  : 'Ele voltará a ter acesso normal à plataforma.'}
              </p>
            </div>

            <footer className="cg2-modal__footer">
              <button
                type="button"
                className="cg2-btn cg2-btn--ghost"
                onClick={onClose}
                disabled={busy}
              >
                Cancelar
              </button>
              <button
                type="button"
                className={`cg2-btn ${blocking ? 'cg2-btn--danger' : 'cg2-btn--success'}`}
                onClick={handleConfirm}
                disabled={busy}
              >
                {busy ? (
                  <>
                    <Loader2 size={14} className="cg2-inline-spin" />{' '}
                    {blocking ? 'Bloqueando…' : 'Liberando…'}
                  </>
                ) : blocking ? (
                  <>
                    <Trash2 size={14} /> Confirmar bloqueio
                  </>
                ) : (
                  <>
                    <Unlock size={14} /> Confirmar liberação
                  </>
                )}
              </button>
            </footer>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
