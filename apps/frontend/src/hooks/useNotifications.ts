'use client';

import { useMemo } from 'react';
import { MOCK_ENCAMINHAMENTOS } from '@/lib/mock-rede-apoio';

export type NotificationKind = 'encaminhamento' | 'agenda' | 'sistema';

export interface ShellNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  description?: string;
  createdAtISO: string;
  unread: boolean;
  href?: string;
  meta?: Record<string, unknown>;
}

export interface UseNotificationsResult {
  items: ShellNotification[];
  unreadCount: number;
}

/**
 * Unified notifications feed for the TopBar bell.
 * Currently wraps mock Rede de Apoio data; future-compatible with real feed.
 */
export function useNotifications(): UseNotificationsResult {
  return useMemo(() => {
    const received = MOCK_ENCAMINHAMENTOS.filter((e) => e.medico_origem.id !== 'med-current');
    const items: ShellNotification[] = received
      .slice()
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .map((e) => ({
        id: e.id,
        kind: 'encaminhamento' as const,
        title: `Novo encaminhamento: ${e.paciente.nome}`,
        description: `De ${e.medico_origem.nome}${e.motivo ? ` — ${e.motivo.slice(0, 80)}` : ''}`,
        createdAtISO: e.created_at,
        unread: e.status === 'pendente',
        href: '/rede-apoio/encaminhamentos?tab=recebidos',
        meta: { status: e.status },
      }));

    const unreadCount = items.filter((i) => i.unread).length;
    return { items, unreadCount };
  }, []);
}
