'use client';

import { motion, LayoutGroup } from 'framer-motion';
import Link from 'next/link';
import {
  User,
  Bell,
  Plug,
  ShieldCheck,
  Palette,
  CreditCard,
  Lock,
  Building2,
  Shield,
  type LucideIcon,
} from 'lucide-react';
import type { SectionKey } from '@/app/(dashboard)/configuracoes-2/[section]/page';
import { useRolePermissions } from '@/hooks/useRolePermissions';
import { APP_VERSION } from '@/lib/version';

interface NavEntry {
  key: SectionKey;
  label: string;
  icon: LucideIcon;
  adminOnly?: boolean;
  badge?: 'soon';
}

const GROUP_1: NavEntry[] = [
  { key: 'conta', label: 'Conta', icon: User },
];
const GROUP_2: NavEntry[] = [
  { key: 'notificacoes', label: 'Notificações', icon: Bell },
  { key: 'integracoes', label: 'Integrações', icon: Plug },
  { key: 'aparencia', label: 'Aparência', icon: Palette },
];
const GROUP_3: NavEntry[] = [
  { key: 'seguranca', label: 'Segurança', icon: ShieldCheck },
  { key: 'assinatura', label: 'Assinatura', icon: CreditCard, adminOnly: true },
  { key: 'privacidade', label: 'Privacidade e dados', icon: Lock },
];

interface ConfiguracoesSidebarProps {
  activeSection: SectionKey;
}

export function ConfiguracoesSidebar({ activeSection }: ConfiguracoesSidebarProps) {
  const { isAdmin, isClinicAdmin, checked } = useRolePermissions();

  const filterEntries = (entries: NavEntry[]) =>
    entries.filter((e) => !e.adminOnly || (checked && (isAdmin || isClinicAdmin)));

  const g1 = filterEntries(GROUP_1);
  const g2 = filterEntries(GROUP_2);
  const g3 = filterEntries(GROUP_3);

  return (
    <nav className="cfg2-nav" aria-label="Configurações">
      <div className="cfg2-nav__scroll">
        <LayoutGroup id="cfg2-nav-pill">
          <ul className="cfg2-nav__list" role="list">
            {g1.map((entry) => (
              <SidebarItem key={entry.key} entry={entry} active={activeSection === entry.key} />
            ))}
          </ul>

          {g2.length > 0 && <div className="cfg2-nav__divider" aria-hidden />}

          <ul className="cfg2-nav__list" role="list">
            {g2.map((entry) => (
              <SidebarItem key={entry.key} entry={entry} active={activeSection === entry.key} />
            ))}
          </ul>

          {g3.length > 0 && <div className="cfg2-nav__divider" aria-hidden />}

          <ul className="cfg2-nav__list" role="list">
            {g3.map((entry) => (
              <SidebarItem key={entry.key} entry={entry} active={activeSection === entry.key} />
            ))}
          </ul>
        </LayoutGroup>
      </div>

      <div className="cfg2-nav__footer">
        {checked && isAdmin && (
          <Link href="/administracao" className="cfg2-nav__admin-link">
            <Shield size={16} />
            <span>Administração</span>
          </Link>
        )}

        <div className="cfg2-nav__version" aria-label={`Versão da plataforma ${APP_VERSION}`}>
          <span className="cfg2-nav__version-dot" aria-hidden />
          <span className="cfg2-nav__version-label">Versão</span>
          <span className="cfg2-nav__version-value">v{APP_VERSION}</span>
        </div>
      </div>
    </nav>
  );
}

function SidebarItem({ entry, active }: { entry: NavEntry; active: boolean }) {
  const Icon = entry.icon;
  return (
    <li>
      <Link
        href={`/configuracoes-2/${entry.key}`}
        className={`cfg2-nav__item${active ? ' is-active' : ''}`}
        aria-current={active ? 'page' : undefined}
      >
        {active && (
          <motion.span
            layoutId="cfg2-nav-pill"
            className="cfg2-nav__pill"
            transition={{ type: 'spring', stiffness: 500, damping: 36 }}
            aria-hidden
          />
        )}
        <span className="cfg2-nav__item-icon" aria-hidden>
          <Icon size={18} />
        </span>
        <span className="cfg2-nav__item-label">{entry.label}</span>
        {entry.badge === 'soon' && (
          <span className="cfg2-nav__item-badge">Soon</span>
        )}
      </Link>
    </li>
  );
}
