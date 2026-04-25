'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { gatewayClient } from '@/lib/gatewayClient';
import type { Alimento, AlimentoNutricional, Paginacao, Refeicao, RefeicoesResponse } from '@/components/cadastro2/types';
import { MOCK_REFEICOES, MOCK_TOTALS } from '@/components/cadastro2/mockData';

const USE_MOCK = true;

export interface UseCadastroRefeicoesReturn {
  items: Refeicao[];
  loading: boolean;
  search: string;
  favoritosOnly: boolean;
  page: number;
  pagination: Paginacao;
  setSearch: (v: string) => void;
  setFavoritosOnly: (v: boolean) => void;
  setPage: (p: number) => void;
  refresh: () => Promise<void>;
  create: (payload: any) => Promise<{ success: boolean; error?: string; refeicao?: Refeicao }>;
  update: (id: string, payload: any) => Promise<{ success: boolean; error?: string }>;
  remove: (id: string) => Promise<{ success: boolean; error?: string }>;
  toggleFavorito: (id: string) => Promise<void>;
  // Detalhe
  getById: (id: string) => Promise<Refeicao | null>;
  addAlimentoExistente: (refeicaoId: string, alimentoId: string) => Promise<{ success: boolean; error?: string }>;
  addAlimentoTaco: (refeicaoId: string, taco: AlimentoNutricional) => Promise<{ success: boolean; error?: string }>;
  createAndAddAlimento: (refeicaoId: string, payload: Partial<Alimento>) => Promise<{ success: boolean; error?: string }>;
  updateAlimentoItem: (refeicaoId: string, itemId: string, data: { porcao_customizada?: string; observacao?: string }) => Promise<{ success: boolean; error?: string }>;
  removeAlimentoItem: (refeicaoId: string, itemId: string) => Promise<{ success: boolean; error?: string }>;
  // Sub-search (pai do drawer)
  searchMeusAlimentos: (term: string) => Promise<Alimento[]>;
  searchTaco: (term: string) => Promise<AlimentoNutricional[]>;
}

export function useCadastroRefeicoes(): UseCadastroRefeicoesReturn {
  const [items, setItems] = useState<Refeicao[]>([]);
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
      let result = MOCK_REFEICOES;
      if (term) result = result.filter((r) => r.nome.toLowerCase().includes(term));
      if (fav) result = result.filter((r) => r.favorito);
      setItems(result);
      setPagination({ page: p, limit: 50, total: MOCK_TOTALS.refeicoes, totalPages: 1 });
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
      const data = await gatewayClient.get<RefeicoesResponse>(`/cadastro-refeicoes?${params.toString()}`);
      if ((data as any)?.success !== false) {
        setItems((data as any).refeicoes || []);
        setPagination((data as any).pagination || { page: p, limit: 50, total: 0, totalPages: 0 });
      }
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchData(search, favoritosOnly, page), 500);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [search, favoritosOnly, page, fetchData]);

  const setSearch = useCallback((v: string) => { setPage(1); setSearchRaw(v); }, []);
  const refresh = useCallback(() => fetchData(search, favoritosOnly, page), [search, favoritosOnly, page, fetchData]);

  const create = useCallback(async (payload: any) => {
    try {
      const resp = await gatewayClient.post<{ refeicao: Refeicao }>(`/cadastro-refeicoes`, payload);
      if ((resp as any)?.success === false) return { success: false, error: (resp as any).error || 'Erro ao criar refeição' };
      await fetchData(search, favoritosOnly, page);
      return { success: true, refeicao: (resp as any).refeicao };
    } catch (err: any) { return { success: false, error: err?.message }; }
  }, [search, favoritosOnly, page, fetchData]);

  const update = useCallback(async (id: string, payload: any) => {
    try {
      const resp = await gatewayClient.put(`/cadastro-refeicoes/${id}`, payload);
      if ((resp as any)?.success === false) return { success: false, error: (resp as any).error };
      await fetchData(search, favoritosOnly, page);
      return { success: true };
    } catch (err: any) { return { success: false, error: err?.message }; }
  }, [search, favoritosOnly, page, fetchData]);

  const remove = useCallback(async (id: string) => {
    try {
      const resp = await gatewayClient.delete(`/cadastro-refeicoes/${id}`);
      if ((resp as any)?.success === false) return { success: false, error: (resp as any).error };
      await fetchData(search, favoritosOnly, page);
      return { success: true };
    } catch (err: any) { return { success: false, error: err?.message }; }
  }, [search, favoritosOnly, page, fetchData]);

  const toggleFavorito = useCallback(async (id: string) => {
    setItems((prev) => prev.map((r) => r.id === id ? { ...r, favorito: !r.favorito } : r));
    try { await gatewayClient.patch(`/cadastro-refeicoes/${id}/favorito`, {}); }
    catch { await fetchData(search, favoritosOnly, page); }
  }, [search, favoritosOnly, page, fetchData]);

  const getById = useCallback(async (id: string): Promise<Refeicao | null> => {
    try {
      const data = await gatewayClient.get<{ refeicao: Refeicao }>(`/cadastro-refeicoes/${id}`);
      return (data as any)?.refeicao ?? null;
    } catch { return null; }
  }, []);

  const addAlimentoExistente = useCallback(async (refeicaoId: string, alimentoId: string) => {
    try {
      const resp = await gatewayClient.post(`/cadastro-refeicoes/${refeicaoId}/alimentos`, { alimento_id: alimentoId });
      if ((resp as any)?.success === false) return { success: false, error: (resp as any).error };
      return { success: true };
    } catch (err: any) { return { success: false, error: err?.message }; }
  }, []);

  /** Cria alimento no catálogo a partir do TACO e adiciona à refeição */
  const addAlimentoTaco = useCallback(async (refeicaoId: string, taco: AlimentoNutricional) => {
    try {
      const createResp = await gatewayClient.post<{ alimento: Alimento }>(`/cadastro-alimentos`, {
        nome: taco.nome,
        categoria: taco.categoria,
        porcao: '100',
        calorias: taco.energia_kcal ? parseFloat(taco.energia_kcal) : null,
        proteinas: taco.proteina_g ? parseFloat(taco.proteina_g) : null,
        carboidratos: taco.carboidrato_g ? parseFloat(taco.carboidrato_g) : null,
        gorduras: taco.lipideos_g ? parseFloat(taco.lipideos_g) : null,
        fibras: taco.fibra_alimentar_g ? parseFloat(taco.fibra_alimentar_g) : null,
      });
      if ((createResp as any)?.success === false) return { success: false, error: (createResp as any).error };
      const alimento = (createResp as any).alimento;
      const addResp = await gatewayClient.post(`/cadastro-refeicoes/${refeicaoId}/alimentos`, { alimento_id: alimento.id });
      if ((addResp as any)?.success === false) return { success: false, error: (addResp as any).error };
      return { success: true };
    } catch (err: any) { return { success: false, error: err?.message }; }
  }, []);

  const createAndAddAlimento = useCallback(async (refeicaoId: string, payload: Partial<Alimento>) => {
    try {
      const createResp = await gatewayClient.post<{ alimento: Alimento }>(`/cadastro-alimentos`, payload);
      if ((createResp as any)?.success === false) return { success: false, error: (createResp as any).error };
      const alimento = (createResp as any).alimento;
      const addResp = await gatewayClient.post(`/cadastro-refeicoes/${refeicaoId}/alimentos`, { alimento_id: alimento.id });
      if ((addResp as any)?.success === false) return { success: false, error: (addResp as any).error };
      return { success: true };
    } catch (err: any) { return { success: false, error: err?.message }; }
  }, []);

  const updateAlimentoItem = useCallback(async (refeicaoId: string, itemId: string, data: { porcao_customizada?: string; observacao?: string }) => {
    try {
      const resp = await gatewayClient.put(`/cadastro-refeicoes/${refeicaoId}/alimentos/${itemId}`, data);
      if ((resp as any)?.success === false) return { success: false, error: (resp as any).error };
      return { success: true };
    } catch (err: any) { return { success: false, error: err?.message }; }
  }, []);

  const removeAlimentoItem = useCallback(async (refeicaoId: string, itemId: string) => {
    try {
      const resp = await gatewayClient.delete(`/cadastro-refeicoes/${refeicaoId}/alimentos/${itemId}`);
      if ((resp as any)?.success === false) return { success: false, error: (resp as any).error };
      return { success: true };
    } catch (err: any) { return { success: false, error: err?.message }; }
  }, []);

  const searchMeusAlimentos = useCallback(async (term: string): Promise<Alimento[]> => {
    if (!term || term.trim().length < 2) return [];
    try {
      const params = new URLSearchParams({ search: term.trim(), limit: '15' });
      const data = await gatewayClient.get<{ alimentos?: Alimento[] }>(`/cadastro-alimentos?${params.toString()}`);
      return (data as any)?.alimentos || [];
    } catch { return []; }
  }, []);

  const searchTaco = useCallback(async (term: string): Promise<AlimentoNutricional[]> => {
    if (!term || term.trim().length < 2) return [];
    try {
      const params = new URLSearchParams({ search: term.trim(), limit: '15' });
      const data = await gatewayClient.get<{ alimentos?: AlimentoNutricional[] }>(`/alimentos-nutricionais?${params.toString()}`);
      return (data as any)?.alimentos || [];
    } catch { return []; }
  }, []);

  return {
    items, loading, search, favoritosOnly, page, pagination,
    setSearch, setFavoritosOnly, setPage, refresh,
    create, update, remove, toggleFavorito,
    getById, addAlimentoExistente, addAlimentoTaco, createAndAddAlimento,
    updateAlimentoItem, removeAlimentoItem,
    searchMeusAlimentos, searchTaco,
  };
}
