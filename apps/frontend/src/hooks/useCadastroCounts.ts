'use client';

import { useState } from 'react';
import type { CadastroTabKey } from '@/components/cadastro2/CadastroShell';

type Counts = Partial<Record<CadastroTabKey, number>>;

// Valores fictícios — sem ligação com banco de dados.
const FAKE_COUNTS: Counts = {
  pacientes: 24,
  alimentos: 156,
  refeicoes: 42,
  treinos: 18,
  prescricoes: 37,
  clinica: 6,
};

export function useCadastroCounts(_opts?: { enabledClinica?: boolean }): {
  counts: Counts;
  setCount: (key: CadastroTabKey, n: number) => void;
} {
  const [counts, setCounts] = useState<Counts>(FAKE_COUNTS);

  const setCount = (key: CadastroTabKey, n: number) => {
    setCounts((prev) => (prev[key] === n ? prev : { ...prev, [key]: n }));
  };

  return { counts, setCount };
}
