'use client';

import { motion } from 'framer-motion';
import { Apple, Flame, Pencil, Star, Trash2 } from 'lucide-react';
import { fadeUp } from '@/components/home2/motion';
import type { Alimento } from '../types';

interface AlimentoCardProps {
  alimento: Alimento;
  index: number;
  onEdit: (a: Alimento) => void;
  onDelete: (a: Alimento) => void;
  onToggleFav: (a: Alimento) => void;
}

export function AlimentoCard({ alimento, index, onEdit, onDelete, onToggleFav }: AlimentoCardProps) {
  const hasMacros =
    typeof alimento.proteinas === 'number' ||
    typeof alimento.carboidratos === 'number' ||
    typeof alimento.gorduras === 'number';

  return (
    <motion.article
      className="cad2-card-v2 cad2-card-v2--alimento"
      custom={index}
      variants={fadeUp}
      initial="hidden"
      animate="show"
    >
      <div className="cad2-card-v2__head">
        <span className="cad2-card-v2__icon" aria-hidden>
          <Apple size={20} strokeWidth={2.25} />
        </span>
        <div className="cad2-card-v2__title-group">
          <span className="cad2-card-v2__category">
            <span className="cad2-card-v2__category-dot" />
            {alimento.categoria || 'Alimento'}
          </span>
          <span className="cad2-card-v2__title">{alimento.nome}</span>
          {alimento.porcao ? (
            <span className="cad2-card-v2__tag" style={{ marginTop: 2 }}>
              Porção {alimento.porcao}g
            </span>
          ) : null}
        </div>
        <button
          type="button"
          className={`cad2-card-v2__fav-btn${alimento.favorito ? ' is-active' : ''}`}
          onClick={() => onToggleFav(alimento)}
          aria-pressed={alimento.favorito}
          title={alimento.favorito ? 'Desfavoritar' : 'Favoritar'}
        >
          <Star size={15} />
        </button>
      </div>

      <div className="cad2-card-v2__stats">
        <div className="cad2-card-v2__stat">
          <span className="cad2-card-v2__stat-value cad2-card-v2__stat-value--hero">
            <Flame size={13} style={{ marginRight: 3, verticalAlign: -2 }} />
            {typeof alimento.calorias === 'number' ? alimento.calorias : '—'}
          </span>
          <span className="cad2-card-v2__stat-label">kcal</span>
        </div>
        {hasMacros ? (
          <>
            <div className="cad2-card-v2__stat">
              <span className="cad2-card-v2__stat-value">
                {typeof alimento.proteinas === 'number' ? `${alimento.proteinas}g` : '—'}
              </span>
              <span className="cad2-card-v2__stat-label">Proteína</span>
            </div>
            <div className="cad2-card-v2__stat">
              <span className="cad2-card-v2__stat-value">
                {typeof alimento.carboidratos === 'number' ? `${alimento.carboidratos}g` : '—'}
              </span>
              <span className="cad2-card-v2__stat-label">Carbo</span>
            </div>
            <div className="cad2-card-v2__stat">
              <span className="cad2-card-v2__stat-value">
                {typeof alimento.gorduras === 'number' ? `${alimento.gorduras}g` : '—'}
              </span>
              <span className="cad2-card-v2__stat-label">Gordura</span>
            </div>
          </>
        ) : null}
      </div>

      {alimento.descricao ? (
        <div className="cad2-card-v2__body">
          <p className="cad2-card-v2__desc">{alimento.descricao}</p>
        </div>
      ) : (
        <div className="cad2-card-v2__body" />
      )}

      <div className="cad2-card-v2__foot">
        <span className="cad2-card-v2__meta">
          {alimento.favorito ? (
            <span className="cad2-card-v2__fav-chip">
              <Star size={10} /> Favorito
            </span>
          ) : (
            'Catálogo da clínica'
          )}
        </span>
        <div className="cad2-card-v2__actions">
          <button
            type="button"
            className="cad2-card-v2__action"
            onClick={() => onEdit(alimento)}
            title="Editar"
          >
            <Pencil size={13} />
          </button>
          <button
            type="button"
            className="cad2-card-v2__action cad2-card-v2__action--danger"
            onClick={() => onDelete(alimento)}
            title="Excluir"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
