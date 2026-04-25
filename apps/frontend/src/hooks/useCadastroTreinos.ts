'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { gatewayClient } from '@/lib/gatewayClient';
import type { Exercicio, Paginacao, Treino, TreinosResponse } from '@/components/cadastro2/types';
import { MOCK_TREINOS, MOCK_TOTALS } from '@/components/cadastro2/mockData';

const USE_MOCK = true;

export interface UseCadastroTreinosReturn {
  items: Treino[];
  loading: boolean;
  search: string;
  favoritosOnly: boolean;
  page: number;
  pagination: Paginacao;
  setSearch: (v: string) => void;
  setFavoritosOnly: (v: boolean) => void;
  setPage: (p: number) => void;
  refresh: () => Promise<void>;
  create: (payload: any) => Promise<{ success: boolean; error?: string; treino?: Treino }>;
  update: (id: string, payload: any) => Promise<{ success: boolean; error?: string }>;
  remove: (id: string) => Promise<{ success: boolean; error?: string }>;
  toggleFavorito: (id: string) => Promise<void>;
  getById: (id: string) => Promise<Treino | null>;
  addExercicioExistente: (treinoId: string, exercicioId: string) => Promise<{ success: boolean; error?: string }>;
  createAndAddExercicio: (treinoId: string, payload: Partial<Exercicio>) => Promise<{ success: boolean; error?: string }>;
  updateExercicioItem: (treinoId: string, itemId: string, data: { series?: number; repeticoes?: string; descanso?: string; observacao?: string }) => Promise<{ success: boolean; error?: string }>;
  removeExercicioItem: (treinoId: string, itemId: string) => Promise<{ success: boolean; error?: string }>;
  searchExercicios: (term: string) => Promise<Exercicio[]>;
}

export function useCadastroTreinos(): UseCadastroTreinosReturn {
  const [items, setItems] = useState<Treino[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearchRaw] = useState('');
  const [favoritosOnly, setFavoritosOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<Paginacao>({ page: 1, limit: 50, total: 0, totalPages: 0 });

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchData = useCallback(async (q: string, fav: boolean, p: number) => {
    setLoading(true);
    if (USE_MOCK) {
      const term = q.trim().toLowerCase();
      let result = MOCK_TREINOS;
      if (term) result = result.filter((t) => t.nome.toLowerCase().includes(term));
      if (fav) result = result.filter((t) => t.favorito);
      setItems(result);
      setPagination({ page: p, limit: 50, total: MOCK_TOTALS.treinos, totalPages: 1 });
      setLoading(false);
      return;
    }
    try {
      const params = new URLSearchParams({
        page: String(p),
        limit: '50',
        ...(q ? { search: q } : {}),
        ...(fav ? { favoritos: 'true' } : {}),
      });
      const data = await gatewayClient.get<TreinosResponse>(`/cadastro-treinos?${params.toString()}`);
      if ((data as any)?.success !== false) {
        setItems((data as any).treinos || []);
        setPagination((data as any).pagination || { page: p, limit: 50, total: 0, totalPages: 0 });
      }
    } catch { setItems([]); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchData(search, favoritosOnly, page), 500);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [search, favoritosOnly, page, fetchData]);

  const setSearch = useCallback((v: string) => { setPage(1); setSearchRaw(v); }, []);
  const refresh = useCallback(() => fetchData(search, favoritosOnly, page), [search, favoritosOnly, page, fetchData]);

  const create = useCallback(async (payload: any) => {
    try {
      const resp = await gatewayClient.post<{ treino: Treino }>(`/cadastro-treinos`, payload);
      if ((resp as any)?.success === false) return { success: false, error: (resp as any).error };
      await fetchData(search, favoritosOnly, page);
      return { success: true, treino: (resp as any).treino };
    } catch (err: any) { return { success: false, error: err?.message }; }
  }, [search, favoritosOnly, page, fetchData]);

  const update = useCallback(async (id: string, payload: any) => {
    try {
      const resp = await gatewayClient.put(`/cadastro-treinos/${id}`, payload);
      if ((resp as any)?.success === false) return { success: false, error: (resp as any).error };
      await fetchData(search, favoritosOnly, page);
      return { success: true };
    } catch (err: any) { return { success: false, error: err?.message }; }
  }, [search, favoritosOnly, page, fetchData]);

  const remove = useCallback(async (id: string) => {
    try {
      const resp = await gatewayClient.delete(`/cadastro-treinos/${id}`);
      if ((resp as any)?.success === false) return { success: false, error: (resp as any).error };
      await fetchData(search, favoritosOnly, page);
      return { success: true };
    } catch (err: any) { return { success: false, error: err?.message }; }
  }, [search, favoritosOnly, page, fetchData]);

  const toggleFavorito = useCallback(async (id: string) => {
    setItems((prev) => prev.map((t) => t.id === id ? { ...t, favorito: !t.favorito } : t));
    try { await gatewayClient.patch(`/cadastro-treinos/${id}/favorito`, {}); }
    catch { await fetchData(search, favoritosOnly, page); }
  }, [search, favoritosOnly, page, fetchData]);

  const getById = useCallback(async (id: string): Promise<Treino | null> => {
    try {
      const data = await gatewayClient.get<{ treino: Treino }>(`/cadastro-treinos/${id}`);
      return (data as any)?.treino ?? null;
    } catch { return null; }
  }, []);

  const addExercicioExistente = useCallback(async (treinoId: string, exercicioId: string) => {
    try {
      const resp = await gatewayClient.post(`/cadastro-treinos/${treinoId}/exercicios`, { exercicio_id: exercicioId });
      if ((resp as any)?.success === false) return { success: false, error: (resp as any).error };
      return { success: true };
    } catch (err: any) { return { success: false, error: err?.message }; }
  }, []);

  const createAndAddExercicio = useCallback(async (treinoId: string, payload: Partial<Exercicio>) => {
    try {
      const createResp = await gatewayClient.post<{ exercicio: Exercicio }>(`/cadastro-exercicios`, payload);
      if ((createResp as any)?.success === false) return { success: false, error: (createResp as any).error };
      const exercicio = (createResp as any).exercicio;
      const addResp = await gatewayClient.post(`/cadastro-treinos/${treinoId}/exercicios`, { exercicio_id: exercicio.id });
      if ((addResp as any)?.success === false) return { success: false, error: (addResp as any).error };
      return { success: true };
    } catch (err: any) { return { success: false, error: err?.message }; }
  }, []);

  const updateExercicioItem = useCallback(async (treinoId: string, itemId: string, data: any) => {
    try {
      const resp = await gatewayClient.put(`/cadastro-treinos/${treinoId}/exercicios/${itemId}`, data);
      if ((resp as any)?.success === false) return { success: false, error: (resp as any).error };
      return { success: true };
    } catch (err: any) { return { success: false, error: err?.message }; }
  }, []);

  const removeExercicioItem = useCallback(async (treinoId: string, itemId: string) => {
    try {
      const resp = await gatewayClient.delete(`/cadastro-treinos/${treinoId}/exercicios/${itemId}`);
      if ((resp as any)?.success === false) return { success: false, error: (resp as any).error };
      return { success: true };
    } catch (err: any) { return { success: false, error: err?.message }; }
  }, []);

  const searchExercicios = useCallback(async (term: string): Promise<Exercicio[]> => {
    if (!term || term.trim().length < 2) return [];
    try {
      const params = new URLSearchParams({ search: term.trim(), limit: '15' });
      const data = await gatewayClient.get<{ exercicios?: Exercicio[] }>(`/cadastro-exercicios?${params.toString()}`);
      return (data as any)?.exercicios || [];
    } catch { return []; }
  }, []);

  return {
    items, loading, search, favoritosOnly, page, pagination,
    setSearch, setFavoritosOnly, setPage, refresh,
    create, update, remove, toggleFavorito,
    getById, addExercicioExistente, createAndAddExercicio,
    updateExercicioItem, removeExercicioItem,
    searchExercicios,
  };
}
