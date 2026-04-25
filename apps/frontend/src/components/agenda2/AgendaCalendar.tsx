'use client';

import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { fadeUp, H2_EASE } from '@/components/home2/motion';
import { isSameDay } from '@/hooks/useAgendaData';
import type { AgendaConsultation, ConsultationStatus } from '@/hooks/useAgendaData';

// ─── Constants ────────────────────────────────────────────────────────────────

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

// ─── Status Helpers ───────────────────────────────────────────────────────────

export function getStatusColor(status: ConsultationStatus): string {
  switch (status) {
    case 'AGENDAMENTO':
    case 'CREATED':
      return 'blue';
    case 'RECORDING':
      return 'red';
    case 'PROCESSING':
      return 'amber';
    case 'VALIDATION':
    case 'VALID_ANAMNESE':
    case 'VALID_DIAGNOSTICO':
    case 'VALID_SOLUCAO':
      return 'lavender';
    case 'COMPLETED':
      return 'green';
    case 'CANCELLED':
    case 'ERROR':
      return 'gray';
    default:
      return 'blue';
  }
}

export function getStatusLabel(status: ConsultationStatus): string {
  const map: Record<ConsultationStatus, string> = {
    CREATED: 'Criada',
    AGENDAMENTO: 'Agendada',
    RECORDING: 'Gravando',
    PROCESSING: 'Processando',
    VALIDATION: 'Em validação',
    VALID_ANAMNESE: 'Anamnese',
    VALID_DIAGNOSTICO: 'Diagnóstico',
    VALID_SOLUCAO: 'Soluções',
    COMPLETED: 'Concluída',
    ERROR: 'Erro',
    CANCELLED: 'Cancelada',
  };
  return map[status] ?? status;
}

// ─── Calendar Grid Builder ────────────────────────────────────────────────────

interface CalendarCell {
  date: Date;
  isCurrentMonth: boolean;
}

function buildCalendarDays(currentMonth: Date): CalendarCell[] {
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const startDow = firstDayOfMonth.getDay(); // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const lastDayOfPrevMonth = new Date(year, month, 0).getDate();

  const cells: CalendarCell[] = [];

  // Pad with previous month
  for (let i = startDow; i > 0; i--) {
    cells.push({
      date: new Date(year, month - 1, lastDayOfPrevMonth - i + 1),
      isCurrentMonth: false,
    });
  }

  // Current month
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ date: new Date(year, month, d), isCurrentMonth: true });
  }

  // Pad end to 42 (6 rows × 7 cols)
  const remaining = 42 - cells.length;
  for (let d = 1; d <= remaining; d++) {
    cells.push({ date: new Date(year, month + 1, d), isCurrentMonth: false });
  }

  return cells;
}

// ─── Event Chip ───────────────────────────────────────────────────────────────

function EventChip({ consultation }: { consultation: AgendaConsultation }) {
  const color = getStatusColor(consultation.status);
  return (
    <span className={`ag2-chip ag2-chip--${color}`} title={consultation.patient}>
      <span className="ag2-chip__dot" aria-hidden />
      <span className="ag2-chip__text">
        {consultation.time} {consultation.patient.split(' ')[0]}
      </span>
    </span>
  );
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface AgendaCalendarProps {
  consultations: AgendaConsultation[];
  currentMonth: Date;
  selectedDate: Date;
  onDateSelect: (d: Date) => void;
  onNavigate: (dir: -1 | 1) => void;
  onTodayClick: () => void;
  loading?: boolean;
  index?: number;
}

// ─── Component ───────────────────────────────────────────────────────────────

export function AgendaCalendar({
  consultations,
  currentMonth,
  selectedDate,
  onDateSelect,
  onNavigate,
  onTodayClick,
  loading = false,
  index = 0,
}: AgendaCalendarProps) {
  const today = new Date();
  const cells = useMemo(() => buildCalendarDays(currentMonth), [currentMonth]);

  const monthKey = `${currentMonth.getFullYear()}-${currentMonth.getMonth()}`;

  return (
    <motion.article
      custom={index}
      variants={fadeUp}
      initial="hidden"
      animate="show"
      className="ag2-calendar h2-card"
      aria-label="Calendário de consultas"
    >
      {/* Header */}
      <div className="ag2-calendar__header">
        <div className="ag2-calendar__header-left">
          <div className="ag2-calendar__nav">
            <button
              type="button"
              className="ag2-calendar__nav-btn"
              onClick={() => onNavigate(-1)}
              aria-label="Mês anterior"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              className="ag2-calendar__nav-btn"
              onClick={() => onNavigate(1)}
              aria-label="Próximo mês"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.h2
              key={monthKey}
              className="ag2-calendar__title"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.2, ease: H2_EASE }}
            >
              {MONTHS[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </motion.h2>
          </AnimatePresence>
        </div>

        <button
          type="button"
          className="ag2-calendar__today-btn"
          onClick={onTodayClick}
          aria-label="Ir para hoje"
        >
          Hoje
        </button>
      </div>

      {/* Weekday headers */}
      <div className="ag2-calendar__weekdays" role="row" aria-hidden>
        {WEEKDAYS.map((d, i) => (
          <div
            key={d}
            className={`ag2-calendar__weekday${i === 0 || i === 6 ? ' ag2-calendar__weekday--weekend' : ''}`}
          >
            {d}
          </div>
        ))}
      </div>

      {/* Day grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={monthKey}
          className="ag2-calendar__grid"
          role="grid"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: H2_EASE }}
        >
          {cells.map(({ date, isCurrentMonth }, idx) => {
            const isToday = isSameDay(date, today);
            const isSelected = isSameDay(date, selectedDate);
            const dayConsultations = consultations.filter((c) => isSameDay(c.date, date));
            const visible = dayConsultations.slice(0, 2);
            const overflow = dayConsultations.length - visible.length;

            let className = 'ag2-calendar__cell';
            if (!isCurrentMonth) className += ' ag2-calendar__cell--other';
            if (isToday) className += ' ag2-calendar__cell--today';
            if (isSelected) className += ' ag2-calendar__cell--selected';

            return (
              <div
                key={idx}
                className={className}
                role="gridcell"
                aria-label={`${date.getDate()} de ${MONTHS[date.getMonth()]}, ${dayConsultations.length} consulta${dayConsultations.length !== 1 ? 's' : ''}`}
                aria-selected={isSelected}
                tabIndex={isCurrentMonth ? 0 : -1}
                onClick={() => isCurrentMonth && onDateSelect(date)}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && isCurrentMonth) {
                    e.preventDefault();
                    onDateSelect(date);
                  }
                }}
              >
                <span className="ag2-calendar__date" aria-hidden>
                  {date.getDate()}
                </span>

                {!loading && (
                  <div className="ag2-calendar__chips">
                    {visible.map((c) => (
                      <EventChip key={c.id} consultation={c} />
                    ))}
                    {overflow > 0 && (
                      <span className="ag2-chip ag2-chip--overflow">
                        +{overflow} mais
                      </span>
                    )}
                  </div>
                )}

                {loading && isCurrentMonth && (
                  <div className="ag2-calendar__chips">
                    <span className="ag2-skeleton" style={{ height: 14, borderRadius: 4 }} />
                  </div>
                )}
              </div>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </motion.article>
  );
}
