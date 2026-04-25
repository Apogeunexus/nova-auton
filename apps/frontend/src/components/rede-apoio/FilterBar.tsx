'use client';

import { Search, SlidersHorizontal } from 'lucide-react';
import { ESPECIALIDADES } from '@/lib/specialties';

interface FilterBarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedEspecialidade: string;
  onEspecialidadeChange: (value: string) => void;
  sortBy: 'nome' | 'preco_asc' | 'preco_desc';
  onSortChange: (value: 'nome' | 'preco_asc' | 'preco_desc') => void;
}

export function FilterBar({
  searchTerm,
  onSearchChange,
  selectedEspecialidade,
  onEspecialidadeChange,
  sortBy,
  onSortChange,
}: FilterBarProps) {
  return (
    <div className="rede-apoio-filter-bar">
      <div className="rede-apoio-filter-search">
        <Search size={18} className="rede-apoio-filter-search-icon" />
        <input
          type="text"
          placeholder="Buscar por nome do profissional..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="rede-apoio-filter-input"
        />
      </div>

      <div className="rede-apoio-filter-selects">
        <div className="rede-apoio-filter-select-wrapper">
          <SlidersHorizontal size={16} className="rede-apoio-filter-select-icon" />
          <select
            value={selectedEspecialidade}
            onChange={(e) => onEspecialidadeChange(e.target.value)}
            className="rede-apoio-filter-select"
          >
            <option value="">Todas especialidades</option>
            {ESPECIALIDADES.map((esp) => (
              <option key={esp} value={esp}>
                {esp}
              </option>
            ))}
          </select>
        </div>

        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value as 'nome' | 'preco_asc' | 'preco_desc')}
          className="rede-apoio-filter-select"
        >
          <option value="nome">Ordenar por nome</option>
          <option value="preco_asc">Menor preço</option>
          <option value="preco_desc">Maior preço</option>
        </select>
      </div>
    </div>
  );
}
