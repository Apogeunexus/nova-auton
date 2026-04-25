'use client';

import Link from 'next/link';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { useState } from 'react';
import { CalendarCheck, Plus, X } from 'lucide-react';
import { fadeUp } from './motion';
import { ConsultaItem } from './types';
import { ConsultaListItem } from './ConsultaListItem';

type TabKey = 'ultimas' | 'proximas';

interface ConsultasTableCardProps {
  ultimas: ConsultaItem[];
  proximas: ConsultaItem[];
  filterDate?: Date | null;
  onClearFilter?: () => void;
  onRowClick?: (id: string) => void;
  index?: number;
}

const TABS: Array<{ key: TabKey; label: string }> = [
  { key: 'ultimas', label: 'Últimas' },
  { key: 'proximas', label: 'Próximas' },
];

function filterByDate(list: ConsultaItem[], filterDate: Date | null | undefined): ConsultaItem[] {
  if (!filterDate) return list;
  return list.filter((c) => {
    const iso = c.consulta_inicio || c.created_at;
    if (!iso) return false;
    const d = new Date(iso);
    return (
      d.getFullYear() === filterDate.getFullYear() &&
      d.getMonth() === filterDate.getMonth() &&
      d.getDate() === filterDate.getDate()
    );
  });
}

export function ConsultasTableCard({
  ultimas,
  proximas,
  filterDate,
  onClearFilter,
  onRowClick,
  index = 0,
}: ConsultasTableCardProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('ultimas');

  const rawList = activeTab === 'ultimas' ? ultimas : proximas;
  const list = filterByDate(rawList, filterDate).slice(0, 5);

  const emptyLabel =
    activeTab === 'ultimas'
      ? 'Nenhuma consulta encontrada'
      : 'Nenhuma consulta agendada para os próximos dias';

  return (
    <motion.article
      custom={index}
      variants={fadeUp}
      initial="hidden"
      animate="show"
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="h2-card h2-consultas"
      aria-labelledby="h2-consultas-title"
    >
      <header className="h2-card__header h2-consultas__header">
        <div className="h2-card__title-group">
          <span className="h2-icon-chip h2-icon-chip--blue" aria-hidden>
            <CalendarCheck size={20} />
          </span>
          <span className="h2-card__title" id="h2-consultas-title">Consultas</span>
        </div>
        <div className="h2-consultas__header-right">
          <LayoutGroup id="h2-consultas-tabs">
            <div role="tablist" aria-label="Tipo de consultas" className="h2-tabs">
              {TABS.map((t) => {
                const active = t.key === activeTab;
                return (
                  <button
                    key={t.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`h2-tabs__item ${active ? 'is-active' : ''}`}
                    onClick={() => setActiveTab(t.key)}
                  >
                    {active && (
                      <motion.span
                        layoutId="h2-consultas-tab-pill"
                        className="h2-tabs__pill"
                        transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                      />
                    )}
                    <span className="h2-tabs__label">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
          <Link href="/consultas-2" className="h2-link">
            Ver todas
          </Link>
        </div>
      </header>

      {filterDate && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="h2-filter-chip"
          role="status"
        >
          <span>
            Filtrando:{' '}
            <strong>
              {filterDate.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
            </strong>
          </span>
          <button
            type="button"
            className="h2-filter-chip__clear"
            onClick={onClearFilter}
            aria-label="Limpar filtro por data"
          >
            <X size={14} />
          </button>
        </motion.div>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2 }}
          className="h2-consultas__list"
        >
          {list.length === 0 ? (
            <div className="h2-consultas__empty">
              <div className="h2-consultas__empty-icon" aria-hidden>
                <CalendarCheck size={28} />
              </div>
              <p className="h2-consultas__empty-title">{emptyLabel}</p>
              <Link href="/consulta-2/nova" className="h2-btn h2-btn--ghost">
                <Plus size={16} /> Nova consulta
              </Link>
            </div>
          ) : (
            list.map((c, i) => (
              <ConsultaListItem
                key={c.id}
                consulta={c}
                index={i}
                onClick={() => onRowClick?.(c.id)}
              />
            ))
          )}
        </motion.div>
      </AnimatePresence>
    </motion.article>
  );
}
