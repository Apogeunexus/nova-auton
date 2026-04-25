'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Calendar, Dumbbell, Flame, Pencil, Star, Trash2 } from 'lucide-react';
import { fadeUp } from '@/components/home2/motion';
import { formatShortDate, type Treino } from '../types';

interface TreinoCardProps {
  treino: Treino;
  index: number;
  onEdit: (t: Treino) => void;
  onDelete: (t: Treino) => void;
  onToggleFav: (t: Treino) => void;
}

export function TreinoCard({ treino, index, onEdit, onDelete, onToggleFav }: TreinoCardProps) {
  const exerciciosCount = treino.exercicios?.length ?? 0;
  const seriesTotais = (treino.exercicios ?? []).reduce(
    (sum, ex) => sum + (typeof ex.series === 'number' ? ex.series : 0),
    0,
  );
  const tagsCount = treino.tags?.length ?? 0;

  return (
    <motion.article
      className="cad2-card-v2 cad2-card-v2--treino"
      custom={index}
      variants={fadeUp}
      initial="hidden"
      animate="show"
    >
      <Link
        href={`/cadastro-2/treinos/detalhe?id=${treino.id}`}
        className="cad2-card-v2__link"
        aria-label={`Abrir ${treino.nome}`}
      >
        <div className="cad2-card-v2__head">
          <span className="cad2-card-v2__icon" aria-hidden>
            <Dumbbell size={20} strokeWidth={2.25} />
          </span>
          <div className="cad2-card-v2__title-group">
            <span className="cad2-card-v2__category">
              <span className="cad2-card-v2__category-dot" />
              {treino.categoria || 'Treino'}
            </span>
            <span className="cad2-card-v2__title">{treino.nome}</span>
          </div>
          <button
            type="button"
            className={`cad2-card-v2__fav-btn${treino.favorito ? ' is-active' : ''}`}
            onClick={(e) => { e.preventDefault(); onToggleFav(treino); }}
            aria-pressed={treino.favorito}
            title={treino.favorito ? 'Desfavoritar' : 'Favoritar'}
          >
            <Star size={15} />
          </button>
        </div>

        <div className="cad2-card-v2__stats">
          <div className="cad2-card-v2__stat">
            <span className="cad2-card-v2__stat-value cad2-card-v2__stat-value--hero">
              <Dumbbell size={13} style={{ marginRight: 4, verticalAlign: -2 }} />
              {exerciciosCount}
            </span>
            <span className="cad2-card-v2__stat-label">
              {exerciciosCount === 1 ? 'Exercício' : 'Exercícios'}
            </span>
          </div>
          <div className="cad2-card-v2__stat">
            <span className="cad2-card-v2__stat-value">
              <Flame size={12} style={{ marginRight: 3, verticalAlign: -1 }} />
              {seriesTotais}
            </span>
            <span className="cad2-card-v2__stat-label">Séries</span>
          </div>
          <div className="cad2-card-v2__stat">
            <span className="cad2-card-v2__stat-value">{tagsCount}</span>
            <span className="cad2-card-v2__stat-label">
              {tagsCount === 1 ? 'Tag' : 'Tags'}
            </span>
          </div>
        </div>

        <div className="cad2-card-v2__body">
          {treino.descricao ? (
            <p className="cad2-card-v2__desc">{treino.descricao}</p>
          ) : (
            <p className="cad2-card-v2__desc" style={{ color: 'var(--h2-text-muted)', fontStyle: 'italic' }}>
              Sem descrição
            </p>
          )}
          {treino.tags && treino.tags.length > 0 ? (
            <div className="cad2-card-v2__tags">
              {treino.tags.slice(0, 3).map((tag, i) => (
                <span key={i} className="cad2-card-v2__tag">{tag}</span>
              ))}
              {treino.tags.length > 3 ? (
                <span className="cad2-card-v2__tag cad2-card-v2__tag--muted">
                  +{treino.tags.length - 3}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      </Link>

      <div className="cad2-card-v2__foot">
        <span className="cad2-card-v2__meta">
          <Calendar size={12} aria-hidden />
          {formatShortDate(treino.created_at) || '—'}
          {treino.favorito ? (
            <span className="cad2-card-v2__fav-chip" style={{ marginLeft: 8 }}>
              <Star size={10} /> Favorito
            </span>
          ) : null}
        </span>
        <div className="cad2-card-v2__actions">
          <button
            type="button"
            className="cad2-card-v2__action"
            onClick={(e) => { e.preventDefault(); onEdit(treino); }}
            title="Editar"
          >
            <Pencil size={13} />
          </button>
          <button
            type="button"
            className="cad2-card-v2__action cad2-card-v2__action--danger"
            onClick={(e) => { e.preventDefault(); onDelete(treino); }}
            title="Excluir"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
