'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { heroScaleIn } from '@/components/home2/motion';

interface ReviewEditModalProps {
  open: boolean;
  title: string;
  children: React.ReactNode;
  onSave: () => void;
  onCancel: () => void;
  canSave?: boolean;
}

export function ReviewEditModal({
  open,
  title,
  children,
  onSave,
  onCancel,
  canSave = true,
}: ReviewEditModalProps) {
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
        className="nc2-modal"
        variants={heroScaleIn}
        initial="hidden"
        animate="show"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={title}
      >
        <div className="nc2-modal__head">
          <h3 className="nc2-modal__title">{title}</h3>
        </div>
        <div className="nc2-modal__body">{children}</div>
        <div className="nc2-modal__foot">
          <button type="button" className="nc2-btn nc2-btn--ghost" onClick={onCancel}>
            Cancelar
          </button>
          <button
            type="button"
            className="nc2-btn nc2-btn--primary"
            onClick={onSave}
            disabled={!canSave}
          >
            Salvar
          </button>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
