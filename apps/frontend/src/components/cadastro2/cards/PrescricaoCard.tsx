'use client';

import { motion } from 'framer-motion';
import { Clock, Leaf, Pencil, Pill, Star, Trash2 } from 'lucide-react';
import { fadeUp } from '@/components/home2/motion';
import type { Prescricao } from '../types';

interface PrescricaoCardProps {
  prescricao: Prescricao;
  index: number;
  onEdit: (p: Prescricao) => void;
  onDelete: (p: Prescricao) => void;
  onToggleFav: (p: Prescricao) => void;
}

export function PrescricaoCard({ prescricao, index, onEdit, onDelete, onToggleFav }: PrescricaoCardProps) {
  const isSuplemento = prescricao._tipo === 'suplementos';
  const catalogo = isSuplemento
    ? prescricao.catalogo_suplementos
    : prescricao.catalogo_fitoterapicos;

  const nome = catalogo?.nome ?? '(Sem nome)';
  const variantClass = isSuplemento ? 'cad2-card-v2--suplemento' : 'cad2-card-v2--fitoterapico';
  const Icon = isSuplemento ? Pill : Leaf;
  const tipoLabel = isSuplemento ? 'Suplemento' : 'Fitoterápico';
  const horarios = prescricao.horarios ?? [];

  return (
    <motion.article
      className={`cad2-card-v2 ${variantClass}`}
      custom={index}
      variants={fadeUp}
      initial="hidden"
      animate="show"
    >
      <div className="cad2-card-v2__head">
        <span className="cad2-card-v2__icon" aria-hidden>
          <Icon size={20} strokeWidth={2.25} />
        </span>
        <div className="cad2-card-v2__title-group">
          <span className="cad2-card-v2__category">
            <span className="cad2-card-v2__category-dot" />
            {tipoLabel}{catalogo?.tipo ? ` · ${catalogo.tipo}` : ''}
          </span>
          <span className="cad2-card-v2__title">{nome}</span>
          {prescricao.dosagem ? (
            <span className="cad2-card-v2__tag" style={{ marginTop: 2 }}>
              <Pill size={11} /> {prescricao.dosagem}
            </span>
          ) : null}
        </div>
        <button
          type="button"
          className={`cad2-card-v2__fav-btn${prescricao.favorito ? ' is-active' : ''}`}
          onClick={() => onToggleFav(prescricao)}
          aria-pressed={prescricao.favorito}
          title={prescricao.favorito ? 'Desfavoritar' : 'Favoritar'}
        >
          <Star size={15} />
        </button>
      </div>

      <div className="cad2-card-v2__stats">
        <div className="cad2-card-v2__stat">
          <span className="cad2-card-v2__stat-value cad2-card-v2__stat-value--hero">
            <Clock size={13} style={{ marginRight: 4, verticalAlign: -2 }} />
            {horarios.length}
          </span>
          <span className="cad2-card-v2__stat-label">
            {horarios.length === 1 ? 'Horário' : 'Horários'}
          </span>
        </div>
        <div className="cad2-card-v2__stat">
          <span className="cad2-card-v2__stat-value">
            {prescricao.dosagem ? prescricao.dosagem.split(' ')[0] || '—' : '—'}
          </span>
          <span className="cad2-card-v2__stat-label">Dose</span>
        </div>
        <div className="cad2-card-v2__stat">
          <span className="cad2-card-v2__stat-value">
            {(prescricao.tags ?? []).length}
          </span>
          <span className="cad2-card-v2__stat-label">Tags</span>
        </div>
      </div>

      <div className="cad2-card-v2__body">
        {horarios.length > 0 ? (
          <div className="cad2-card-v2__tags">
            {horarios.slice(0, 4).map((h, i) => (
              <span key={i} className="cad2-card-v2__tag">
                <Clock size={10} /> {h}
              </span>
            ))}
            {horarios.length > 4 ? (
              <span className="cad2-card-v2__tag cad2-card-v2__tag--muted">
                +{horarios.length - 4}
              </span>
            ) : null}
          </div>
        ) : null}
        {(prescricao.descricao || catalogo?.descricao) ? (
          <p className="cad2-card-v2__desc">
            {prescricao.descricao || catalogo?.descricao}
          </p>
        ) : null}
      </div>

      <div className="cad2-card-v2__foot">
        <span className="cad2-card-v2__meta">
          {prescricao.favorito ? (
            <span className="cad2-card-v2__fav-chip">
              <Star size={10} /> Favorito
            </span>
          ) : (
            tipoLabel
          )}
        </span>
        <div className="cad2-card-v2__actions">
          <button
            type="button"
            className="cad2-card-v2__action"
            onClick={() => onEdit(prescricao)}
            title="Editar"
          >
            <Pencil size={13} />
          </button>
          <button
            type="button"
            className="cad2-card-v2__action cad2-card-v2__action--danger"
            onClick={() => onDelete(prescricao)}
            title="Excluir"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
