'use client';

import { Search } from 'lucide-react';
import { useShell } from './ShellContext';

export function SearchTrigger() {
  const { openPalette } = useShell();
  return (
    <button
      type="button"
      className="h2-search-trigger"
      onClick={openPalette}
      aria-label="Abrir busca global (tecla Ctrl K)"
    >
      <Search size={16} aria-hidden />
      <span className="h2-search-trigger__placeholder">Buscar pacientes, consultas, ações…</span>
      <kbd className="h2-kbd">⌘K</kbd>
    </button>
  );
}
