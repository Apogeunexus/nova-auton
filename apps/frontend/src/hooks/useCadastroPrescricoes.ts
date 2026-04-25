'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { gatewayClient } from '@/lib/gatewayClient';
import type { Prescricao, PrescricaoTipo } from '@/components/cadastro2/types';
import { MOCK_PRESCRICOES } from '@/components/cadastro2/mockData';

const USE_MOCK = true;

export type PrescricaoFilterTipo = 'todos' | 'suplementos' | 'fitoterapicos';

export interface CatalogoItem {
  id: string;
  nome: string;
  tipo?: string;
  objetivo?: string;
  descricao?: string;
}

export interface UseCadastroPrescricoesReturn {
  items: Prescricao[];
  loading: boolean;
  search: string;
  favoritosOnly: boolean;
  subFilter: PrescricaoFilterTipo;
  setSearch: (v: string) => void;
  setFavoritosOnly: (v: boolean) => void;
  setSubFilter: (v: PrescricaoFilterTipo) => void;
  refresh: () => Promise<void>;
  create: (tipo: PrescricaoTipo, payload: any) => Promise<{ success: boolean; error?: string }>;
  update: (tipo: PrescricaoTipo, id: string, payload: any) => Promise<{ success: boolean; error?: string }>;
  remove: (tipo: PrescricaoTipo, id: string) => Promise<{ success: boolean; error?: string }>;
  toggleFavorito: (tipo: PrescricaoTipo, id: string) => Promise<void>;
  searchCatalogo: (tipo: PrescricaoTipo, term: string) => Promise<CatalogoItem[]>;
}

export function useCadastroPrescricoes(): UseCadastroPrescricoesReturn {
  const [items, setItems] = useState<Prescricao[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearchRaw] = useState('');
  const [favoritosOnly, setFavoritosOnly] = useState(false);
  const [subFilter, setSubFilter] = useState<PrescricaoFilterTipo>('todos');

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchData = useCallback(async (q: string, fav: boolean, tipo: PrescricaoFilterTipo) => {
    setLoading(true);
    if (USE_MOCK) {
      const term = q.trim().toLowerCase();
      let result = MOCK_PRESCRICOES;
      if (tipo !== 'todos') result = result.filter((p) => p._tipo === tipo);
      if (fav) result = result.filter((p) => p.favorito);
      if (term) {
        result = result.filter((p) => {
          const name = p.catalogo_suplementos?.nome || p.catalogo_fitoterapicos?.nome || '';
          return name.toLowerCase().includes(term);
        });
      }
      setItems(result);
      setLoading(false);
      return;
    }
    try {
      const params = new URLSearchParams({
        ...(q ? { search: q } : {}),
        ...(fav ? { favorito: 'true' } : {}),
      });

      const combined: Prescricao[] = [];

      if (tipo === 'todos' || tipo === 'suplementos') {
        const sdata = await gatewayClient.get<{ prescricoes?: any[] }>(`/cadastro-prescricoes/suplementos?${params.toString()}`);
        const sList = ((sdata as any)?.prescricoes || []).map((p: any) => ({ ...p, _tipo: 'suplementos' as const }));
        combined.push(...sList);
      }

      if (tipo === 'todos' || tipo === 'fitoterapicos') {
        const fdata = await gatewayClient.get<{ prescricoes?: any[] }>(`/cadastro-prescricoes/fitoterapicos?${params.toString()}`);
        const fList = ((fdata as any)?.prescricoes || []).map((p: any) => ({ ...p, _tipo: 'fitoterapicos' as const }));
        combined.push(...fList);
      }

      setItems(combined);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchData(search, favoritosOnly, subFilter), 500);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [search, favoritosOnly, subFilter, fetchData]);

  const setSearch = useCallback((v: string) => setSearchRaw(v), []);
  const refresh = useCallback(() => fetchData(search, favoritosOnly, subFilter), [search, favoritosOnly, subFilter, fetchData]);

  const create = useCallback(async (tipo: PrescricaoTipo, payload: any) => {
    try {
      const resp = await gatewayClient.post(`/cadastro-prescricoes/${tipo}`, payload);
      if ((resp as any)?.success === false) return { success: false, error: (resp as any).error };
      await fetchData(search, favoritosOnly, subFilter);
      return { success: true };
    } catch (err: any) { return { success: false, error: err?.message }; }
  }, [search, favoritosOnly, subFilter, fetchData]);

  const update = useCallback(async (tipo: PrescricaoTipo, id: string, payload: any) => {
    try {
      const resp = await gatewayClient.put(`/cadastro-prescricoes/${tipo}/${id}`, payload);
      if ((resp as any)?.success === false) return { success: false, error: (resp as any).error };
      await fetchData(search, favoritosOnly, subFilter);
      return { success: true };
    } catch (err: any) { return { success: false, error: err?.message }; }
  }, [search, favoritosOnly, subFilter, fetchData]);

  const remove = useCallback(async (tipo: PrescricaoTipo, id: string) => {
    try {
      const resp = await gatewayClient.delete(`/cadastro-prescricoes/${tipo}/${id}`);
      if ((resp as any)?.success === false) return { success: false, error: (resp as any).error };
      await fetchData(search, favoritosOnly, subFilter);
      return { success: true };
    } catch (err: any) { return { success: false, error: err?.message }; }
  }, [search, favoritosOnly, subFilter, fetchData]);

  const toggleFavorito = useCallback(async (tipo: PrescricaoTipo, id: string) => {
    setItems((prev) => prev.map((p) => (p.id === id && p._tipo === tipo ? { ...p, favorito: !p.favorito } : p)));
    try { await gatewayClient.patch(`/cadastro-prescricoes/${tipo}/${id}/favorito`, {}); }
    catch { await fetchData(search, favoritosOnly, subFilter); }
  }, [search, favoritosOnly, subFilter, fetchData]);

  const searchCatalogo = useCallback(async (tipo: PrescricaoTipo, term: string): Promise<CatalogoItem[]> => {
    if (!term || term.trim().length < 2) return [];
    try {
      const params = new URLSearchParams({ search: term.trim(), limit: '10' });
      const data = await gatewayClient.get<{ items?: CatalogoItem[] }>(`/cadastro/${tipo}?${params.toString()}`);
      return (data as any)?.items || [];
    } catch { return []; }
  }, []);

  return {
    items, loading, search, favoritosOnly, subFilter,
    setSearch, setFavoritosOnly, setSubFilter,
    refresh, create, update, remove, toggleFavorito, searchCatalogo,
  };
}
