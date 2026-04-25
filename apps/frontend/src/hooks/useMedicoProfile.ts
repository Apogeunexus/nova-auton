'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';

const USE_MOCK = true;

export interface MedicoProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  specialty?: string;
  crm?: string;
  cpf?: string;
  birth_date?: string;
  profile_pic?: string | null;
  logo_url?: string | null;
  subscription_type?: 'FREE' | 'PRO' | 'ENTERPRISE';
  created_at?: string;
  updated_at?: string;
}

function buildMockProfile(email?: string): MedicoProfile {
  return {
    id: 'mock-medico-id',
    name: 'Dra. Ana Carolina Souza',
    email: email || 'ana.souza@exemplo.com',
    phone: '(11) 98765-4321',
    specialty: 'Endocrinologia',
    crm: '123456-SP',
    cpf: '123.456.789-09',
    birth_date: '1988-06-14',
    profile_pic: null,
    logo_url: null,
    subscription_type: 'PRO',
    created_at: '2024-02-10T00:00:00Z',
    updated_at: new Date().toISOString(),
  };
}

export interface UseMedicoProfileResult {
  profile: MedicoProfile | null;
  loading: boolean;
  error: string | null;
  updateProfile: (patch: Partial<MedicoProfile>) => Promise<{ success: boolean; error?: string }>;
  refresh: () => Promise<void>;
  setLocalProfile: (profile: MedicoProfile) => void;
}

export function useMedicoProfile(): UseMedicoProfileResult {
  const { user } = useAuth() as any;
  const [profile, setProfile] = useState<MedicoProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    if (USE_MOCK) {
      setProfile(buildMockProfile(user?.email));
      setLoading(false);
      return;
    }
    if (!user?.id) {
      setProfile(null);
      setLoading(false);
      return;
    }
    try {
      const { data, error: dbError } = await supabase
        .from('medicos')
        .select('*')
        .eq('user_auth', user.id)
        .maybeSingle();
      if (dbError) throw dbError;
      setProfile((data as MedicoProfile) || null);
    } catch (e: any) {
      setError(e?.message || 'Não foi possível carregar o perfil.');
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, [user?.id, user?.email]);

  useEffect(() => {
    load();
  }, [load]);

  const updateProfile = useCallback(
    async (patch: Partial<MedicoProfile>) => {
      if (USE_MOCK) {
        setProfile((prev) => (prev ? { ...prev, ...patch, updated_at: new Date().toISOString() } : prev));
        await new Promise((r) => setTimeout(r, 300));
        return { success: true };
      }
      if (!user?.id) return { success: false, error: 'Usuário não autenticado.' };
      try {
        const { error: dbError } = await supabase
          .from('medicos')
          .update(patch)
          .eq('user_auth', user.id);
        if (dbError) throw dbError;
        setProfile((prev) => (prev ? { ...prev, ...patch } : prev));
        return { success: true };
      } catch (e: any) {
        return { success: false, error: e?.message || 'Falha ao salvar.' };
      }
    },
    [user?.id]
  );

  const setLocalProfile = useCallback((next: MedicoProfile) => {
    setProfile(next);
  }, []);

  return { profile, loading, error, updateProfile, refresh: load, setLocalProfile };
}
