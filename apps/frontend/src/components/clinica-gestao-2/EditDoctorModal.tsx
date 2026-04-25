'use client';

import { createPortal } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Edit2, Loader2, X } from 'lucide-react';
import { heroScaleIn } from '@/components/home2/motion';
import type { Doctor, OpResult } from '@/hooks/useClinicDoctors';

interface EditDoctorModalProps {
  doctor: Doctor | null;
  onClose: () => void;
  onSave: (id: string, newName: string) => Promise<OpResult>;
  onMessage: (msg: { type: 'success' | 'error'; text: string }) => void;
}

export function EditDoctorModal({ doctor, onClose, onSave, onMessage }: EditDoctorModalProps) {
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Reset quando abre para um médico diferente
  useEffect(() => {
    if (!doctor) return;
    setName(doctor.name);
    setTimeout(() => inputRef.current?.focus(), 120);
  }, [doctor]);

  // Escape para fechar
  useEffect(() => {
    if (!doctor) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [doctor, onClose]);

  // Body scroll lock
  useEffect(() => {
    if (!doctor) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [doctor]);

  const handleSave = async () => {
    if (!doctor || !name.trim() || saving) return;
    setSaving(true);
    const res = await onSave(doctor.id, name.trim());
    setSaving(false);

    if (res.success) {
      onMessage({ type: 'success', text: 'Dados atualizados com sucesso!' });
      onClose();
    } else {
      onMessage({ type: 'error', text: res.error || 'Erro ao atualizar médico' });
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {doctor && (
        <motion.div
          key="cg2-edit-overlay"
          className="cg2-modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
          role="presentation"
        >
          <motion.div
            className="cg2-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cg2-edit-title"
            variants={heroScaleIn}
            initial="hidden"
            animate="show"
            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.14 } }}
          >
            <header className="cg2-modal__header">
              <div className="cg2-modal__title-group">
                <span className="h2-icon-chip h2-icon-chip--blue" aria-hidden>
                  <Edit2 size={16} />
                </span>
                <h3 id="cg2-edit-title" className="cg2-modal__title">Editar médico</h3>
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
              <div className="cg2-field">
                <label className="cg2-field__label" htmlFor="cg2-edit-name">
                  Nome completo <em>*</em>
                </label>
                <input
                  id="cg2-edit-name"
                  ref={inputRef}
                  type="text"
                  className="cg2-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Dr. João Silva"
                />
              </div>

              <div className="cg2-field">
                <label className="cg2-field__label">
                  E-mail <span className="cg2-optional">(não editável)</span>
                </label>
                <input
                  type="email"
                  className="cg2-input"
                  value={doctor.email}
                  disabled
                />
              </div>
            </div>

            <footer className="cg2-modal__footer">
              <button
                type="button"
                className="cg2-btn cg2-btn--ghost"
                onClick={onClose}
                disabled={saving}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="cg2-btn cg2-btn--primary"
                onClick={handleSave}
                disabled={saving || !name.trim() || name.trim() === doctor.name}
              >
                {saving ? (
                  <>
                    <Loader2 size={14} className="cg2-inline-spin" /> Salvando…
                  </>
                ) : (
                  <>
                    <Check size={14} /> Salvar alterações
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
