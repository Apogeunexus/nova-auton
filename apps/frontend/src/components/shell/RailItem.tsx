'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface RailItemProps {
  id: string;
  label: string;
  href: string;
  Icon: LucideIcon;
  active: boolean;
  collapsed: boolean;
  shortcut?: string;
  badge?: string;
}

export function RailItem({
  id,
  label,
  href,
  Icon,
  active,
  collapsed,
  shortcut,
  badge,
}: RailItemProps) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      aria-label={label}
      aria-keyshortcuts={shortcut}
      title={collapsed ? label : undefined}
      className={`h2-rail__item ${active ? 'is-active' : ''} ${collapsed ? 'is-collapsed' : ''}`}
      data-nav-id={id}
    >
      {active && (
        <motion.span
          layoutId="h2-rail-active"
          className="h2-rail__active-bar"
          transition={{ type: 'spring', stiffness: 500, damping: 36 }}
        />
      )}
      <span className="h2-rail__icon" aria-hidden>
        <Icon size={collapsed ? 22 : 20} />
      </span>
      <span className="h2-rail__label">{label}</span>
      {badge && collapsed && <span className="h2-rail__badge-dot" aria-label={badge} />}
      {badge && !collapsed && <span className="h2-rail__badge">{badge}</span>}
    </Link>
  );
}
