'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, HeartHandshake, CalendarDays, Settings, Filter } from 'lucide-react';
import { useNotifications, type NotificationKind } from '@/hooks/useNotifications';

const KIND_ICON: Record<NotificationKind, typeof HeartHandshake> = {
  encaminhamento: HeartHandshake,
  agenda: CalendarDays,
  sistema: Settings,
};

type FilterKey = 'all' | NotificationKind;

const FILTERS: Array<{ key: FilterKey; label: string }> = [
  { key: 'all', label: 'Tudo' },
  { key: 'encaminhamento', label: 'Encaminhamentos' },
  { key: 'agenda', label: 'Agenda' },
  { key: 'sistema', label: 'Sistema' },
];

export function NotificationsBell() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<FilterKey>('all');
  const ref = useRef<HTMLDivElement>(null);
  const { items, unreadCount } = useNotifications();

  useEffect(() => {
    if (!open) return;
    function onClick(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const filtered = filter === 'all' ? items : items.filter((i) => i.kind === filter);

  return (
    <div ref={ref} className="h2-top-icon-wrap">
      <button
        type="button"
        className={`h2-top-icon ${unreadCount > 0 ? 'has-unread' : ''}`}
        onClick={() => setOpen(!open)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Notificações${unreadCount > 0 ? `, ${unreadCount} não lidas` : ''}`}
      >
        <Bell size={18} />
        {unreadCount > 0 && <span className="h2-top-icon__dot" aria-hidden>{unreadCount > 9 ? '9+' : unreadCount}</span>}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="h2-flyout h2-flyout--notifications"
          >
            <header className="h2-flyout__header">
              <span className="h2-flyout__title">Notificações</span>
              {unreadCount > 0 && <span className="h2-flyout__count">{unreadCount} novas</span>}
            </header>

            <div className="h2-flyout__filters" role="tablist" aria-label="Filtros">
              <Filter size={12} aria-hidden />
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  role="tab"
                  aria-selected={filter === f.key}
                  className={`h2-flyout__filter ${filter === f.key ? 'is-active' : ''}`}
                  onClick={() => setFilter(f.key)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="h2-flyout__body">
              {filtered.length === 0 ? (
                <div className="h2-flyout__empty">
                  <Bell size={28} aria-hidden />
                  <div className="h2-flyout__empty-title">Tudo em ordem por aqui</div>
                  <div className="h2-flyout__empty-desc">Você não tem notificações novas.</div>
                </div>
              ) : (
                <ul className="h2-flyout__list" role="list">
                  {filtered.slice(0, 6).map((n) => {
                    const Icon = KIND_ICON[n.kind];
                    return (
                      <li key={n.id} className="h2-flyout__item">
                        <button
                          type="button"
                          className="h2-flyout__item-btn"
                          onClick={() => {
                            if (n.href) router.push(n.href);
                            setOpen(false);
                          }}
                        >
                          <span className="h2-flyout__item-icon" aria-hidden>
                            <Icon size={16} />
                          </span>
                          <span className="h2-flyout__item-text">
                            <span className="h2-flyout__item-title">{n.title}</span>
                            {n.description && (
                              <span className="h2-flyout__item-desc">{n.description}</span>
                            )}
                          </span>
                          {n.unread && <span className="h2-flyout__item-dot" aria-label="Não lida" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <footer className="h2-flyout__footer">
              <button
                type="button"
                className="h2-flyout__footer-btn"
                onClick={() => {
                  router.push('/rede-apoio/encaminhamentos?tab=recebidos');
                  setOpen(false);
                }}
              >
                Ver todas as notificações
              </button>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
