'use client';

import { createPortal } from 'react-dom';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Check, Loader2, Plus, Search, User, Video, X } from 'lucide-react';
import { gatewayClient } from '@/lib/gatewayClient';
import { heroScaleIn } from './motion';

interface PatientOption {
  id: string;
  name: string;
  email?: string;
  phone?: string;
}

interface ScheduleModalProps {
  open: boolean;
  onClose: () => void;
  /** Data inicial YYYY-MM-DD (normalmente vinda do calendário). */
  initialDate?: string;
  /** Horário inicial HH:MM. Default 09:00. */
  initialTime?: string;
  onSuccess?: (payload: { patientName: string; date: string; time: string }) => void;
}

export function ScheduleModal({
  open,
  onClose,
  initialDate = '',
  initialTime = '09:00',
  onSuccess,
}: ScheduleModalProps) {
  const [form, setForm] = useState({
    patient_id: '',
    patient_name: '',
    date: initialDate,
    time: initialTime,
    type: 'TELEMEDICINA' as 'PRESENCIAL' | 'TELEMEDICINA',
  });
  const [selectedPatient, setSelectedPatient] = useState<PatientOption | null>(null);
  const [patientSearch, setPatientSearch] = useState('');
  const [patientList, setPatientList] = useState<PatientOption[]>([]);
  const [searchingPatients, setSearchingPatients] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Reset sempre que abre (com initialDate fresh)
  useEffect(() => {
    if (!open) return;
    setForm({
      patient_id: '',
      patient_name: '',
      date: initialDate,
      time: initialTime,
      type: 'TELEMEDICINA',
    });
    setSelectedPatient(null);
    setPatientSearch('');
    setPatientList([]);
    setErrorMsg(null);
    // autofocus após animação
    setTimeout(() => searchInputRef.current?.focus(), 120);
  }, [open, initialDate, initialTime]);

  // Fechar com Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  // Lock scroll body
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // Search pacientes debounced
  useEffect(() => {
    if (!open || selectedPatient) return;
    const t = setTimeout(async () => {
      setSearchingPatients(true);
      try {
        const params = new URLSearchParams({ page: '1', limit: '15' });
        if (patientSearch.trim()) params.set('search', patientSearch.trim());
        const res = await gatewayClient.get(`/patients?${params.toString()}`);
        if (res?.success) {
          const list: PatientOption[] = (res.patients ?? []).map((p: any) => ({
            id: p.id,
            name: p.name,
            email: p.email,
            phone: p.phone,
          }));
          setPatientList(list);
        }
      } catch {
        // silenciar erro no dropdown
      } finally {
        setSearchingPatients(false);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [patientSearch, open, selectedPatient]);

  /** ISO YYYY-MM-DD do dia atual (local). */
  const todayISO = useMemo(() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }, []);

  /** Se a data escolhida é hoje, define horário mínimo como "agora" (HH:MM). */
  const minTimeIfToday = useMemo(() => {
    if (form.date !== todayISO) return undefined;
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }, [form.date, todayISO]);

  const isTimeInPast = useMemo(() => {
    if (!minTimeIfToday || !form.time) return false;
    return form.time < minTimeIfToday;
  }, [minTimeIfToday, form.time]);

  const canSubmit = useMemo(
    () => !!form.patient_id && !!form.date && !!form.time && !isTimeInPast,
    [form.patient_id, form.date, form.time, isTimeInPast],
  );

  const formattedDateLabel = useMemo(() => {
    if (!form.date) return '';
    const [y, m, d] = form.date.split('-').map(Number);
    if (!y || !m || !d) return form.date;
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  }, [form.date]);

  const submit = async () => {
    if (!canSubmit || scheduling) return;
    if (isTimeInPast) {
      setErrorMsg(`O horário precisa ser a partir de ${minTimeIfToday} (agora).`);
      return;
    }
    setScheduling(true);
    setErrorMsg(null);
    try {
      const scheduled_date = new Date(`${form.date}T${form.time}:00`).toISOString();
      const res = await gatewayClient.post('/consultations/schedule', {
        patient_id: form.patient_id,
        patient_name: form.patient_name,
        consultation_type: form.type,
        scheduled_date,
        duration_minutes: 60,
      });
      if (res?.success) {
        onSuccess?.({
          patientName: form.patient_name,
          date: form.date,
          time: form.time,
        });
        onClose();
      } else {
        setErrorMsg(res?.error || 'Não foi possível agendar a consulta.');
      }
    } catch (e: any) {
      setErrorMsg(e?.message || 'Erro ao agendar consulta.');
    } finally {
      setScheduling(false);
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="h2-schedule__overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          role="presentation"
        >
          <motion.div
            className="h2-schedule"
            role="dialog"
            aria-modal="true"
            aria-labelledby="h2-schedule-title"
            variants={heroScaleIn}
            initial="hidden"
            animate="show"
            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
          >
            <header className="h2-schedule__header">
              <div className="h2-schedule__title-group">
                <span className="h2-icon-chip h2-icon-chip--blue" aria-hidden>
                  <Calendar size={18} />
                </span>
                <div>
                  <h3 id="h2-schedule-title" className="h2-schedule__title">Agendar consulta</h3>
                  {formattedDateLabel && (
                    <span className="h2-schedule__subtitle">para {formattedDateLabel}</span>
                  )}
                </div>
              </div>
              <button
                type="button"
                className="h2-schedule__close"
                onClick={onClose}
                aria-label="Fechar"
              >
                <X size={18} />
              </button>
            </header>

            <div className="h2-schedule__body">
              {/* Paciente */}
              <label className="h2-schedule__field">
                <span className="h2-schedule__label">Paciente <em>*</em></span>
                {selectedPatient ? (
                  <div className="h2-schedule__patient-chip">
                    <span className="h2-schedule__avatar" aria-hidden>
                      <User size={14} />
                    </span>
                    <span className="h2-schedule__patient-text">
                      <strong>{selectedPatient.name}</strong>
                      {selectedPatient.email && <small>{selectedPatient.email}</small>}
                    </span>
                    <button
                      type="button"
                      className="h2-schedule__patient-clear"
                      onClick={() => {
                        setSelectedPatient(null);
                        setForm((p) => ({ ...p, patient_id: '', patient_name: '' }));
                      }}
                      aria-label="Remover paciente selecionado"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div className="h2-schedule__search-wrap">
                    <Search size={14} className="h2-schedule__search-icon" aria-hidden />
                    <input
                      ref={searchInputRef}
                      type="text"
                      className="h2-schedule__input h2-schedule__input--search"
                      placeholder="Buscar paciente pelo nome..."
                      value={patientSearch}
                      onChange={(e) => setPatientSearch(e.target.value)}
                      autoComplete="off"
                    />
                    {(searchingPatients || patientList.length > 0) && (
                      <div className="h2-schedule__dropdown" role="listbox">
                        {searchingPatients && (
                          <div className="h2-schedule__dropdown-loading">
                            <Loader2 size={14} className="h2-spin" /> Buscando…
                          </div>
                        )}
                        {!searchingPatients && patientList.length === 0 && patientSearch && (
                          <div className="h2-schedule__dropdown-empty">
                            Nenhum paciente encontrado
                          </div>
                        )}
                        {patientList.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            role="option"
                            aria-selected="false"
                            className="h2-schedule__dropdown-item"
                            onClick={() => {
                              setSelectedPatient(p);
                              setForm((prev) => ({
                                ...prev,
                                patient_id: p.id,
                                patient_name: p.name,
                              }));
                              setPatientList([]);
                              setPatientSearch('');
                            }}
                          >
                            <span className="h2-schedule__avatar" aria-hidden>
                              <User size={12} />
                            </span>
                            <span className="h2-schedule__dropdown-text">
                              <strong>{p.name}</strong>
                              {p.email && <small>{p.email}</small>}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </label>

              {/* Data e hora */}
              <div className="h2-schedule__row">
                <label className="h2-schedule__field">
                  <span className="h2-schedule__label">Data <em>*</em></span>
                  <input
                    type="date"
                    className="h2-schedule__input"
                    value={form.date}
                    onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                  />
                </label>
                <label className="h2-schedule__field">
                  <span className="h2-schedule__label">Horário <em>*</em></span>
                  <input
                    type="time"
                    className={`h2-schedule__input ${isTimeInPast ? 'is-invalid' : ''}`}
                    value={form.time}
                    min={minTimeIfToday}
                    onChange={(e) => setForm((p) => ({ ...p, time: e.target.value }))}
                  />
                  {isTimeInPast && (
                    <span className="h2-schedule__hint">
                      Horário anterior a agora. Escolha a partir de {minTimeIfToday}.
                    </span>
                  )}
                </label>
              </div>

              {/* Tipo */}
              <div className="h2-schedule__field">
                <span className="h2-schedule__label">Tipo de consulta</span>
                <div className="h2-schedule__type-group" role="radiogroup">
                  {(['TELEMEDICINA', 'PRESENCIAL'] as const).map((t) => {
                    const active = form.type === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        className={`h2-schedule__type ${active ? 'is-active' : ''}`}
                        onClick={() => setForm((p) => ({ ...p, type: t }))}
                      >
                        {t === 'TELEMEDICINA' ? <Video size={15} /> : <User size={15} />}
                        {t === 'TELEMEDICINA' ? 'Telemedicina' : 'Presencial'}
                        {active && <Check size={14} className="h2-schedule__type-check" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {errorMsg && <div className="h2-schedule__error">{errorMsg}</div>}
            </div>

            <footer className="h2-schedule__footer">
              <button
                type="button"
                className="h2-btn h2-btn--ghost"
                onClick={onClose}
                disabled={scheduling}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="h2-btn h2-btn--primary"
                onClick={submit}
                disabled={!canSubmit || scheduling}
              >
                {scheduling ? (
                  <>
                    <Loader2 size={15} className="h2-spin" /> Agendando…
                  </>
                ) : (
                  <>
                    <Plus size={15} /> Agendar consulta
                  </>
                )}
              </button>
            </footer>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
