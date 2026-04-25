'use client';

import { useMemo } from 'react';
import { MOCK_PACIENTES } from '@/lib/mock-rede-apoio';

export interface PatientOption {
  id: string;
  name: string;
  email?: string;
  phone?: string;
}

/**
 * Fornece a lista de pacientes para seleção no Chat IA.
 * Atualmente usa MOCK local; quando houver backend,
 * basta trocar a implementação mantendo o shape.
 */
export function usePatients(): { patients: PatientOption[]; loading: boolean } {
  const patients = useMemo<PatientOption[]>(
    () =>
      MOCK_PACIENTES.map((p) => ({
        id: p.id,
        name: p.nome,
        email: p.email,
        phone: p.telefone,
      })).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
    [],
  );
  return { patients, loading: false };
}
