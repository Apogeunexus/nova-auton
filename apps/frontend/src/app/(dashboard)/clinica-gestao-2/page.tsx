'use client';

import { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Check, X } from 'lucide-react';

import { useClinicDoctors, type Doctor } from '@/hooks/useClinicDoctors';
import { DoctorRegistrationCard } from '@/components/clinica-gestao-2/DoctorRegistrationCard';
import { DoctorsListCard } from '@/components/clinica-gestao-2/DoctorsListCard';
import { EditDoctorModal } from '@/components/clinica-gestao-2/EditDoctorModal';
import { BlockDoctorModal } from '@/components/clinica-gestao-2/BlockDoctorModal';
import { staggerContainer, H2_EASE } from '@/components/home2/motion';

import '../dashboard-2/tokens.css';
import '../dashboard-2/home2.css';
import './clinica2.css';

export default function ClinicaGestao2Page() {
  const ctx = useClinicDoctors();

  const [editDoctor, setEditDoctor] = useState<Doctor | null>(null);
  const [blockDoctor, setBlockDoctor] = useState<{ doctor: Doctor; block: boolean } | null>(null);

  // Toast global (fora do card, para feedback de ações dos modais)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showToast = useCallback((msg: { type: 'success' | 'error'; text: string }) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <div className="cg2-root">
      {/* ── Header ── */}
      <header className="cg2-header">
        <h1 className="cg2-page-title">Gestão de Clínica</h1>
        <p className="cg2-page-subtitle">
          Gerencie o acesso e cadastro dos médicos da sua clínica.
        </p>
      </header>

      {/* ── Grid: cadastro + lista ── */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="cg2-grid"
      >
        <div className="h2-col-4 cg2-col">
          <DoctorRegistrationCard
            submitting={ctx.submitting}
            onRegister={ctx.registerDoctor}
            onMessage={showToast}
          />
        </div>

        <div className="h2-col-8 cg2-col">
          <DoctorsListCard
            doctors={ctx.doctors}
            loading={ctx.loading}
            onRefresh={ctx.refresh}
            onEdit={setEditDoctor}
            onBlockToggle={(d, block) => setBlockDoctor({ doctor: d, block })}
          />
        </div>
      </motion.div>

      {/* ── Modais ── */}
      <EditDoctorModal
        doctor={editDoctor}
        onClose={() => setEditDoctor(null)}
        onSave={ctx.updateDoctorName}
        onMessage={showToast}
      />

      <BlockDoctorModal
        state={blockDoctor}
        onClose={() => setBlockDoctor(null)}
        onConfirm={ctx.setBlocked}
        onMessage={showToast}
      />

      {/* ── Toast ── */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key="cg2-toast"
            className={`cg2-alert cg2-alert--${toast.type}`}
            style={{
              position: 'fixed',
              bottom: '1.5rem',
              right: '1.5rem',
              maxWidth: 420,
              zIndex: 99998,
              boxShadow: 'var(--h2-shadow-lg)',
            }}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.22, ease: H2_EASE }}
            role="status"
            aria-live="polite"
          >
            {toast.type === 'success' ? (
              <Check size={15} className="cg2-alert__icon" aria-hidden />
            ) : (
              <AlertTriangle size={15} className="cg2-alert__icon" aria-hidden />
            )}
            <span>{toast.text}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Fechar"
              style={{
                marginLeft: 'auto',
                background: 'transparent',
                border: 0,
                cursor: 'pointer',
                color: 'inherit',
                padding: 2,
                display: 'inline-flex',
                alignItems: 'center',
                opacity: 0.7,
              }}
            >
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
