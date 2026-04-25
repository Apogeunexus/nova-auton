'use client';

import { motion } from 'framer-motion';
import { Plus, Search, Star, X } from 'lucide-react';
import type { ReactNode } from 'react';

interface CadastroToolbarProps {
  searchPlaceholder?: string;
  searchValue: string;
  onSearchChange: (v: string) => void;
  showFavoritos?: boolean;
  favoritosActive?: boolean;
  onFavoritosToggle?: () => void;
  /** Slot de filtros extras (ex: sub-tabs de prescrições) */
  extraFilters?: ReactNode;
  /** CTA principal à direita */
  primaryCTA?: {
    label: string;
    onClick: () => void;
    disabled?: boolean;
  };
}

export function CadastroToolbar({
  searchPlaceholder = 'Buscar...',
  searchValue,
  onSearchChange,
  showFavoritos = false,
  favoritosActive = false,
  onFavoritosToggle,
  extraFilters,
  primaryCTA,
}: CadastroToolbarProps) {
  return (
    <div className="cad2-toolbar" role="search">
      {/* Search */}
      <div className="cad2-search">
        <Search size={15} className="cad2-search__icon" aria-hidden />
        <input
          type="text"
          className="cad2-search__input"
          placeholder={searchPlaceholder}
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Buscar"
        />
        {searchValue && (
          <button
            type="button"
            className="cad2-search__clear"
            onClick={() => onSearchChange('')}
            aria-label="Limpar busca"
          >
            <X size={13} />
          </button>
        )}
      </div>

      {/* Favoritos */}
      {showFavoritos && onFavoritosToggle && (
        <motion.button
          type="button"
          className={`cad2-favoritos-toggle${favoritosActive ? ' is-active' : ''}`}
          onClick={onFavoritosToggle}
          whileTap={{ scale: 0.95 }}
          aria-pressed={favoritosActive}
        >
          <Star size={14} />
          Favoritos
        </motion.button>
      )}

      {/* Extras (sub-tabs, etc.) */}
      {extraFilters}

      {/* CTA primary */}
      {primaryCTA && (
        <button
          type="button"
          className="cad2-primary-cta"
          onClick={primaryCTA.onClick}
          disabled={primaryCTA.disabled}
        >
          <Plus size={15} />
          {primaryCTA.label}
        </button>
      )}
    </div>
  );
}
