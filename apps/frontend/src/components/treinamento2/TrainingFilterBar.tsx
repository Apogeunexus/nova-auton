'use client';

import { LayoutGroup, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { CATEGORIES, type CategoryKey } from './lessonsData';

export type SortKey = 'default' | 'recent' | 'unwatched';

interface TrainingFilterBarProps {
  searchTerm: string;
  onSearchChange: (v: string) => void;
  selectedCategory: CategoryKey;
  onCategoryChange: (c: CategoryKey) => void;
  sort: SortKey;
  onSortChange: (s: SortKey) => void;
}

export function TrainingFilterBar({
  searchTerm,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  sort,
  onSortChange,
}: TrainingFilterBarProps) {
  return (
    <div className="tr2-filter-bar" role="search">
      {/* Busca */}
      <div className="tr2-search-wrap">
        <Search size={15} className="tr2-search-icon" aria-hidden />
        <input
          type="text"
          className="tr2-search-input"
          placeholder="Buscar aula por título ou descrição..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Buscar aulas"
        />
        {searchTerm && (
          <button
            type="button"
            className="tr2-search-clear"
            onClick={() => onSearchChange('')}
            aria-label="Limpar busca"
          >
            <X size={13} />
          </button>
        )}
      </div>

      {/* Pills de categoria com motion layout pill */}
      <LayoutGroup id="tr2-cat-filter">
        <div className="tr2-chip-group" role="tablist" aria-label="Filtrar por categoria">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                role="tab"
                aria-selected={active}
                className={`tr2-chip${active ? ' is-active' : ''}`}
                onClick={() => onCategoryChange(cat.key)}
              >
                {active && (
                  <motion.span
                    layoutId="tr2-chip-pill"
                    className="tr2-chip__pill"
                    transition={{ type: 'spring', bounce: 0.25, duration: 0.5 }}
                    aria-hidden
                  />
                )}
                {cat.label}
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      {/* Sort */}
      <div className="tr2-sort">
        <span className="tr2-sort__label" aria-hidden>Ordenar</span>
        <select
          className="tr2-sort__select"
          value={sort}
          onChange={(e) => onSortChange(e.target.value as SortKey)}
          aria-label="Ordenar aulas"
        >
          <option value="default">Padrão</option>
          <option value="unwatched">Não assistidas primeiro</option>
          <option value="recent">Recentes primeiro</option>
        </select>
      </div>
    </div>
  );
}
