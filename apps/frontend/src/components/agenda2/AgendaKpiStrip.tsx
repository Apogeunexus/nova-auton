'use client';

import { motion } from 'framer-motion';
import { CalendarDays, CalendarCheck, ChevronRight, Clock, Video, User } from 'lucide-react';
import { CountUp } from '@/components/home2/CountUp';
import { fadeUp, staggerContainer } from '@/components/home2/motion';
import type { AgendaConsultation } from '@/hooks/useAgendaData';

// ─── Helpers ─────────────────────────────────────────────────────────────────

const WEEKDAYS_FULL = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const MONTHS_SHORT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

function formatProximaDate(date: Date): string {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  if (isSameDay(date, today)) return 'Hoje';
  if (isSameDay(date, tomorrow)) return 'Amanhã';
  return `${String(date.getDate()).padStart(2, '0')} ${MONTHS_SHORT[date.getMonth()]}`;
}

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || name;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

interface StripCellProps {
  index: number;
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  iconColor: 'blue' | 'violet' | 'orange' | 'mint';
  IconEl: React.ReactNode;
}

function StripCell({ index, label, value, sub, iconColor, IconEl }: StripCellProps) {
  return (
    <motion.section
      className="h2-kpi-strip__cell"
      custom={index}
      variants={fadeUp}
      aria-label={label}
    >
      <div className="h2-kpi-strip__cell-top">
        <span className={`h2-kpi-strip__icon h2-kpi-strip__icon--${iconColor}`} aria-hidden>
          {IconEl}
        </span>
        <span className="h2-kpi-strip__label">{label}</span>
      </div>
      <div className="h2-kpi-strip__cell-value">
        <span className="h2-kpi-strip__value">{value}</span>
      </div>
      {sub && (
        <div className="h2-kpi-strip__cell-foot">
          <span className="h2-kpi-strip__sub">{sub}</span>
        </div>
      )}
    </motion.section>
  );
}

// ─── Component ───────────────────────────────────────────────────────────────

interface AgendaKpiStripProps {
  consultasHoje: AgendaConsultation[];
  consultasSemana: AgendaConsultation[];
  consultasMes: AgendaConsultation[];
  proximaConsulta: AgendaConsultation | null;
}

export function AgendaKpiStrip({
  consultasHoje,
  consultasSemana,
  consultasMes,
  proximaConsulta,
}: AgendaKpiStripProps) {
  const totalHoje = consultasHoje.length;
  const concluidasHoje = consultasHoje.filter(
    (c) => c.status === 'COMPLETED',
  ).length;
  const aVirHoje = Math.max(totalHoje - concluidasHoje, 0);

  const agendadasMes = consultasMes.filter(
    (c) => c.status === 'AGENDAMENTO' || c.status === 'CREATED',
  ).length;

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="h2-card h2-kpi-strip"
      aria-label="Resumo da agenda"
    >
      {/* Célula 1 — HOJE (hero navy) */}
      <motion.section
        className="h2-kpi-strip__cell h2-kpi-strip__cell--hero"
        custom={0}
        variants={fadeUp}
        aria-label="Consultas hoje"
      >
        <span className="h2-kpi-strip__glow" aria-hidden />
        <div className="h2-kpi-strip__cell-top">
          <span className="h2-kpi-strip__label h2-kpi-strip__label--on-dark">Hoje</span>
          {proximaConsulta && (
            <span className="h2-kpi-strip__pill-dark">
              <ChevronRight size={11} />
              {proximaConsulta.time}
            </span>
          )}
        </div>
        <div className="h2-kpi-strip__cell-value">
          <span className="h2-kpi-strip__value h2-kpi-strip__value--on-dark">
            <CountUp value={totalHoje} />
          </span>
          <span className="h2-kpi-strip__unit h2-kpi-strip__unit--on-dark">
            {totalHoje === 1 ? 'consulta' : 'consultas'}
          </span>
        </div>
        <div className="h2-kpi-strip__cell-foot">
          {totalHoje === 0 ? (
            <span className="h2-kpi-strip__sub h2-kpi-strip__sub--on-dark">
              Nenhuma consulta hoje
            </span>
          ) : (
            <span className="h2-kpi-strip__sub h2-kpi-strip__sub--on-dark">
              <strong>{concluidasHoje}</strong> concluídas
              <span className="h2-kpi-strip__dot-sep" aria-hidden>·</span>
              <strong>{aVirHoje}</strong> a vir
            </span>
          )}
        </div>
      </motion.section>

      {/* Célula 2 — Esta semana */}
      <StripCell
        index={1}
        label="Esta semana"
        IconEl={<CalendarDays size={16} />}
        iconColor="blue"
        value={<CountUp value={consultasSemana.length} />}
        sub={
          consultasSemana.length === 0
            ? 'Sem consultas esta semana'
            : `${consultasSemana.filter((c) => c.status === 'COMPLETED').length} concluídas`
        }
      />

      {/* Célula 3 — Próxima consulta */}
      <StripCell
        index={2}
        label="Próxima consulta"
        IconEl={<Clock size={16} />}
        iconColor="violet"
        value={
          proximaConsulta ? (
            <span style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.01em' }}>
              {proximaConsulta.time}
            </span>
          ) : (
            <span style={{ fontSize: '1.5rem', color: 'var(--h2-text-muted)' }}>—</span>
          )
        }
        sub={
          proximaConsulta ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              {proximaConsulta.type === 'TELEMEDICINA'
                ? <Video size={11} />
                : <User size={11} />}
              {firstName(proximaConsulta.patient)}
              <span style={{ color: 'var(--h2-text-muted)', fontSize: '0.75rem' }}>
                · {formatProximaDate(proximaConsulta.date)}
              </span>
            </span>
          ) : (
            'Nenhuma consulta agendada'
          )
        }
      />

      {/* Célula 4 — Agendadas no mês */}
      <StripCell
        index={3}
        label="Agendadas no mês"
        IconEl={<CalendarCheck size={16} />}
        iconColor="orange"
        value={<CountUp value={agendadasMes} />}
        sub={
          agendadasMes === 0
            ? 'Nenhum agendamento pendente'
            : `de ${consultasMes.length} no mês`
        }
      />
    </motion.div>
  );
}
