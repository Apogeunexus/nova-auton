'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight, Mail, Phone, User } from 'lucide-react';
import { fadeUp } from '@/components/home2/motion';
import { formatShortDate, type Paciente } from '../types';

interface PacienteCardProps {
  paciente: Paciente;
  index: number;
}

export function PacienteCard({ paciente, index }: PacienteCardProps) {
  const active = paciente.status === 'active';

  return (
    <motion.article
      className={`cad2-card-v2 cad2-card-v2--paciente${active ? '' : ' is-inactive'}`}
      custom={index}
      variants={fadeUp}
      initial="hidden"
      animate="show"
    >
      <Link
        href={`/pacientes-2/detalhes?id=${paciente.id}`}
        className="cad2-card-v2__link"
        aria-label={`Ver detalhes de ${paciente.name}`}
      >
        <div className="cad2-card-v2__head">
          <span className="cad2-card-v2__icon" aria-hidden>
            <User size={20} strokeWidth={2.25} />
          </span>
          <div className="cad2-card-v2__title-group">
            <span className="cad2-card-v2__category">
              <span className="cad2-card-v2__category-dot" />
              Paciente
            </span>
            <span className="cad2-card-v2__title">{paciente.name}</span>
            <span
              className={`cad2-card-v2__status ${active ? 'cad2-card-v2__status--active' : 'cad2-card-v2__status--inactive'}`}
            >
              {active ? 'Ativo' : 'Inativo'}
            </span>
          </div>
        </div>

        <div className="cad2-card-v2__body">
          {paciente.email ? (
            <div className="cad2-card-v2__meta-row">
              <Mail size={13} aria-hidden />
              <span className="cad2-card-v2__meta-text" title={paciente.email}>{paciente.email}</span>
            </div>
          ) : null}
          {paciente.phone ? (
            <div className="cad2-card-v2__meta-row">
              <Phone size={13} aria-hidden />
              <span className="cad2-card-v2__meta-text">{paciente.phone}</span>
            </div>
          ) : null}
          {!paciente.email && !paciente.phone ? (
            <div className="cad2-card-v2__meta-row cad2-card-v2__meta-row--muted">
              Sem contato cadastrado
            </div>
          ) : null}
        </div>

        <div className="cad2-card-v2__foot">
          <span className="cad2-card-v2__meta">
            Desde {formatShortDate(paciente.created_at) || '—'}
          </span>
          <span className="cad2-card-v2__foot-cta">
            Ver detalhes <ArrowUpRight size={13} />
          </span>
        </div>
      </Link>
    </motion.article>
  );
}
