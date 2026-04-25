'use client';

import { motion } from 'framer-motion';
import { Activity, ArrowRight, Stethoscope } from 'lucide-react';
import { rowFadeIn } from './motion';
import { ConsultaItem } from './types';

interface ConsultaListItemProps {
  consulta: ConsultaItem;
  index?: number;
  onClick?: () => void;
}

function formatTime(iso?: string): string {
  if (!iso) return '--:--';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '--:--';
  return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function formatDuration(c: ConsultaItem): string {
  const mins = c.duracao
    ? Math.round(c.duracao)
    : c.duration
    ? Math.round(c.duration / 60)
    : 0;
  return mins > 0 ? `${mins} min` : '—';
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function ConsultaListItem({ consulta, index = 0, onClick }: ConsultaListItemProps) {
  const name = consulta.patients?.name || consulta.patient_name || 'Paciente';
  const initials = getInitials(name);
  const time = formatTime(consulta.consulta_inicio || consulta.created_at);
  const duration = formatDuration(consulta);
  const isTele = consulta.consultation_type === 'TELEMEDICINA';
  const tipoLabel = isTele ? 'Telemedicina' : 'Presencial';
  const salaLabel = isTele ? 'Sala virtual' : 'Presencial';

  return (
    <motion.button
      type="button"
      custom={index}
      variants={rowFadeIn}
      initial="hidden"
      animate="show"
      whileHover={{ x: 2 }}
      transition={{ duration: 0.2 }}
      className="h2-consulta-row"
      onClick={onClick}
      aria-label={`${name}, ${tipoLabel}, início ${time}, duração ${duration}, ${salaLabel}`}
    >
      <span className="h2-consulta-row__avatar" aria-hidden>
        {initials}
      </span>
      <span className="h2-consulta-row__patient">
        <span className="h2-consulta-row__name" title={name}>{name}</span>
        <span className="h2-consulta-row__type">
          {isTele ? <Activity size={12} /> : <Stethoscope size={12} />}
          {tipoLabel}
        </span>
      </span>
      <span className="h2-consulta-row__time">{time}</span>
      <span className="h2-consulta-row__duration">{duration}</span>
      <span className={`h2-chip h2-chip--${isTele ? 'info' : 'muted'}`}>{salaLabel}</span>
      <span className="h2-consulta-row__chevron" aria-hidden>
        <ArrowRight size={16} />
      </span>
    </motion.button>
  );
}
