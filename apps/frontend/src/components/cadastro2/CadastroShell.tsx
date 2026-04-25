'use client';

import Link from 'next/link';
import { LayoutGroup, motion } from 'framer-motion';
import { Building2, Dumbbell, Pill, UserPlus, UtensilsCrossed } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

// ─── Tab definitions ──────────────────────────────────────────────────────────

export type CadastroTabKey =
  | 'pacientes'
  | 'alimentos'
  | 'refeicoes'
  | 'treinos'
  | 'prescricoes'
  | 'clinica';

export interface CadastroTabMeta {
  key: CadastroTabKey;
  label: string;
  icon: LucideIcon;
  adminOnly?: boolean;
  disabled?: boolean;
}

export const CADASTRO_TABS: CadastroTabMeta[] = [
  { key: 'pacientes', label: 'Pacientes', icon: UserPlus },
  { key: 'alimentos', label: 'Alimentos', icon: UtensilsCrossed },
  { key: 'refeicoes', label: 'Refeições', icon: UtensilsCrossed },
  { key: 'treinos', label: 'Treinos', icon: Dumbbell },
  { key: 'prescricoes', label: 'Prescrições', icon: Pill },
  { key: 'clinica', label: 'Equipe', icon: Building2, adminOnly: true, disabled: true },
];

// ─── Shell ────────────────────────────────────────────────────────────────────

interface CadastroShellProps {
  activeTab: CadastroTabKey;
  counts?: Partial<Record<CadastroTabKey, number>>;
  isClinicAdmin: boolean;
  children: React.ReactNode;
}

export function CadastroShell({ activeTab, counts, isClinicAdmin, children }: CadastroShellProps) {
  const visibleTabs = CADASTRO_TABS.filter(
    (t) => !t.disabled && (!t.adminOnly || isClinicAdmin),
  );

  return (
    <div className="cad2-root">
      {/* Header */}
      <header className="cad2-header">
        <h1 className="cad2-page-title">Catálogo da clínica</h1>
        <span className="cad2-page-subtitle">
          Gerencie pacientes, alimentos, refeições, treinos e prescrições em um único lugar.
        </span>
      </header>

      {/* Tabs (motion pill) */}
      <div className="cad2-tabs-wrap" role="tablist" aria-label="Categorias de cadastro">
        <LayoutGroup id="cad2-tabs">
          <div className="cad2-tabs">
            {visibleTabs.map((tab) => {
              const active = tab.key === activeTab;
              const count = counts?.[tab.key];
              const disabled = tab.disabled;

              if (disabled) {
                return (
                  <span
                    key={tab.key}
                    role="tab"
                    aria-selected={false}
                    aria-disabled="true"
                    className="cad2-tab is-disabled"
                    title="Em breve"
                  >
                    <tab.icon size={14} aria-hidden />
                    {tab.label}
                    {typeof count === 'number' && (
                      <span className="cad2-tab__count">{count}</span>
                    )}
                  </span>
                );
              }

              return (
                <Link
                  key={tab.key}
                  href={`/cadastro-2/${tab.key}`}
                  role="tab"
                  aria-selected={active}
                  className={`cad2-tab${active ? ' is-active' : ''}`}
                >
                  {active && (
                    <motion.span
                      layoutId="cad2-tab-pill"
                      className="cad2-tab__pill"
                      transition={{ type: 'spring', bounce: 0.2, duration: 0.45 }}
                      aria-hidden
                    />
                  )}
                  <tab.icon size={14} aria-hidden />
                  {tab.label}
                  {typeof count === 'number' && (
                    <span className="cad2-tab__count">{count}</span>
                  )}
                </Link>
              );
            })}
          </div>
        </LayoutGroup>
      </div>

      {/* Conteúdo da tab */}
      {children}
    </div>
  );
}
