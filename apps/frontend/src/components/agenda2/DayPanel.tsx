'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, LogIn, Pencil, Plus, Trash2, User, Video } from 'lucide-react';
import { fadeUp, rowFadeIn } from '@/components/home2/motion';
import { getStatusColor, getStatusLabel } from './AgendaCalendar';
import { isSameDay } from '@/hooks/useAgendaData';
import type { AgendaConsultation } from '@/hooks/useAgendaData';

// ─── Constants ────────────────────────────────────────────────────────────────

const WEEKDAYS_FULL = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
const MONTHS_FULL = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** duration vem em segundos da API; exibe em minutos arredondados */
function formatDuration(seconds: number): string {
  if (seconds <= 0) return '';
  const mins = Math.round(seconds / 60);
  if (mins < 1) return '< 1 min';
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}min` : `${h}h`;
}

function getInitial(name: string): string {
  return (name.trim()[0] ?? '?').toUpperCase();
}

/** Cor de fundo do avatar baseada no tipo de consulta */
function avatarStyle(type: 'PRESENCIAL' | 'TELEMEDICINA'): React.CSSProperties {
  return type === 'TELEMEDICINA'
    ? { background: 'rgba(71,101,235,.15)', color: 'var(--h2-action)' }
    : { background: 'rgba(151,112,245,.15)', color: 'var(--h2-series-presencial)' };
}

// ─── Timeline Consultation Card ───────────────────────────────────────────────

interface TimelineCardProps {
  consultation: AgendaConsultation;
  index: number;
  onEdit: (c: AgendaConsultation) => void;
  onDelete: (c: AgendaConsultation) => void;
  onEnter: (c: AgendaConsultation) => void;
}

function TimelineCard({ consultation, index, onEdit, onDelete, onEnter }: TimelineCardProps) {
  const color = getStatusColor(consultation.status);
  const statusLabel = getStatusLabel(consultation.status);
  const isTele = consultation.type === 'TELEMEDICINA';
  const durationLabel = formatDuration(consultation.duration);
  const [hh, mm] = consultation.time.split(':');

  return (
    <motion.div
      className={`ag2-tc ag2-tc--${color}`}
      custom={index}
      variants={rowFadeIn}
      initial="hidden"
      animate="show"
      layout
    >
      {/* ── Avatar ── */}
      <div className="ag2-tc__avatar-circle" style={avatarStyle(consultation.type)} aria-hidden>
        {getInitial(consultation.patient)}
      </div>

      {/* ── Nome + sub-info ── */}
      <div className="ag2-tc__body">
        <span className="ag2-tc__name">{consultation.patient}</span>
        <span className="ag2-tc__sub">
          <span className="ag2-tc__type-icon-inline" aria-hidden>
            {isTele ? <Video size={11} /> : <User size={11} />}
          </span>
          {isTele ? 'Telemedicina' : 'Presencial'}
          <span className="ag2-tc__dot" aria-hidden>·</span>
          {consultation.time}
        </span>
      </div>

      {/* ── Direita: status / duração / ações ── */}
      <div className="ag2-tc__right">
        <div className="ag2-tc__right-top">
          <span className={`ag2-status ag2-status--${color}`}>{statusLabel}</span>
          {durationLabel && (
            <span className="ag2-tc__time">{durationLabel}</span>
          )}
        </div>
        <div className="ag2-tc__actions" aria-label="Ações">
          <button
            type="button"
            className="ag2-tc__action-btn ag2-tc__action-btn--enter"
            title="Abrir consulta"
            onClick={() => onEnter(consultation)}
            aria-label={`Abrir consulta de ${consultation.patient}`}
          >
            <LogIn size={12} />
          </button>
          <button
            type="button"
            className="ag2-tc__action-btn"
            title="Editar"
            onClick={() => onEdit(consultation)}
            aria-label={`Editar consulta de ${consultation.patient}`}
          >
            <Pencil size={12} />
          </button>
          <button
            type="button"
            className="ag2-tc__action-btn ag2-tc__action-btn--delete"
            title="Excluir"
            onClick={() => onDelete(consultation)}
            aria-label={`Excluir consulta de ${consultation.patient}`}
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function DayPanelSkeleton() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <div key={i} className="ag2-tc ag2-tc--blue" style={{ opacity: 0.5 }}>
          <div className="ag2-tc__time-col">
            <span className="ag2-skeleton" style={{ width: 40, height: 18, borderRadius: 4 }} />
            <span className="ag2-skeleton" style={{ width: 24, height: 24, borderRadius: '50%' }} />
          </div>
          <div className="ag2-tc__body" style={{ gap: '0.5rem' }}>
            <span className="ag2-skeleton" style={{ width: '70%', height: 16, borderRadius: 4 }} />
            <span className="ag2-skeleton" style={{ width: '45%', height: 12, borderRadius: 4 }} />
          </div>
        </div>
      ))}
    </>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function DayPanelEmpty({
  isToday,
  onSchedule,
}: {
  isToday: boolean;
  onSchedule: () => void;
}) {
  return (
    <div className="ag2-day-panel__empty">
      <div className="ag2-day-panel__empty-icon" aria-hidden>
        <CalendarDays size={22} />
      </div>
      <p className="ag2-day-panel__empty-title">
        {isToday ? 'Nenhuma consulta hoje' : 'Nenhuma consulta neste dia'}
      </p>
      <p className="ag2-day-panel__empty-sub">
        {isToday
          ? 'Agende uma consulta para começar o dia'
          : 'Clique em Agendar para adicionar uma consulta'}
      </p>
      <button
        type="button"
        className="ag2-day-panel__cta ag2-day-panel__cta--today"
        onClick={onSchedule}
        style={{ marginTop: '0.75rem', maxWidth: 200 }}
      >
        <Plus size={15} />
        Agendar consulta
      </button>
    </div>
  );
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface DayPanelProps {
  date: Date;
  consultations: AgendaConsultation[];
  loading: boolean;
  onSchedule: () => void;
  onEdit: (c: AgendaConsultation) => void;
  onDelete: (c: AgendaConsultation) => void;
  onEnter: (c: AgendaConsultation) => void;
  index?: number;
}

// ─── Component ───────────────────────────────────────────────────────────────

export function DayPanel({
  date,
  consultations,
  loading,
  onSchedule,
  onEdit,
  onDelete,
  onEnter,
  index = 1,
}: DayPanelProps) {
  const today = new Date();
  const isToday = isSameDay(date, today);
  const isPast = date < new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const showCta = !isPast;

  const dayName = WEEKDAYS_FULL[date.getDay()];
  const dayNum = date.getDate();
  const monthName = MONTHS_FULL[date.getMonth()];
  const year = date.getFullYear();
  const yearStr = year !== today.getFullYear() ? ` de ${year}` : '';

  const count = consultations.length;
  const dateKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

  const ctaLabel = isToday ? 'Agendar para hoje' : `Agendar para ${dayNum} de ${monthName}`;

  return (
    <motion.article
      custom={index}
      variants={fadeUp}
      initial="hidden"
      animate="show"
      className="ag2-day-panel h2-card"
      aria-label={`Consultas de ${dayName}, ${dayNum} de ${monthName}`}
    >
      {/* Header */}
      <div className="ag2-day-panel__header">
        <div className="ag2-day-panel__date-row">
          <span
            className={`ag2-day-panel__date-label${isToday ? ' ag2-day-panel__date-label--today' : ''}`}
          >
            {isToday ? '● Hoje' : dayName}
          </span>
          <span className={`ag2-day-panel__count${count === 0 ? ' ag2-day-panel__count--zero' : ''}`}>
            {count} {count === 1 ? 'consulta' : 'consultas'}
          </span>
        </div>
        <h2 className="ag2-day-panel__title">
          {dayNum} de {monthName}{yearStr}
        </h2>

        {showCta && (
          <button
            type="button"
            className={`ag2-day-panel__cta${isToday ? ' ag2-day-panel__cta--today' : ''}`}
            onClick={onSchedule}
            aria-label={ctaLabel}
          >
            <Plus size={15} />
            {ctaLabel}
          </button>
        )}
      </div>

      {/* Body */}
      <div className="ag2-day-panel__body">
        {loading ? (
          <DayPanelSkeleton />
        ) : count === 0 ? (
          <DayPanelEmpty isToday={isToday} onSchedule={onSchedule} />
        ) : (
          <AnimatePresence mode="popLayout">
            {consultations.map((c, i) => (
              <TimelineCard
                key={c.id}
                consultation={c}
                index={i}
                onEdit={onEdit}
                onDelete={onDelete}
                onEnter={onEnter}
              />
            ))}
          </AnimatePresence>
        )}
      </div>
    </motion.article>
  );
}
