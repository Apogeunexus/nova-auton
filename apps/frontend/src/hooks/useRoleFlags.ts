'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';

export interface RoleFlags {
  isAdmin: boolean;
  isClinicAdmin: boolean;
  loading: boolean;
}

/**
 * Extracts admin / clinica_admin flags from the medicos table.
 * Dedup of logic previously duplicated in Sidebar.tsx and elsewhere.
 */
export function useRoleFlags(): RoleFlags {
  const { user } = useAuth() as { user: { id?: string } | null };
  const [flags, setFlags] = useState<RoleFlags>({ isAdmin: false, isClinicAdmin: false, loading: true });

  useEffect(() => {
    let cancelled = false;
    async function check() {
      if (!user?.id) {
        if (!cancelled) setFlags({ isAdmin: false, isClinicAdmin: false, loading: false });
        return;
      }
      try {
        const { data, error } = await supabase
          .from('medicos')
          .select('admin, clinica_admin')
          .eq('user_auth', user.id)
          .maybeSingle();

        if (cancelled) return;
        if (error) {
          setFlags({ isAdmin: false, isClinicAdmin: false, loading: false });
          return;
        }
        const isSystemAdmin = data?.admin === true;
        const isClinicAdminValue = data?.clinica_admin === true;
        setFlags({
          isAdmin: isSystemAdmin,
          isClinicAdmin: isClinicAdminValue || isSystemAdmin,
          loading: false,
        });
      } catch {
        if (!cancelled) setFlags({ isAdmin: false, isClinicAdmin: false, loading: false });
      }
    }
    check();
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  return flags;
}
