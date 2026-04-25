'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { gatewayClient } from '@/lib/gatewayClient';
import type { Alimento, AlimentoNutricional } from '@/components/cadastro2/types';
import { MOCK_ALIMENTOS } from '@/components/cadastro2/mockData';

const USE_MOCK = true;

export interface UseCadastroAlimentosReturn {
  items: Alimento[];
  loading: boolean;
  search: string;
  favoritosOnly: boolean;
  setSearch: (v: string) => void;
  setFavoritosOnly: (v: boolean) => void;
  refresh: () => Promise<void>;
  create: (payload: Partial<Alimento>) => Promise<{ success: boolean; error?: string; alimento?: Alimento }>;
  update: (id: string, payload: Partial<Alimento>) => Promise<{ success: boolean; error?: string }>;
  remove: (id: string) => Promise<{ success: boolean; error?: string }>;
  toggleFavorito: (id: string) => Promise<{ success: boolean }>;
  /** Busca TACO (usado no form de criação) */
  searchTaco: (term: string) => Promise<AlimentoNutricional[]>;
}

export function useCadastroAlimentos(): UseCadastroAlimentosReturn {
  const [items, setItems] = useState<Alimento[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearchRaw] = useState('');
  const [favoritosOnly, setFavoritosOnly] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchData = useCallback(async (q: string, fav: boolean) => {
    setLoading(true);
    if (USE_MOCK) {
      const term = q.trim().toLowerCase();
      let result = MOCK_ALIMENTOS;
      if (term) result = result.filter((a) => a.nome.toLowerCase().includes(term));
      if (fav) result = result.filter((a) => a.favorito);
      setItems(result);
      setLoading(false);
      return;
    }
    try {
      const params = new URLSearchParams({
        limit: '100',
        ...(q ? { search: q } : {}),
        ...(fav ? { favoritos: 'true' } : {}),
      });
      const data = await gatewayClient.get<{ alimentos?: Alimento[] }>(`/cadastro/alimentos?${params.toString()}`);
      if ((data as any)?.success !== false) {
        setItems((data as any).alimentos || []);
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
      fetchData(search, favoritosOnly);
    }, 500);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [search, favoritosOnly, fetchData]);

  const setSearch = useCallback((v: string) => setSearchRaw(v), []);
  const refresh = useCallback(() => fetchData(search, favoritosOnly), [search, favoritosOnly, fetchData]);

  const create = useCallback(async (payload: Partial<Alimento>) => {
    try {
      const resp = await gatewayClient.post<{ alimento: Alimento }>(`/cadastro/alimentos`, payload);
      if ((resp as any)?.success === false) {
        return { success: false, error: (resp as any).error || 'Erro ao criar alimento' };
      }
      await fetchData(search, favoritosOnly);
      return { success: true, alimento: (resp as any).alimento };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Erro ao criar alimento' };
    }
  }, [search, favoritosOnly, fetchData]);

  const update = useCallback(async (id: string, payload: Partial<Alimento>) => {
    try {
      const resp = await gatewayClient.put(`/cadastro/alimentos/${id}`, payload);
      if ((resp as any)?.success === false) {
        return { success: false, error: (resp as any).error || 'Erro ao atualizar alimento' };
      }
      await fetchData(search, favoritosOnly);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Erro ao atualizar alimento' };
    }
  }, [search, favoritosOnly, fetchData]);

  const remove = useCallback(async (id: string) => {
    try {
      const resp = await gatewayClient.delete(`/cadastro/alimentos/${id}`);
      if ((resp as any)?.success === false) {
        return { success: false, error: (resp as any).error || 'Erro ao excluir alimento' };
      }
      await fetchData(search, favoritosOnly);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Erro ao excluir alimento' };
    }
  }, [search, favoritosOnly, fetchData]);

  const toggleFavorito = useCallback(async (id: string) => {
    // Optimistic
    setItems((prev) => prev.map((a) => (a.id === id ? { ...a, favorito: !a.favorito } : a)));
    try {
      await gatewayClient.patch(`/cadastro/alimentos/${id}/favorito`, {});
      return { success: true };
    } catch {
      await fetchData(search, favoritosOnly);
      return { success: false };
    }
  }, [search, favoritosOnly, fetchData]);

  const searchTaco = useCallback(async (term: string): Promise<AlimentoNutricional[]> => {
    if (!term || term.trim().length < 2) return [];
    try {
      const params = new URLSearchParams({ search: term.trim(), limit: '15' });
      const res = await gatewayClient.get<{ alimentos?: AlimentoNutricional[] }>(
        `/alimentos-nutricionais?${params.toString()}`,
      );
      return (res as any)?.alimentos || [];
    } catch {
      return [];
    }
  }, []);

  return { items, loading, search, favoritosOnly, setSearch, setFavoritosOnly, refresh, create, update, remove, toggleFavorito, searchTaco };
}
