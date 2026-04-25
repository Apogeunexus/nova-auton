'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { gatewayClient } from '@/lib/gatewayClient';

// ─── Types ────────────────────────────────────────────────────────────────────

export type ConsultationStatus =
  | 'CREATED'
  | 'AGENDAMENTO'
  | 'RECORDING'
  | 'PROCESSING'
  | 'VALIDATION'
  | 'VALID_ANAMNESE'
  | 'VALID_DIAGNOSTICO'
  | 'VALID_SOLUCAO'
  | 'COMPLETED'
  | 'ERROR'
  | 'CANCELLED';

export interface AgendaConsultation {
  id: string;
  patient: string;
  patient_id: string;
  date: Date;
  time: string; // HH:MM
  type: 'PRESENCIAL' | 'TELEMEDICINA';
  status: ConsultationStatus;
  duration: number; // minutes
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function toLocalISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function nextHalfHourSlot(): string {
  const now = new Date();
  const m = now.getMinutes();
  if (m < 30) {
    now.setMinutes(30, 0, 0);
  } else {
    now.setHours(now.getHours() + 1, 0, 0, 0);
  }
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function mapApiItem(item: any): AgendaConsultation {
  const rawDate = item.consulta_inicio || item.created_at;
  const d = rawDate ? new Date(rawDate) : new Date();
  const date = Number.isNaN(d.getTime()) ? new Date() : d;
  return {
    id: item.id,
    patient: item.patient || 'Paciente',
    patient_id: item.patient_id || '',
    date,
    time: `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`,
    type: item.consultation_type === 'TELEMEDICINA' ? 'TELEMEDICINA' : 'PRESENCIAL',
    status: (item.status as ConsultationStatus) || 'AGENDAMENTO',
    duration: typeof item.duration === 'number' ? item.duration : 0,
  };
}

// ─── Return Type ──────────────────────────────────────────────────────────────

export interface UseAgendaDataReturn {
  consultations: AgendaConsultation[];
  currentMonth: Date;
  selectedDate: Date;
  loading: boolean;
  /** Open the ScheduleModal for a specific date */
  scheduleOpen: boolean;
  scheduleDate: string;
  scheduleTime: string;
  /** Consultation being edited */
  editConsultation: AgendaConsultation | null;
  /** Consultation pending deletion confirmation */
  deleteConsultation: AgendaConsultation | null;
  setSelectedDate: (d: Date) => void;
  setScheduleOpen: (v: boolean) => void;
  setEditConsultation: (c: AgendaConsultation | null) => void;
  setDeleteConsultation: (c: AgendaConsultation | null) => void;
  navigateMonth: (dir: -1 | 1) => void;
  goToToday: () => void;
  openSchedule: (date: Date) => void;
  refresh: () => void;
  consultationsForDate: (d: Date) => AgendaConsultation[];
  /** Pre-computed aggregates */
  consultasHoje: AgendaConsultation[];
  consultasSemana: AgendaConsultation[];
  consultasMes: AgendaConsultation[];
  proximaConsulta: AgendaConsultation | null;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAgendaData(): UseAgendaDataReturn {
  const [consultations, setConsultations] = useState<AgendaConsultation[]>([]);
  const [currentMonth, setCurrentMonth] = useState<Date>(() => {
    const d = new Date();
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('09:00');

  const [editConsultation, setEditConsultation] = useState<AgendaConsultation | null>(null);
  const [deleteConsultation, setDeleteConsultation] = useState<AgendaConsultation | null>(null);

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  // Fetch consultations for current month
  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      setLoading(true);
      try {
        const y = currentMonth.getFullYear();
        const m = currentMonth.getMonth() + 1;
        const res = await gatewayClient.get(`/agenda?year=${y}&month=${m}`);
        if (cancelled) return;
        if (res?.success) {
          const mapped: AgendaConsultation[] = (res.items || []).map(mapApiItem);
          mapped.sort((a, b) => a.date.getTime() - b.date.getTime());
          setConsultations(mapped);
        }
      } catch {
        if (!cancelled) setConsultations([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchData();
    return () => { cancelled = true; };
  }, [currentMonth, refreshKey]);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  const navigateMonth = useCallback((dir: -1 | 1) => {
    setCurrentMonth((prev) => {
      const d = new Date(prev);
      d.setMonth(d.getMonth() + dir);
      d.setDate(1);
      return d;
    });
  }, []);

  const goToToday = useCallback(() => {
    const now = new Date();
    setSelectedDate(now);
    setCurrentMonth(() => {
      const d = new Date(now);
      d.setDate(1);
      d.setHours(0, 0, 0, 0);
      return d;
    });
  }, []);

  const openSchedule = useCallback((date: Date) => {
    setScheduleDate(toLocalISO(date));
    const today = new Date();
    setScheduleTime(isSameDay(date, today) ? nextHalfHourSlot() : '09:00');
    setScheduleOpen(true);
  }, []);

  const consultationsForDate = useCallback(
    (d: Date) => consultations.filter((c) => isSameDay(c.date, d)),
    [consultations],
  );

  const consultasHoje = useMemo(() => {
    const today = new Date();
    return consultations.filter((c) => isSameDay(c.date, today));
  }, [consultations]);

  const consultasSemana = useMemo(() => {
    const today = new Date();
    const dow = today.getDay();
    const start = new Date(today);
    start.setDate(today.getDate() - dow);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);
    return consultations.filter((c) => c.date >= start && c.date <= end);
  }, [consultations]);

  const consultasMes = consultations;

  const proximaConsulta = useMemo(() => {
    const now = new Date();
    return (
      consultations.find(
        (c) =>
          c.date > now &&
          c.status !== 'COMPLETED' &&
          c.status !== 'CANCELLED' &&
          c.status !== 'ERROR',
      ) ?? null
    );
  }, [consultations]);

  return {
    consultations,
    currentMonth,
    selectedDate,
    loading,
    scheduleOpen,
    scheduleDate,
    scheduleTime,
    editConsultation,
    deleteConsultation,
    setSelectedDate,
    setScheduleOpen,
    setEditConsultation,
    setDeleteConsultation,
    navigateMonth,
    goToToday,
    openSchedule,
    refresh,
    consultationsForDate,
    consultasHoje,
    consultasSemana,
    consultasMes,
    proximaConsulta,
  };
}
