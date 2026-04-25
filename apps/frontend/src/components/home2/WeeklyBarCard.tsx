'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { BarChart3 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { barGrow, fadeUp } from './motion';
import { DailyPoint } from './types';

interface WeeklyBarCardProps {
  data: DailyPoint[];
  index?: number;
}

const DAY_LABELS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const DAY_LABELS_FULL = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

export function WeeklyBarCard({ data, index = 0 }: WeeklyBarCardProps) {
  const [hover, setHover] = useState<number | null>(null);

  const weekly = useMemo(() => {
    const totals: Record<number, DailyPoint> = {};
    data.forEach((item) => {
      const [yyyy, mm, dd] = item.date.split('-').map(Number);
      const date = new Date(yyyy, (mm || 1) - 1, dd || 1);
      const dow = date.getDay(); // 0=Sun..6=Sat
      if (dow >= 1 && dow <= 6) {
        const existing = totals[dow];
        totals[dow] = existing
          ? {
              ...existing,
              total: existing.total + item.total,
              presencial: existing.presencial + item.presencial,
              telemedicina: existing.telemedicina + item.telemedicina,
              concluidas: existing.concluidas + item.concluidas,
            }
          : { ...item };
      }
    });

    return DAY_LABELS.map((label, i) => {
      const dow = i + 1;
      const t = totals[dow];
      return {
        label,
        fullLabel: DAY_LABELS_FULL[i],
        total: t?.total ?? 0,
        presencial: t?.presencial ?? 0,
        telemedicina: t?.telemedicina ?? 0,
      };
    });
  }, [data]);

  const max = Math.max(1, ...weekly.map((w) => w.total));
  const todayDow = new Date().getDay();
  const hovered = hover !== null ? weekly[hover] : null;

  return (
    <motion.article
      custom={index}
      variants={fadeUp}
      initial="hidden"
      animate="show"
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="h2-card h2-weekly"
      aria-labelledby="h2-weekly-title"
    >
      <header className="h2-card__header">
        <div className="h2-card__title-group">
          <span className="h2-icon-chip h2-icon-chip--blue" aria-hidden>
            <BarChart3 size={20} />
          </span>
          <div>
            <span className="h2-card__title" id="h2-weekly-title">
              Atendimentos na semana
            </span>
            <span className="h2-card__subtitle">Seg a Sáb</span>
          </div>
        </div>
      </header>

      <div className="h2-weekly__body">
        <div className="h2-weekly__chart" role="list">
          {weekly.map((w, i) => {
            const heightPct = Math.max((w.total / max) * 100, w.total > 0 ? 6 : 0);
            const isToday = i + 1 === todayDow;
            const isHover = hover === i;
            return (
              <div
                key={w.label}
                role="listitem"
                className={`h2-weekly__col ${isHover ? 'is-hover' : ''}`}
                aria-label={`${w.label}: ${w.total} atendimentos, ${w.presencial} presencial, ${w.telemedicina} telemedicina`}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                tabIndex={0}
              >
                <div className="h2-weekly__value">{w.total}</div>
                <div className="h2-weekly__track">
                  <motion.span
                    custom={i}
                    variants={barGrow}
                    initial="hidden"
                    animate="show"
                    className={`h2-weekly__bar ${isToday ? 'is-today' : ''}`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <div className={`h2-weekly__label ${isToday ? 'is-today' : ''}`}>{w.label}</div>
              </div>
            );
          })}
        </div>

        {/* Tooltip custom padrão (alinhado com LineChart) */}
        <AnimatePresence>
          {hovered && (() => {
            const idx = hover!;
            const total = weekly.length;
            const isFirst = idx <= 1;
            const isLast = idx >= total - 2;
            const leftPct = ((idx + 0.5) / total) * 100;
            const translateX = isFirst ? '0%' : isLast ? '-100%' : '-50%';
            return (
            <motion.div
              className="h2-weekly__tooltip"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.12 }}
              style={{
                left: `${leftPct}%`,
                transform: `translateX(${translateX})`,
              }}
            >
              <div className="h2-weekly__tooltip-label">{hovered.fullLabel}</div>
              <div className="h2-weekly__tooltip-row">
                <span
                  className="h2-weekly__tooltip-dot"
                  style={{ background: 'var(--h2-primary)' }}
                  aria-hidden
                />
                <span className="h2-weekly__tooltip-name">Total</span>
                <span className="h2-weekly__tooltip-value">{hovered.total}</span>
              </div>
              <div className="h2-weekly__tooltip-row">
                <span
                  className="h2-weekly__tooltip-dot"
                  style={{ background: 'var(--h2-series-presencial)' }}
                  aria-hidden
                />
                <span className="h2-weekly__tooltip-name">Presencial</span>
                <span className="h2-weekly__tooltip-value">{hovered.presencial}</span>
              </div>
              <div className="h2-weekly__tooltip-row">
                <span
                  className="h2-weekly__tooltip-dot"
                  style={{ background: 'var(--h2-series-telemedicina)' }}
                  aria-hidden
                />
                <span className="h2-weekly__tooltip-name">Telemedicina</span>
                <span className="h2-weekly__tooltip-value">{hovered.telemedicina}</span>
              </div>
            </motion.div>
            );
          })()}
        </AnimatePresence>
      </div>
    </motion.article>
  );
}
