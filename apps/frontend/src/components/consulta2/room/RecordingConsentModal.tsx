'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';
import { heroScaleIn } from '@/components/home2/motion';

interface RecordingConsentModalProps {
  open: boolean;
  onGrant: () => void;
  onDecline: () => void;
}

export function RecordingConsentModal({ open, onGrant, onDecline }: RecordingConsentModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDecline();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onDecline]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <motion.div
      className="nc2-modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onDecline}
    >
      <motion.div
        className="nc2-modal"
        variants={heroScaleIn}
        initial="hidden"
        animate="show"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Consentimento de gravação"
      >
        <div className="nc2-modal__head">
          <h3 className="nc2-modal__title">
            <ShieldCheck
              size={18}
              style={{ verticalAlign: -3, marginRight: 6, color: 'var(--h2-action)' }}
            />
            Autorização de gravação
          </h3>
        </div>
        <div className="nc2-modal__body">
          <p style={{ margin: 0 }}>
            Eu confirmo que o paciente foi informado e consentiu com a gravação e transcrição da consulta para fins
            médicos e de análise.
          </p>
          <ul style={{ margin: '0.75rem 0 0', paddingLeft: '1.25rem', fontSize: '0.8125rem', lineHeight: 1.6, color: 'var(--h2-text-muted)' }}>
            <li>Os dados serão armazenados em conformidade com a LGPD.</li>
            <li>Você pode interromper a gravação a qualquer momento.</li>
            <li>O arquivo fica vinculado ao prontuário da consulta.</li>
          </ul>
        </div>
        <div className="nc2-modal__foot">
          <button type="button" className="nc2-btn nc2-btn--ghost" onClick={onDecline}>
            Ainda não
          </button>
          <button type="button" className="nc2-btn nc2-btn--primary" onClick={onGrant}>
            Confirmar e gravar
          </button>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
