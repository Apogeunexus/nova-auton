'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';

const USE_MOCK = true;

export interface RolePermissions {
  isAdmin: boolean;
  isClinicAdmin: boolean;
  checked: boolean;
}

/**
 * Consulta em `medicos` se o usuário é admin ou clinica_admin.
 * Admins globais também contam como clinica_admin.
 */
export function useRolePermissions(): RolePermissions {
  const { user } = useAuth() as any;
  const [isAdmin, setIsAdmin] = useState(USE_MOCK);
  const [isClinicAdmin, setIsClinicAdmin] = useState(USE_MOCK);
  const [checked, setChecked] = useState(USE_MOCK);

  useEffect(() => {
    if (USE_MOCK) return;
    if (!user?.id) {
      setIsAdmin(false);
      setIsClinicAdmin(false);
      setChecked(true);
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const { data } = await supabase
          .from('medicos')
          .select('admin, clinica_admin')
          .eq('user_auth', user.id)
          .maybeSingle();

        if (cancelled) return;
        const admin = data?.admin === true;
        setIsAdmin(admin);
        setIsClinicAdmin(admin || data?.clinica_admin === true);
      } catch {
        if (!cancelled) {
          setIsAdmin(false);
          setIsClinicAdmin(false);
        }
      } finally {
        if (!cancelled) setChecked(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  return { isAdmin, isClinicAdmin, checked };
}
