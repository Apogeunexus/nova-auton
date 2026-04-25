'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export type NotificationKey =
  | 'nova_consulta'
  | 'cancelamento_consulta'
  | 'lembrete_24h'
  | 'novo_paciente'
  | 'anamnese_preenchida'
  | 'resumo_semanal';

export type NotificationPreferences = Record<NotificationKey, boolean>;

const STORAGE_KEY = 'auton:cfg2:notifications:v1';

const DEFAULTS: NotificationPreferences = {
  nova_consulta: true,
  cancelamento_consulta: true,
  lembrete_24h: true,
  novo_paciente: false,
  anamnese_preenchida: true,
  resumo_semanal: true,
};

export interface UseNotificationPreferencesResult {
  prefs: NotificationPreferences;
  loading: Record<NotificationKey, boolean>;
  error: Record<NotificationKey, string | null>;
  toggle: (key: NotificationKey, next: boolean) => Promise<void>;
}

export function useNotificationPreferences(): UseNotificationPreferencesResult {
  const [prefs, setPrefs] = useState<NotificationPreferences>(DEFAULTS);
  const [loading, setLoading] = useState<Record<NotificationKey, boolean>>(
    {} as Record<NotificationKey, boolean>,
  );
  const [error, setError] = useState<Record<NotificationKey, string | null>>(
    {} as Record<NotificationKey, string | null>,
  );
  const timers = useRef<Partial<Record<NotificationKey, ReturnType<typeof setTimeout>>>>({});

  // Load from localStorage (mock persistence)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setPrefs({ ...DEFAULTS, ...JSON.parse(raw) });
    } catch { /* noop */ }
  }, []);

  const toggle = useCallback(async (key: NotificationKey, next: boolean) => {
    // Optimistic update
    setPrefs((prev) => {
      const updated = { ...prev, [key]: next };
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(updated)); } catch { /* noop */ }
      return updated;
    });
    setLoading((prev) => ({ ...prev, [key]: true }));
    setError((prev) => ({ ...prev, [key]: null }));

    // Debounce per key to avoid race on rapid toggles
    if (timers.current[key]) clearTimeout(timers.current[key]);
    return new Promise<void>((resolve) => {
      timers.current[key] = setTimeout(async () => {
        // Mock PATCH — em produção: await gatewayClient.patch('/notification-preferences', { [key]: next })
        await new Promise((r) => setTimeout(r, 250));
        setLoading((prev) => ({ ...prev, [key]: false }));
        resolve();
      }, 300);
    });
  }, []);

  return { prefs, loading, error, toggle };
}
