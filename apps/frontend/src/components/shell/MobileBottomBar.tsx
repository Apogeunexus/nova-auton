'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MoreHorizontal, Plus, X } from 'lucide-react';
import { NAV_ITEMS, PRIMARY_ACTION } from '@/lib/nav/routes';
import { useShell } from './ShellContext';

export function MobileBottomBar() {
  const pathname = usePathname();
  const router = useRouter();
  const { isAdmin, isClinicAdmin } = useShell();
  const [moreOpen, setMoreOpen] = useState(false);

  const primary = NAV_ITEMS.filter((i) => i.section === 'primary');
  const visible = primary.slice(0, 2);
  const restPrimary = primary.slice(2);
  const pacientesItem = NAV_ITEMS.find((i) => i.id === 'pacientes');
  const PacientesIcon = pacientesItem?.icon ?? MoreHorizontal;
  const adminItems = NAV_ITEMS.filter(
    (i) =>
      i.section === 'admin' &&
      ((i.roles?.includes('admin') && isAdmin) || (i.roles?.includes('clinica_admin') && isClinicAdmin)),
  );
  const moreItems = [...restPrimary, ...adminItems];

  return (
    <>
      <nav
        className="h2-mobile-bottom"
        aria-label="Navegação móvel"
      >
        {visible.slice(0, 2).map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname?.startsWith(item.href + '/');
          return (
            <Link
              key={item.id}
              href={item.href}
              className={`h2-mobile-bottom__item ${active ? 'is-active' : ''}`}
              aria-current={active ? 'page' : undefined}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          className="h2-mobile-bottom__fab"
          onClick={() => router.push(PRIMARY_ACTION.href)}
          aria-label={PRIMARY_ACTION.label}
        >
          <Plus size={22} />
        </button>

        <Link
          href="/pacientes"
          className={`h2-mobile-bottom__item ${pathname?.startsWith('/pacientes') ? 'is-active' : ''}`}
        >
          <PacientesIcon size={20} />
          <span>Pacientes</span>
        </Link>

        <button
          type="button"
          className="h2-mobile-bottom__item"
          onClick={() => setMoreOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={moreOpen}
        >
          <MoreHorizontal size={20} />
          <span>Mais</span>
        </button>
      </nav>

      <AnimatePresence>
        {moreOpen && (
          <motion.div
            className="h2-modal-scrim h2-modal-scrim--bottom"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setMoreOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Mais opções de navegação"
              className="h2-bottom-sheet"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
            >
              <header className="h2-bottom-sheet__header">
                <span className="h2-bottom-sheet__grabber" aria-hidden />
                <span className="h2-bottom-sheet__title">Navegação</span>
                <button
                  type="button"
                  className="h2-bottom-sheet__close"
                  onClick={() => setMoreOpen(false)}
                  aria-label="Fechar"
                >
                  <X size={18} />
                </button>
              </header>
              <div className="h2-bottom-sheet__body">
                {moreItems.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href || pathname?.startsWith(item.href + '/');
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      className={`h2-bottom-sheet__link ${active ? 'is-active' : ''}`}
                      onClick={() => setMoreOpen(false)}
                    >
                      <Icon size={18} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
