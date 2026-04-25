'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';
import { NAV_ITEMS, NavItem } from '@/lib/nav/routes';
import { RailItem } from './RailItem';

interface AdminDisclosureProps {
  collapsed: boolean;
  isAdmin: boolean;
  isClinicAdmin: boolean;
}

function allowedFor(item: NavItem, isAdmin: boolean, isClinicAdmin: boolean): boolean {
  if (!item.roles?.length) return true;
  if (item.roles.includes('admin') && isAdmin) return true;
  if (item.roles.includes('clinica_admin') && isClinicAdmin) return true;
  return false;
}

export function AdminDisclosure({ collapsed, isAdmin, isClinicAdmin }: AdminDisclosureProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const adminItems = NAV_ITEMS.filter(
    (item) => item.section === 'admin' && allowedFor(item, isAdmin, isClinicAdmin),
  );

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

  if (adminItems.length === 0) return null;

  if (!collapsed) {
    return (
      <div className="h2-rail__admin">
        <div className="h2-rail__section-label">Administração</div>
        {adminItems.map((item) => {
          const active = pathname === item.href || pathname?.startsWith(item.href + '/');
          return (
            <RailItem
              key={item.id}
              id={item.id}
              label={item.label}
              href={item.href}
              Icon={item.icon}
              active={!!active}
              collapsed={false}
              shortcut={item.shortcutLabel}
            />
          );
        })}
      </div>
    );
  }

  // Collapsed: icon button that opens a popover
  return (
    <div className="h2-rail__admin-compact" ref={ref}>
      <button
        type="button"
        className={`h2-rail__item is-collapsed ${open ? 'is-active' : ''}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Administração"
        title="Administração"
        onClick={() => setOpen(!open)}
      >
        <span className="h2-rail__icon" aria-hidden>
          <ShieldCheck size={22} />
        </span>
        <span className="h2-rail__label">Admin</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -6 }}
            transition={{ duration: 0.15 }}
            className="h2-rail__admin-popover"
          >
            {adminItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname?.startsWith(item.href + '/');
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  role="menuitem"
                  className={`h2-rail__popover-item ${active ? 'is-active' : ''}`}
                >
                  <Icon size={16} />
                  {item.label}
                </Link>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
