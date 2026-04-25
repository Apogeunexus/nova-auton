'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { SolutionType } from '../types';

const SOLUTION_ORDER: SolutionType[] = ['MENTALIDADE', 'ALIMENTACAO', 'SUPLEMENTACAO', 'ATIVIDADE_FISICA'];
const SOLUTION_NAMES: Record<string, string> = {
  MENTALIDADE: 'Livro da Vida',
  ALIMENTACAO: 'Alimentação',
  SUPLEMENTACAO: 'Suplementação',
  ATIVIDADE_FISICA: 'Atividade Física',
};

interface Props {
  current: SolutionType;
  onNavigate: (solution: SolutionType) => void;
  onBackToSelector: () => void;
}

export default function SolutionNavigation({ current, onNavigate, onBackToSelector }: Props) {
  const idx = SOLUTION_ORDER.indexOf(current);
  const prev = idx > 0 ? SOLUTION_ORDER[idx - 1] : null;
  const next = idx < SOLUTION_ORDER.length - 1 ? SOLUTION_ORDER[idx + 1] : null;

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
      <div style={{ display: 'flex', gap: '.5rem' }}>
        <button className="c2-btn c2-btn-secondary c2-btn-sm" onClick={onBackToSelector}>
          <ArrowLeft size={14} /> Todas as Soluções
        </button>
        {prev && (
          <button className="c2-btn c2-btn-secondary c2-btn-sm" onClick={() => onNavigate(prev)}>
            <ArrowLeft size={14} /> {SOLUTION_NAMES[prev]}
          </button>
        )}
      </div>
      {next && (
        <button className="c2-btn c2-btn-primary c2-btn-sm" onClick={() => onNavigate(next)}>
          {SOLUTION_NAMES[next]} <ArrowRight size={14} />
        </button>
      )}
    </div>
  );
}
