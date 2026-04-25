'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import { MOCK_DOCTORS } from '@/components/cadastro2/mockData';

const USE_MOCK = true;

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Doctor {
  id: string;
  name: string;
  email: string;
  medico_deletado: boolean;
  clinica_id: string;
  user_auth: string;
}

export interface OpResult {
  success: boolean;
  error?: string;
  doctorName?: string;
}

export interface UseClinicDoctorsReturn {
  doctors: Doctor[];
  loading: boolean;
  submitting: boolean;
  clinicId: string | null;
  registerDoctor: (name: string, email: string) => Promise<OpResult>;
  updateDoctorName: (id: string, newName: string) => Promise<OpResult>;
  setBlocked: (id: string, blocked: boolean) => Promise<OpResult>;
  refresh: () => Promise<void>;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useClinicDoctors(): UseClinicDoctorsReturn {
  const { session, user } = useAuth() as any;

  const [doctors, setDoctors] = useState<Doctor[]>(USE_MOCK ? (MOCK_DOCTORS as Doctor[]) : []);
  const [loading, setLoading] = useState(!USE_MOCK);
  const [submitting, setSubmitting] = useState(false);
  const [clinicId, setClinicId] = useState<string | null>(USE_MOCK ? 'c1' : null);

  // Busca o clinic_id do admin logado
  useEffect(() => {
    if (USE_MOCK) return;
    if (!user || clinicId) return;
    let cancelled = false;

    (async () => {
      try {
        const { data, error } = await supabase
          .from('medicos')
          .select('id, clinica_id')
          .eq('user_auth', user.id)
          .single();

        if (cancelled) return;
        if (error || !data) {
          setClinicId(null);
          setLoading(false);
          return;
        }
        setClinicId(data.clinica_id);
      } catch {
        if (!cancelled) {
          setClinicId(null);
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user, clinicId]);

  // Busca a lista de médicos
  const fetchDoctors = useCallback(async () => {
    if (USE_MOCK) {
      setDoctors(MOCK_DOCTORS as Doctor[]);
      setLoading(false);
      return;
    }
    if (!clinicId || !user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('medicos')
        .select('*')
        .eq('clinica_id', clinicId)
        .eq('is_doctor', true)
        .neq('user_auth', user.id)
        .order('medico_deletado', { ascending: true, nullsFirst: true })
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDoctors((data as Doctor[]) || []);
    } catch (err) {
      console.error('[useClinicDoctors] fetch error:', err);
      setDoctors([]);
    } finally {
      setLoading(false);
    }
  }, [clinicId, user]);

  useEffect(() => {
    if (USE_MOCK) return;
    if (!clinicId) return;
    fetchDoctors();
  }, [clinicId, fetchDoctors]);

  // ── Ações ───────────────────────────────────────────────────────────────

  const registerDoctor = useCallback(
    async (name: string, email: string): Promise<OpResult> => {
      setSubmitting(true);
      try {
        const gatewayUrl = process.env.NEXT_PUBLIC_GATEWAY_HTTP_URL || 'http://localhost:3001';
        const response = await fetch(`${gatewayUrl}/api/clinic/registry-doctor`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session?.access_token ?? ''}`,
          },
          body: JSON.stringify({ name, email }),
        });

        const data = await response.json();

        if (!response.ok) {
          let errorMessage = 'Erro ao cadastrar médico';
          if (typeof data.error === 'string') {
            errorMessage = data.error;
          } else if (Array.isArray(data.error)) {
            errorMessage = data.error.map((e: any) => e.message).join(', ');
          } else if (data.error?.message) {
            errorMessage = data.error.message;
          }
          return { success: false, error: errorMessage };
        }

        await fetchDoctors();
        return { success: true, doctorName: data.doctor?.name ?? name };
      } catch (err: any) {
        if (err?.name === 'TypeError' && err?.message === 'Failed to fetch') {
          return {
            success: false,
            error: 'Erro de conexão com o servidor. Verifique sua internet ou tente novamente.',
          };
        }
        return { success: false, error: err?.message || 'Erro desconhecido ao cadastrar médico' };
      } finally {
        setSubmitting(false);
      }
    },
    [session, fetchDoctors],
  );

  const updateDoctorName = useCallback(
    async (id: string, newName: string): Promise<OpResult> => {
      try {
        const { error } = await supabase
          .from('medicos')
          .update({ name: newName })
          .eq('id', id);

        if (error) throw error;

        await fetchDoctors();
        return { success: true };
      } catch (err: any) {
        console.error('[useClinicDoctors] update error:', err);
        return { success: false, error: err?.message || 'Erro ao atualizar médico' };
      }
    },
    [fetchDoctors],
  );

  const setBlocked = useCallback(
    async (id: string, blocked: boolean): Promise<OpResult> => {
      try {
        const { error } = await supabase
          .from('medicos')
          .update({ medico_deletado: blocked })
          .eq('id', id);

        if (error) throw error;

        await fetchDoctors();
        return { success: true };
      } catch (err: any) {
        console.error('[useClinicDoctors] block/unblock error:', err);
        return {
          success: false,
          error: err?.message || (blocked ? 'Erro ao bloquear médico' : 'Erro ao liberar acesso do médico'),
        };
      }
    },
    [fetchDoctors],
  );

  return {
    doctors,
    loading,
    submitting,
    clinicId,
    registerDoctor,
    updateDoctorName,
    setBlocked,
    refresh: fetchDoctors,
  };
}
