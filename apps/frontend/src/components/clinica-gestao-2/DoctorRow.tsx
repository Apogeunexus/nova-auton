'use client';

import { motion } from 'framer-motion';
import { Edit2, Trash2, Unlock } from 'lucide-react';
import { rowFadeIn } from '@/components/home2/motion';
import type { Doctor } from '@/hooks/useClinicDoctors';

interface DoctorRowProps {
  doctor: Doctor;
  index: number;
  onEdit: (d: Doctor) => void;
  onBlockToggle: (d: Doctor, block: boolean) => void;
}

function getInitial(name: string): string {
  return (name.trim()[0] ?? '?').toUpperCase();
}

export function DoctorRow({ doctor, index, onEdit, onBlockToggle }: DoctorRowProps) {
  const isBlocked = !!doctor.medico_deletado;

  return (
    <motion.tr
      className={`cg2-tr${isBlocked ? ' is-blocked' : ''}`}
      variants={rowFadeIn}
      custom={index}
      initial="hidden"
      animate="show"
      exit={{ opacity: 0, x: -8, transition: { duration: 0.15 } }}
      layout
    >
      <td className="cg2-td cg2-td--name">
        <span className="cg2-avatar" aria-hidden>{getInitial(doctor.name)}</span>
        <div className="cg2-name-block">
          <span className={`cg2-name${isBlocked ? ' cg2-name--blocked' : ''}`}>
            {doctor.name}
          </span>
          {isBlocked && <span className="cg2-badge-blocked">Bloqueado</span>}
        </div>
      </td>

      <td className="cg2-td cg2-td--email">{doctor.email}</td>

      <td className="cg2-td cg2-td--actions">
        <div className="cg2-actions-group" aria-label="Ações do médico">
          <button
            type="button"
            className="cg2-action-btn cg2-action-btn--edit"
            title="Editar nome"
            onClick={() => onEdit(doctor)}
            aria-label={`Editar ${doctor.name}`}
          >
            <Edit2 size={13} />
          </button>

          {isBlocked ? (
            <button
              type="button"
              className="cg2-action-btn cg2-action-btn--unblock"
              title="Liberar acesso"
              onClick={() => onBlockToggle(doctor, false)}
              aria-label={`Liberar acesso de ${doctor.name}`}
            >
              <Unlock size={13} />
            </button>
          ) : (
            <button
              type="button"
              className="cg2-action-btn cg2-action-btn--block"
              title="Bloquear acesso"
              onClick={() => onBlockToggle(doctor, true)}
              aria-label={`Bloquear acesso de ${doctor.name}`}
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </td>
    </motion.tr>
  );
}
