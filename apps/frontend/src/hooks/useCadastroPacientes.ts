'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { gatewayClient } from '@/lib/gatewayClient';
import type { Paciente, PacientesResponse, Paginacao } from '@/components/cadastro2/types';
import { MOCK_PACIENTES, MOCK_TOTALS } from '@/components/cadastro2/mockData';

const USE_MOCK = true;

export interface UseCadastroPacientesReturn {
  items: Paciente[];
  loading: boolean;
  search: string;
  page: number;
  pagination: Paginacao;
  setSearch: (v: string) => void;
  setPage: (p: number) => void;
  refresh: () => Promise<void>;
  create: (payload: any) => Promise<{ success: boolean; error?: string }>;
}

export function useCadastroPacientes(): UseCadastroPacientesReturn {
  const [items, setItems] = useState<Paciente[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearchRaw] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<Paginacao>({ page: 1, limit: 20, total: 0, totalPages: 0 });

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchData = useCallback(async (q: string, p: number) => {
    setLoading(true);
    if (USE_MOCK) {
      const term = q.trim().toLowerCase();
      const result = term
        ? MOCK_PACIENTES.filter((p) => p.name.toLowerCase().includes(term) || (p.email ?? '').toLowerCase().includes(term))
        : MOCK_PACIENTES;
      setItems(result);
      setPagination({ page: p, limit: 20, total: MOCK_TOTALS.pacientes, totalPages: 1 });
      setLoading(false);
      return;
    }
    try {
      const params = new URLSearchParams({
        page: String(p),
        limit: '20',
        ...(q ? { search: q } : {}),
      });
      const data = await gatewayClient.get<PacientesResponse>(`/patients?${params.toString()}`);
      if ((data as any)?.success !== false) {
        setItems((data as any).patients || []);
        setPagination((data as any).pagination || { page: p, limit: 20, total: 0, totalPages: 0 });
      }
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchData(search, page);
    }, 500);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [search, page, fetchData]);

  const setSearch = useCallback((v: string) => {
    setPage(1);
    setSearchRaw(v);
  }, []);

  const refresh = useCallback(async () => {
    await fetchData(search, page);
  }, [search, page, fetchData]);

  const create = useCallback(async (payload: any) => {
    try {
      const resp = await gatewayClient.post('/patients', payload);
      if ((resp as any)?.success === false) {
        return { success: false, error: (resp as any).error || 'Erro ao cadastrar paciente' };
      }
      await fetchData(search, page);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Erro ao cadastrar paciente' };
    }
  }, [search, page, fetchData]);

  return { items, loading, search, page, pagination, setSearch, setPage, refresh, create };
}
