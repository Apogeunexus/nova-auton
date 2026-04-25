'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Calendar, DollarSign, ArrowRight } from 'lucide-react';
import { SpecialtyBadge } from './SpecialtyBadge';
import {
  ProfissionalRedeApoio,
  getAvatarColor,
  getInitials,
  formatPreco,
  getDisponibilidadeResumo,
} from '@/lib/mock-rede-apoio';
import { fadeUp } from '@/components/home2/motion';

interface ProfessionalCardProps {
  profissional: ProfissionalRedeApoio;
  onEncaminhar: (profissional: ProfissionalRedeApoio) => void;
  index?: number;
}

export function ProfessionalCard({ profissional, onEncaminhar, index = 0 }: ProfessionalCardProps) {
  const router = useRouter();
  const avatarColor = getAvatarColor(profissional.nome);
  const initials = getInitials(profissional.nome);
  const disponibilidadeResumo = getDisponibilidadeResumo(profissional.disponibilidade);

  return (
    <motion.article
      className="rede-apoio-card"
      custom={Math.min(index, 11)}
      variants={fadeUp}
      initial="hidden"
      animate="show"
    >
      <div className="rede-apoio-card-header">
        <div
          className="rede-apoio-avatar"
          style={{ backgroundColor: avatarColor }}
        >
          <span className="rede-apoio-avatar-text">{initials}</span>
        </div>
        <div className="rede-apoio-card-info">
          <h3 className="rede-apoio-card-name">{profissional.nome}</h3>
          <p className="rede-apoio-card-crm">{profissional.crm}</p>
        </div>
      </div>

      <div className="rede-apoio-card-body">
        <SpecialtyBadge especialidade={profissional.especialidade} />

        <p className="rede-apoio-card-desc">
          {profissional.descricao.length > 120
            ? profissional.descricao.substring(0, 120) + '...'
            : profissional.descricao}
        </p>

        <div className="rede-apoio-card-details">
          <div className="rede-apoio-card-detail">
            <DollarSign size={16} />
            <span className="rede-apoio-card-price">{formatPreco(profissional.preco_consulta)}</span>
            <span className="rede-apoio-card-price-label">/ consulta</span>
          </div>
          <div className="rede-apoio-card-detail">
            <Calendar size={16} />
            <span>{disponibilidadeResumo}</span>
          </div>
        </div>
      </div>

      <div className="rede-apoio-card-actions">
        <button
          type="button"
          onClick={() => router.push(`/rede-apoio/profissional/${profissional.id}`)}
          className="rede-apoio-btn-outline"
        >
          Ver Perfil
          <ArrowRight size={14} />
        </button>
        <button
          onClick={() => onEncaminhar(profissional)}
          className="rede-apoio-btn-primary"
        >
          Encaminhar Paciente
        </button>
      </div>
    </motion.article>
  );
}
