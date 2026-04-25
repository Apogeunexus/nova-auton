'use client';

import { useCallback, useEffect, useState } from 'react';

export type IntegrationKey = 'whatsapp' | 'gcal' | 'community';

export type IntegrationStatus = 'connected' | 'disconnected' | 'pending';

export interface IntegrationInfo {
  status: IntegrationStatus;
  identifier?: string; // email, phone, etc.
  connectedAt?: string;
}

export interface Integrations {
  whatsapp: IntegrationInfo;
  gcal: IntegrationInfo;
  community: IntegrationInfo;
}

const MOCK_DEFAULT: Integrations = {
  whatsapp: { status: 'connected', identifier: '+55 11 98765-4321', connectedAt: '2025-08-12' },
  gcal: { status: 'disconnected' },
  community: { status: 'disconnected' },
};

const STORAGE_KEY = 'auton:cfg2:integrations:v1';

export function useIntegrationStatus() {
  const [integrations, setIntegrations] = useState<Integrations>(MOCK_DEFAULT);
  const [loading, setLoading] = useState<Record<IntegrationKey, boolean>>({} as Record<IntegrationKey, boolean>);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setIntegrations({ ...MOCK_DEFAULT, ...JSON.parse(raw) });
    } catch { /* noop */ }
  }, []);

  const persist = useCallback((next: Integrations) => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* noop */ }
  }, []);

  const connect = useCallback(async (key: IntegrationKey, identifier?: string) => {
    setLoading((prev) => ({ ...prev, [key]: true }));
    await new Promise((r) => setTimeout(r, 700));
    setIntegrations((prev) => {
      const next: Integrations = {
        ...prev,
        [key]: { status: 'connected', identifier: identifier || prev[key].identifier, connectedAt: new Date().toISOString() },
      };
      persist(next);
      return next;
    });
    setLoading((prev) => ({ ...prev, [key]: false }));
  }, [persist]);

  const disconnect = useCallback(async (key: IntegrationKey) => {
    setLoading((prev) => ({ ...prev, [key]: true }));
    await new Promise((r) => setTimeout(r, 500));
    setIntegrations((prev) => {
      const next: Integrations = { ...prev, [key]: { status: 'disconnected' } };
      persist(next);
      return next;
    });
    setLoading((prev) => ({ ...prev, [key]: false }));
  }, [persist]);

  return { integrations, loading, connect, disconnect };
}
