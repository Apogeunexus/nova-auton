'use client';

import { useMemo } from 'react';

interface ScheduleStepProps {
  date: string;
  time: string;
  observation: string;
  syncCalendar: boolean;
  onDateChange: (v: string) => void;
  onTimeChange: (v: string) => void;
  onObservationChange: (v: string) => void;
  onSyncCalendarChange: (v: boolean) => void;
}

function todayISO(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function ScheduleStep({
  date,
  time,
  observation,
  syncCalendar,
  onDateChange,
  onTimeChange,
  onObservationChange,
  onSyncCalendarChange,
}: ScheduleStepProps) {
  const minDate = useMemo(() => todayISO(), []);

  return (
    <>
      <div className="nc2-step__header">
        <span className="nc2-step__kicker">Etapa 4 · Agendamento</span>
        <h2 className="nc2-step__title">Quando será a consulta?</h2>
        <p className="nc2-step__subtitle">
          Defina a data, o horário e a modalidade. Você pode sincronizar com o Google Calendar para receber lembretes.
        </p>
      </div>

      <div className="nc2-schedule-grid">
        <label className="nc2-field">
          <span className="nc2-field__label">Data</span>
          <input
            type="date"
            className="nc2-input"
            value={date}
            min={minDate}
            onChange={(e) => onDateChange(e.target.value)}
          />
        </label>
        <label className="nc2-field">
          <span className="nc2-field__label">Horário</span>
          <input
            type="time"
            className="nc2-input"
            value={time}
            onChange={(e) => onTimeChange(e.target.value)}
          />
        </label>
      </div>

      <label className="nc2-field">
        <span className="nc2-field__label">Observação (opcional)</span>
        <textarea
          className="nc2-textarea"
          rows={3}
          value={observation}
          onChange={(e) => onObservationChange(e.target.value)}
          placeholder="Notas internas sobre o agendamento..."
        />
      </label>

      <label className="nc2-checkbox-row">
        <input
          type="checkbox"
          checked={syncCalendar}
          onChange={(e) => onSyncCalendarChange(e.target.checked)}
        />
        <span>
          <strong>Sincronizar com Google Calendar</strong>
          <br />
          <span style={{ color: 'var(--h2-text-muted)', fontSize: '0.8125rem' }}>
            Adiciona o evento ao seu calendário e envia lembretes automáticos.
          </span>
        </span>
      </label>
    </>
  );
}
