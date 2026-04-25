'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { heroScaleIn } from '@/components/home2/motion';
import { formatDuration } from '@/hooks/useConsultationRoomActions';

interface EndCallModalProps {
  open: boolean;
  callDuration: number;
  isRecording: boolean;
  ending: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function EndCallModal(props: EndCallModalProps) {
  const { open, callDuration, isRecording, ending, onConfirm, onCancel } = props;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onCancel]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <motion.div
      className="nc2-modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onCancel}
    >
      <motion.div
        className="nc2-modal nc2-modal--end-call"
        variants={heroScaleIn}
        initial="hidden"
        animate="show"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Confirmar finalização"
      >
        <div className="nc2-modal__head">
          <h3 className="nc2-modal__title">Finalizar consulta?</h3>
        </div>
        <div className="nc2-modal__body">
          <p style={{ margin: 0 }}>
            A consulta durou <strong>{formatDuration(callDuration)}</strong>.
          </p>
          {isRecording ? (
            <div
              style={{
                display: 'flex',
                gap: '0.5rem',
                alignItems: 'flex-start',
                marginTop: '0.75rem',
                padding: '0.625rem 0.75rem',
                background: 'var(--h2-warning-bg)',
                color: '#b45309',
                border: '1px solid rgba(245,158,11,0.24)',
                borderRadius: 'var(--h2-radius-sm)',
                fontSize: '0.8125rem',
                lineHeight: 1.45,
              }}
            >
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>A gravação ainda está ativa. Ao finalizar, ela será encerrada e salva automaticamente.</span>
            </div>
          ) : null}
        </div>
        <div className="nc2-modal__foot">
          <button type="button" className="nc2-btn nc2-btn--ghost" onClick={onCancel} disabled={ending}>
            Continuar consulta
          </button>
          <button type="button" className="nc2-btn nc2-btn--danger" onClick={onConfirm} disabled={ending}>
            {ending ? 'Finalizando...' : 'Sim, finalizar'}
          </button>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
