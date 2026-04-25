'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Calendar, ChefHat, Pencil, Star, Trash2, Utensils } from 'lucide-react';
import { fadeUp } from '@/components/home2/motion';
import { formatShortDate, type Refeicao } from '../types';

interface RefeicaoCardProps {
  refeicao: Refeicao;
  index: number;
  onEdit: (r: Refeicao) => void;
  onDelete: (r: Refeicao) => void;
  onToggleFav: (r: Refeicao) => void;
}

export function RefeicaoCard({ refeicao, index, onEdit, onDelete, onToggleFav }: RefeicaoCardProps) {
  const alimentosCount = refeicao.alimentos?.length ?? 0;
  const tagsCount = refeicao.tags?.length ?? 0;

  return (
    <motion.article
      className="cad2-card-v2 cad2-card-v2--refeicao"
      custom={index}
      variants={fadeUp}
      initial="hidden"
      animate="show"
    >
      <Link
        href={`/cadastro-2/refeicoes/detalhe?id=${refeicao.id}`}
        className="cad2-card-v2__link"
        aria-label={`Abrir ${refeicao.nome}`}
      >
        <div className="cad2-card-v2__head">
          <span className="cad2-card-v2__icon" aria-hidden>
            <Utensils size={20} strokeWidth={2.25} />
          </span>
          <div className="cad2-card-v2__title-group">
            <span className="cad2-card-v2__category">
              <span className="cad2-card-v2__category-dot" />
              {refeicao.categoria || 'Refeição'}
            </span>
            <span className="cad2-card-v2__title">{refeicao.nome}</span>
          </div>
          <button
            type="button"
            className={`cad2-card-v2__fav-btn${refeicao.favorito ? ' is-active' : ''}`}
            onClick={(e) => { e.preventDefault(); onToggleFav(refeicao); }}
            aria-pressed={refeicao.favorito}
            title={refeicao.favorito ? 'Desfavoritar' : 'Favoritar'}
          >
            <Star size={15} />
          </button>
        </div>

        <div className="cad2-card-v2__stats">
          <div className="cad2-card-v2__stat">
            <span className="cad2-card-v2__stat-value cad2-card-v2__stat-value--hero">
              <ChefHat size={14} style={{ marginRight: 4, verticalAlign: -2 }} />
              {alimentosCount}
            </span>
            <span className="cad2-card-v2__stat-label">
              {alimentosCount === 1 ? 'Alimento' : 'Alimentos'}
            </span>
          </div>
          <div className="cad2-card-v2__stat">
            <span className="cad2-card-v2__stat-value">{tagsCount}</span>
            <span className="cad2-card-v2__stat-label">
              {tagsCount === 1 ? 'Tag' : 'Tags'}
            </span>
          </div>
        </div>

        <div className="cad2-card-v2__body">
          {refeicao.descricao ? (
            <p className="cad2-card-v2__desc">{refeicao.descricao}</p>
          ) : (
            <p className="cad2-card-v2__desc" style={{ color: 'var(--h2-text-muted)', fontStyle: 'italic' }}>
              Sem descrição
            </p>
          )}
          {refeicao.tags && refeicao.tags.length > 0 ? (
            <div className="cad2-card-v2__tags">
              {refeicao.tags.slice(0, 3).map((tag, i) => (
                <span key={i} className="cad2-card-v2__tag">{tag}</span>
              ))}
              {refeicao.tags.length > 3 ? (
                <span className="cad2-card-v2__tag cad2-card-v2__tag--muted">
                  +{refeicao.tags.length - 3}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      </Link>

      <div className="cad2-card-v2__foot">
        <span className="cad2-card-v2__meta">
          <Calendar size={12} aria-hidden />
          {formatShortDate(refeicao.created_at) || '—'}
          {refeicao.favorito ? (
            <span className="cad2-card-v2__fav-chip" style={{ marginLeft: 8 }}>
              <Star size={10} /> Favorito
            </span>
          ) : null}
        </span>
        <div className="cad2-card-v2__actions">
          <button
            type="button"
            className="cad2-card-v2__action"
            onClick={(e) => { e.preventDefault(); onEdit(refeicao); }}
            title="Editar"
          >
            <Pencil size={13} />
          </button>
          <button
            type="button"
            className="cad2-card-v2__action cad2-card-v2__action--danger"
            onClick={(e) => { e.preventDefault(); onDelete(refeicao); }}
            title="Excluir"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
