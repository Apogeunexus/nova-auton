'use client';

import { Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { rowFadeIn } from '@/components/home2/motion';
import type { WizardPatient } from '@/hooks/useNovaConsultaWizard';

interface PatientPickCardProps {
  index: number;
  patient: WizardPatient;
  selected: boolean;
  onSelect: () => void;
}

function initial(name: string): string {
  return (name?.trim()?.[0] ?? '?').toUpperCase();
}

export function PatientPickCard({ index, patient, selected, onSelect }: PatientPickCardProps) {
  const active = patient.status !== 'inactive' && patient.status !== 'archived';
  return (
    <motion.button
      type="button"
      custom={index}
      variants={rowFadeIn}
      initial="hidden"
      animate="show"
      onClick={onSelect}
      aria-pressed={selected}
      className={`nc2-patient-pick${selected ? ' is-selected' : ''}`}
    >
      <span className="nc2-patient-pick__avatar" aria-hidden>
        {initial(patient.name)}
      </span>
      <div className="nc2-patient-pick__info">
        <span className="nc2-patient-pick__name">{patient.name}</span>
        <span className="nc2-patient-pick__meta">
          {patient.email ?? 'Sem email'}
          {patient.phone ? ` · ${patient.phone}` : ''}
        </span>
      </div>
      <span
        className={`nc2-patient-pick__status ${
          active ? 'nc2-patient-pick__status--active' : 'nc2-patient-pick__status--inactive'
        }`}
      >
        {active ? 'Ativo' : 'Inativo'}
      </span>
      <span className="nc2-patient-pick__radio" aria-hidden>
        {selected ? <Check size={12} strokeWidth={3.5} /> : null}
      </span>
    </motion.button>
  );
}
