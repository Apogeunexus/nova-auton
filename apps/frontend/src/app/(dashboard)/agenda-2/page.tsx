'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, Check, Loader2, Pencil, Trash2, User, Video, X } from 'lucide-react';

import { useAgendaData, isSameDay } from '@/hooks/useAgendaData';
import type { AgendaConsultation } from '@/hooks/useAgendaData';
import { gatewayClient } from '@/lib/gatewayClient';
import { ScheduleModal } from '@/components/home2/ScheduleModal';
import { heroScaleIn, H2_EASE } from '@/components/home2/motion';
import { AgendaKpiStrip } from '@/components/agenda2/AgendaKpiStrip';
import { AgendaCalendar } from '@/components/agenda2/AgendaCalendar';
import { DayPanel } from '@/components/agenda2/DayPanel';

import '../dashboard-2/tokens.css';
import '../dashboard-2/home2.css';
import '../../pacientes-2/pacientes2.css';
import './agenda2.css';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function toLocalISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// ─── Toast ────────────────────────────────────────────────────────────────────

interface ToastState {
  message: string;
  type: 'success' | 'error';
}

function useToast() {
  const [toast, setToast] = useState<ToastState | null>(null);

  const show = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  }, []);

  return { toast, show };
}

// ─── Google Calendar Status ───────────────────────────────────────────────────

interface GCalStatus {
  connected: boolean;
  googleEmail?: string;
}

function useGoogleCalendar() {
  const [status, setStatus] = useState<GCalStatus>({ connected: false });

  useEffect(() => {
    async function load() {
      try {
        const res = await gatewayClient.get('/api/auth/google-calendar/status');
        if (res?.success) setStatus({ connected: res.connected ?? false, googleEmail: res.googleEmail });
      } catch {
        // silently ignore
      }
    }
    load();
  }, []);

  const connect = useCallback(async () => {
    try {
      const res = await gatewayClient.get('/api/auth/google-calendar/authorize');
      if (res?.authUrl) window.location.href = res.authUrl;
    } catch {
      // silently ignore
    }
  }, []);

  return { status, connect };
}

// ─── Edit Modal ───────────────────────────────────────────────────────────────

interface EditModalProps {
  consultation: AgendaConsultation;
  onClose: () => void;
  onSaved: () => void;
  showToast: (msg: string, t?: 'success' | 'error') => void;
}

function EditModal({ consultation, onClose, onSaved, showToast }: EditModalProps) {
  const [date, setDate] = useState(() => toLocalISO(consultation.date));
  const [time, setTime] = useState(consultation.time);
  const [type, setType] = useState<'PRESENCIAL' | 'TELEMEDICINA'>(consultation.type);
  const [saving, setSaving] = useState(false);

  // Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const save = async () => {
    if (!date || !time || saving) return;
    setSaving(true);
    try {
      const iso = new Date(`${date}T${time}:00`).toISOString();
      const res = await gatewayClient.patch(`/consultations/${consultation.id}`, {
        consulta_inicio: iso,
        consultation_type: type,
      });
      if (res?.success) {
        showToast('Consulta atualizada com sucesso');
        onSaved();
        onClose();
      } else {
        showToast(res?.error || 'Erro ao salvar alterações', 'error');
      }
    } catch {
      showToast('Erro ao salvar alterações', 'error');
    } finally {
      setSaving(false);
    }
  };

  return createPortalModal(
    <motion.div
      className="ag2-modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        className="ag2-modal"
        variants={heroScaleIn}
        initial="hidden"
        animate="show"
        exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.14 } }}
        role="dialog"
        aria-modal
        aria-labelledby="ag2-edit-title"
      >
        <div className="ag2-modal__header">
          <div className="ag2-modal__title-group">
            <span className="h2-icon-chip h2-icon-chip--blue" aria-hidden>
              <Pencil size={16} />
            </span>
            <h3 id="ag2-edit-title" className="ag2-modal__title">Editar consulta</h3>
          </div>
          <button type="button" className="ag2-modal__close" onClick={onClose} aria-label="Fechar">
            <X size={16} />
          </button>
        </div>

        <div className="ag2-modal__body">
          <div className="ag2-field">
            <span className="ag2-field__label">Paciente</span>
            <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--h2-text)' }}>
              {consultation.patient}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="ag2-field">
              <label className="ag2-field__label" htmlFor="ag2-edit-date">Data</label>
              <input
                id="ag2-edit-date"
                type="date"
                className="ag2-field__input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="ag2-field">
              <label className="ag2-field__label" htmlFor="ag2-edit-time">Horário</label>
              <input
                id="ag2-edit-time"
                type="time"
                className="ag2-field__input"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          </div>

          <div className="ag2-field">
            <span className="ag2-field__label">Tipo de consulta</span>
            <div className="ag2-type-group" role="radiogroup">
              {(['TELEMEDICINA', 'PRESENCIAL'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={type === t}
                  className={`ag2-type-btn${type === t ? ' is-active' : ''}`}
                  onClick={() => setType(t)}
                >
                  {t === 'TELEMEDICINA' ? <Video size={14} /> : <User size={14} />}
                  {t === 'TELEMEDICINA' ? 'Telemedicina' : 'Presencial'}
                  {type === t && <Check size={12} />}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="ag2-modal__footer">
          <button type="button" className="h2-btn h2-btn--ghost" onClick={onClose} disabled={saving}>
            Cancelar
          </button>
          <button
            type="button"
            className="h2-btn h2-btn--primary"
            onClick={save}
            disabled={saving || !date || !time}
          >
            {saving ? <><Loader2 size={14} className="h2-spin" /> Salvando…</> : <>
              <Check size={14} /> Salvar alterações
            </>}
          </button>
        </div>
      </motion.div>
    </motion.div>,
  );
}

// ─── Delete Modal ─────────────────────────────────────────────────────────────

interface DeleteModalProps {
  consultation: AgendaConsultation;
  onClose: () => void;
  onDeleted: () => void;
  showToast: (msg: string, t?: 'success' | 'error') => void;
}

function DeleteModal({ consultation, onClose, onDeleted, showToast }: DeleteModalProps) {
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const confirm = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      const res = await gatewayClient.delete(`/consultations/${consultation.id}`);
      if (res?.success) {
        showToast('Consulta removida');
        onDeleted();
        onClose();
      } else {
        showToast(res?.error || 'Erro ao excluir consulta', 'error');
      }
    } catch {
      showToast('Erro ao excluir consulta', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return createPortalModal(
    <motion.div
      className="ag2-modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        className="ag2-modal ag2-modal--sm"
        variants={heroScaleIn}
        initial="hidden"
        animate="show"
        exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.14 } }}
        role="dialog"
        aria-modal
        aria-labelledby="ag2-delete-title"
      >
        <div className="ag2-modal__header">
          <div className="ag2-modal__title-group">
            <span className="h2-icon-chip h2-icon-chip--orange" aria-hidden>
              <Trash2 size={16} />
            </span>
            <h3 id="ag2-delete-title" className="ag2-modal__title">Excluir consulta</h3>
          </div>
          <button type="button" className="ag2-modal__close" onClick={onClose} aria-label="Fechar">
            <X size={16} />
          </button>
        </div>

        <div className="ag2-modal__body">
          <p className="ag2-modal__danger-text">
            Tem certeza que deseja excluir a consulta de{' '}
            <span className="ag2-modal__danger-name">{consultation.patient}</span>{' '}
            no dia {consultation.date.toLocaleDateString('pt-BR')} às {consultation.time}?
            Esta ação não pode ser desfeita.
          </p>
        </div>

        <div className="ag2-modal__footer">
          <button type="button" className="h2-btn h2-btn--ghost" onClick={onClose} disabled={deleting}>
            Cancelar
          </button>
          <button
            type="button"
            className="h2-btn h2-btn--danger"
            onClick={confirm}
            disabled={deleting}
          >
            {deleting ? <><Loader2 size={14} className="h2-spin" /> Excluindo…</> : <>
              <Trash2 size={14} /> Confirmar exclusão
            </>}
          </button>
        </div>
      </motion.div>
    </motion.div>,
  );
}

// ─── Portal Helper ────────────────────────────────────────────────────────────

function createPortalModal(children: React.ReactNode): React.ReactElement | null {
  if (typeof document === 'undefined') return null;
  return createPortal(children, document.body) as React.ReactElement;
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Agenda2Page() {
  const router = useRouter();
  const { toast, show: showToast } = useToast();
  const { status: gcalStatus, connect: connectGCal } = useGoogleCalendar();

  const {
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
  } = useAgendaData();

  // Consultations for the selected day panel
  const selectedDayConsultations = useMemo(
    () => consultationsForDate(selectedDate),
    [consultationsForDate, selectedDate],
  );

  // Enter consultation → navigate to consultas page
  const handleEnter = useCallback(
    (c: AgendaConsultation) => {
      router.push(`/consultas?consulta_id=${c.id}`);
    },
    [router],
  );

  return (
    <div className="ag2-root">
      {/* Loading bar */}
      <AnimatePresence>
        {loading && (
          <motion.div
            className="ag2-loading-bar"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
        )}
      </AnimatePresence>

      {/* Page Header */}
      <header className="ag2-header">
        <div className="ag2-header__left">
          <h1 className="ag2-page-title">Agenda</h1>
          <span className="ag2-page-subtitle">
            Gerencie seus agendamentos e acompanhe sua rotina
          </span>
        </div>
        <div className="ag2-header__actions">
          {/* Google Calendar badge */}
          <button
            type="button"
            className={`ag2-gcal-badge${gcalStatus.connected ? ' ag2-gcal-badge--connected' : ''}`}
            onClick={gcalStatus.connected ? undefined : connectGCal}
            title={gcalStatus.connected ? `Conectado: ${gcalStatus.googleEmail ?? ''}` : 'Conectar Google Calendar'}
          >
            {gcalStatus.connected && <span className="ag2-gcal-dot" aria-hidden />}
            <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden focusable="false">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            {gcalStatus.connected ? 'Google Calendar' : 'Conectar Calendar'}
          </button>

          {/* Nova consulta CTA */}
          <button
            type="button"
            className="p2-btn p2-btn-primary"
            onClick={() => openSchedule(new Date())}
          >
            + Nova consulta
          </button>
        </div>
      </header>

      {/* Main Grid: Calendar + Day Panel */}
      <div className="ag2-grid">
        {/* Calendar — col-8 */}
        <div className="ag2-col-8">
          <AgendaCalendar
            consultations={consultations}
            currentMonth={currentMonth}
            selectedDate={selectedDate}
            onDateSelect={(d) => {
              setSelectedDate(d);
              // If navigating to a different month, sync currentMonth
            }}
            onNavigate={navigateMonth}
            onTodayClick={() => {
              goToToday();
            }}
            loading={loading}
            index={0}
          />
        </div>

        {/* Day Panel — col-4 */}
        <div className="ag2-col-4">
          <DayPanel
            date={selectedDate}
            consultations={selectedDayConsultations}
            loading={loading}
            onSchedule={() => openSchedule(selectedDate)}
            onEdit={setEditConsultation}
            onDelete={setDeleteConsultation}
            onEnter={handleEnter}
            index={1}
          />
        </div>
      </div>

      {/* ── Modals ── */}

      {/* Schedule Modal (reused from home2) */}
      <ScheduleModal
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        initialDate={scheduleDate}
        initialTime={scheduleTime}
        onSuccess={({ patientName, date, time }) => {
          showToast(`Consulta de ${patientName} agendada para ${date} às ${time}`);
          refresh();
        }}
      />

      {/* Edit Modal */}
      <AnimatePresence>
        {editConsultation && (
          <EditModal
            key="edit"
            consultation={editConsultation}
            onClose={() => setEditConsultation(null)}
            onSaved={refresh}
            showToast={showToast}
          />
        )}
      </AnimatePresence>

      {/* Delete Modal */}
      <AnimatePresence>
        {deleteConsultation && (
          <DeleteModal
            key="delete"
            consultation={deleteConsultation}
            onClose={() => setDeleteConsultation(null)}
            onDeleted={refresh}
            showToast={showToast}
          />
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key="toast"
            className={`ag2-toast ag2-toast--${toast.type}`}
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.22, ease: H2_EASE }}
            role="status"
            aria-live="polite"
          >
            {toast.type === 'success' ? <Check size={16} /> : <X size={16} />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
