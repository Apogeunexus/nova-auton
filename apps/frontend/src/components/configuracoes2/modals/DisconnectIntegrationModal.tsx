'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';
import { heroScaleIn } from '@/components/home2/motion';

interface DisconnectIntegrationModalProps {
  open: boolean;
  integrationName: string;
  consequence: string;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
}

export function DisconnectIntegrationModal({
  open,
  integrationName,
  consequence,
  onClose,
  onConfirm,
}: DisconnectIntegrationModalProps) {
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handler);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!mounted || typeof document === 'undefined') return null;

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="cfg2-modal-overlay"
          onClick={(e) => e.target === e.currentTarget && !loading && onClose()}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          role="presentation"
        >
          <motion.div
            className="cfg2-modal cfg2-modal--danger"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cfg2-disconnect-title"
            variants={heroScaleIn}
            initial="hidden"
            animate="show"
            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.14 } }}
          >
            <div className="cfg2-modal__head">
              <span className="cfg2-modal__icon cfg2-modal__icon--danger" aria-hidden>
                <AlertTriangle size={18} />
              </span>
              <div className="cfg2-modal__title-group">
                <h2 className="cfg2-modal__title" id="cfg2-disconnect-title">
                  Desconectar {integrationName}?
                </h2>
                <p className="cfg2-modal__desc">{consequence}</p>
              </div>
              <button className="cfg2-modal__close" onClick={onClose} aria-label="Fechar" disabled={loading}>
                <X size={18} />
              </button>
            </div>
            <div className="cfg2-modal__foot">
              <button className="cfg2-btn cfg2-btn--ghost" onClick={onClose} disabled={loading}>
                Cancelar
              </button>
              <button
                className="cfg2-btn cfg2-btn--danger-solid"
                onClick={handleConfirm}
                disabled={loading}
              >
                {loading ? 'Desconectando...' : 'Desconectar'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
