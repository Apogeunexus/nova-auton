'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, Users, UserX } from 'lucide-react';
import { fadeUp } from '@/components/home2/motion';
import { DoctorRow } from './DoctorRow';
import type { Doctor } from '@/hooks/useClinicDoctors';

interface DoctorsListCardProps {
  doctors: Doctor[];
  loading: boolean;
  onRefresh: () => void;
  onEdit: (d: Doctor) => void;
  onBlockToggle: (d: Doctor, block: boolean) => void;
}

function SkeletonRow() {
  return (
    <div className="cg2-skeleton-row" aria-hidden>
      <span className="cg2-skeleton" style={{ width: 34, height: 34, borderRadius: '50%' }} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span className="cg2-skeleton" style={{ width: '40%', height: 14 }} />
        <span className="cg2-skeleton" style={{ width: '60%', height: 12 }} />
      </div>
      <span className="cg2-skeleton" style={{ width: 72, height: 26, borderRadius: 6 }} />
    </div>
  );
}

export function DoctorsListCard({
  doctors,
  loading,
  onRefresh,
  onEdit,
  onBlockToggle,
}: DoctorsListCardProps) {
  const hasDoctors = doctors.length > 0;

  return (
    <motion.article
      className="h2-card cg2-list-card"
      variants={fadeUp}
      custom={1}
      initial="hidden"
      animate="show"
      aria-label="Médicos cadastrados"
    >
      <header className="cg2-list-card__header">
        <div className="cg2-list-card__title-group">
          <span className="h2-icon-chip h2-icon-chip--violet" aria-hidden>
            <Users size={18} />
          </span>
          <span className="cg2-list-card__title">Equipe médica</span>
          {hasDoctors && <span className="cg2-count">{doctors.length}</span>}
        </div>
        <button
          type="button"
          className="cg2-refresh-btn"
          onClick={onRefresh}
          disabled={loading}
          aria-label="Atualizar lista"
          title="Atualizar lista"
        >
          <RotateCcw size={15} className={loading ? 'cg2-spin' : ''} />
        </button>
      </header>

      {loading && !hasDoctors ? (
        <div>
          {[0, 1, 2, 3].map((i) => (
            <SkeletonRow key={i} />
          ))}
        </div>
      ) : !hasDoctors ? (
        <div className="cg2-empty">
          <div className="cg2-empty__icon" aria-hidden>
            <UserX size={22} />
          </div>
          <p className="cg2-empty__title">Nenhum médico cadastrado ainda</p>
          <p className="cg2-empty__text">
            Use o formulário ao lado para adicionar o primeiro médico da sua clínica.
          </p>
        </div>
      ) : (
        <div className="cg2-table-wrap">
          <table className="cg2-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>E-mail</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {doctors.map((d, i) => (
                  <DoctorRow
                    key={d.id}
                    doctor={d}
                    index={i}
                    onEdit={onEdit}
                    onBlockToggle={onBlockToggle}
                  />
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      )}
    </motion.article>
  );
}
