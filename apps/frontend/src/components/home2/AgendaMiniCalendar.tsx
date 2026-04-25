'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CalendarDays, Plus } from 'lucide-react';
import { useState } from 'react';
import { Calendar } from '@/components/Calendar';
import { fadeUp } from './motion';
import { ScheduleModal } from './ScheduleModal';

interface AgendaMiniCalendarProps {
  selectedDate: Date;
  onDateSelect: (d: Date) => void;
  highlightedDates: Date[];
  onScheduled?: () => void;
  index?: number;
}

function toLocalISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatDayShort(d: Date): string {
  const day = String(d.getDate()).padStart(2, '0');
  const month = d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');
  return `${day} ${month}`;
}

function isSameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** Próximo slot disponível no dia atual (arredonda para múltiplo de 30 min). */
function nextHalfHourSlot(now = new Date()): string {
  const d = new Date(now);
  const mins = d.getMinutes();
  const rounded = Math.ceil(mins / 30) * 30;
  if (rounded >= 60) {
    d.setHours(d.getHours() + 1);
    d.setMinutes(0, 0, 0);
  } else {
    d.setMinutes(rounded, 0, 0);
  }
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function AgendaMiniCalendar({
  selectedDate,
  onDateSelect,
  highlightedDates,
  onScheduled,
  index = 0,
}: AgendaMiniCalendarProps) {
  const [scheduleOpen, setScheduleOpen] = useState(false);

  const today = new Date();
  const isSelectedToday = isSameLocalDay(selectedDate, today);

  const start = new Date(today);
  start.setHours(0, 0, 0, 0);
  const selectedStart = new Date(selectedDate);
  selectedStart.setHours(0, 0, 0, 0);
  const isPast = selectedStart.getTime() < start.getTime();

  // CTA aparece para hoje e datas futuras (apenas passado é bloqueado).
  const showAgendarCTA = !isPast;
  const ctaLabel = isSelectedToday ? 'Agendar para hoje' : `Agendar para ${formatDayShort(selectedDate)}`;
  const initialTime = isSelectedToday ? nextHalfHourSlot() : '09:00';

  return (
    <>
      <motion.article
        custom={index}
        variants={fadeUp}
        initial="hidden"
        animate="show"
        whileHover={{ y: -3 }}
        transition={{ duration: 0.2 }}
        className="h2-card h2-calendar"
        aria-labelledby="h2-calendar-title"
      >
        <header className="h2-card__header">
          <div className="h2-card__title-group">
            <span className="h2-icon-chip h2-icon-chip--mint" aria-hidden>
              <CalendarDays size={20} />
            </span>
            <span className="h2-card__title" id="h2-calendar-title">Calendário</span>
          </div>
        </header>

        <div className="h2-calendar__body">
          <Calendar
            selectedDate={selectedDate}
            onDateSelect={onDateSelect}
            highlightedDates={highlightedDates}
            className="h2-calendar__inner"
          />
        </div>

        <div className="h2-calendar__actions">
          <AnimatePresence initial={false}>
            {showAgendarCTA && (
              <motion.div
                key="agendar"
                initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                animate={{ opacity: 1, height: 'auto', marginBottom: 6 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                style={{ overflow: 'hidden' }}
              >
                <button
                  type="button"
                  className="h2-btn h2-btn--block h2-btn--navy"
                  onClick={() => setScheduleOpen(true)}
                >
                  <Plus size={16} /> {ctaLabel}
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <Link href="/agenda" className="h2-btn h2-btn--block h2-btn--navy-ghost">
            Ver agenda completa <ArrowRight size={16} />
          </Link>
        </div>
      </motion.article>

      <ScheduleModal
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        initialDate={toLocalISO(selectedDate)}
        initialTime={initialTime}
        onSuccess={() => {
          setScheduleOpen(false);
          onScheduled?.();
        }}
      />
    </>
  );
}
