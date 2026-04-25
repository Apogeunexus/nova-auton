'use client';

import { Plus, X } from 'lucide-react';
import { Disponibilidade, getDiaSemanaFullLabel } from '@/lib/mock-rede-apoio';

interface AvailabilityScheduleProps {
  value: Disponibilidade[];
  onChange: (slots: Disponibilidade[]) => void;
  readOnly?: boolean;
}

const DIAS = [0, 1, 2, 3, 4, 5, 6];

export function AvailabilitySchedule({ value, onChange, readOnly = false }: AvailabilityScheduleProps) {
  function addSlot(dia: number) {
    const newSlot: Disponibilidade = {
      id: `new-${Date.now()}-${dia}`,
      dia_semana: dia,
      hora_inicio: '08:00',
      hora_fim: '12:00',
    };
    onChange([...value, newSlot]);
  }

  function removeSlot(id: string) {
    onChange(value.filter((s) => s.id !== id));
  }

  function updateSlot(id: string, field: 'hora_inicio' | 'hora_fim', val: string) {
    onChange(
      value.map((s) => (s.id === id ? { ...s, [field]: val } : s))
    );
  }

  if (readOnly) {
    return (
      <div className="rede-apoio-schedule">
        {DIAS.map((dia) => {
          const slots = value.filter((s) => s.dia_semana === dia);
          return (
            <div key={dia} className="rede-apoio-schedule-day">
              <div className="rede-apoio-schedule-day-header">
                {getDiaSemanaFullLabel(dia).substring(0, 3)}
              </div>
              {slots.length > 0 ? (
                slots.map((slot) => (
                  <div key={slot.id} className="rede-apoio-schedule-slot">
                    {slot.hora_inicio}
                    <br />
                    {slot.hora_fim}
                  </div>
                ))
              ) : (
                <div className="rede-apoio-schedule-empty">-</div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="rede-apoio-schedule-editor">
      {DIAS.map((dia) => {
        const slots = value.filter((s) => s.dia_semana === dia);
        return (
          <div key={dia} className="rede-apoio-schedule-editor-day">
            <div className="rede-apoio-schedule-editor-day-header">
              <span className="rede-apoio-schedule-editor-day-label">
                {getDiaSemanaFullLabel(dia)}
              </span>
              <button
                type="button"
                onClick={() => addSlot(dia)}
                className="rede-apoio-btn-outline rede-apoio-btn-sm"
              >
                <Plus size={14} />
                Horário
              </button>
            </div>
            {slots.length > 0 && (
              <div className="rede-apoio-schedule-editor-slots">
                {slots.map((slot) => (
                  <div key={slot.id} className="rede-apoio-schedule-editor-slot">
                    <input
                      type="time"
                      value={slot.hora_inicio}
                      onChange={(e) => updateSlot(slot.id, 'hora_inicio', e.target.value)}
                    />
                    <span>até</span>
                    <input
                      type="time"
                      value={slot.hora_fim}
                      onChange={(e) => updateSlot(slot.id, 'hora_fim', e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => removeSlot(slot.id)}
                      className="rede-apoio-btn-danger rede-apoio-btn-sm"
                      style={{ padding: '4px 6px' }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
