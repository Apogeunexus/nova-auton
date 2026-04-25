'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, CheckCircle2, ClipboardList, Loader2, PlayCircle, Search, Send, ShieldCheck } from 'lucide-react';
import { LayoutGroup, motion } from 'framer-motion';
import { SummaryRow } from '../cards/SummaryRow';
import { ReviewEditModal } from '../ReviewEditModal';
import { gatewayClient } from '@/lib/gatewayClient';
import type {
  ConsultaMode,
  ConsultaType,
  PatientReturnType,
  WizardPatient,
  WizardState,
} from '@/hooks/useNovaConsultaWizard';

type EditField = null | 'type' | 'mode' | 'patient' | 'schedule' | 'calendar';

interface ReviewStepProps {
  state: WizardState;
  onUpdate: <K extends keyof WizardState>(key: K, value: WizardState[K]) => void;
  onConsentChange: (v: boolean) => void;
  onStart: () => void;
  starting?: boolean;
}

const ANAMNESE_SEND_DELAY_MS = 900;

function formatDate(iso: string): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function modeLabel(mode: string | null): string {
  if (mode === 'online') return 'Online · Vídeo chamada';
  if (mode === 'presencial') return 'Presencial · Transcrição de áudio';
  return '—';
}

export function ReviewStep({ state, onUpdate, onConsentChange, onStart, starting }: ReviewStepProps) {
  const isAgenda = state.type === 'agendamento';
  const ctaLabel = isAgenda ? 'Agendar consulta' : 'Iniciar consulta agora';

  const [editing, setEditing] = useState<EditField>(null);
  const [sendingAnamnese, setSendingAnamnese] = useState(false);

  const canStart = state.recordingConsent && state.anamneseSent;

  const handleSendAnamnese = async () => {
    if (state.anamneseSent || sendingAnamnese) return;
    setSendingAnamnese(true);
    // MOCK: em produção, POST /anamnese/send com patientId
    await new Promise((r) => setTimeout(r, ANAMNESE_SEND_DELAY_MS));
    setSendingAnamnese(false);
    onUpdate('anamneseSent', true);
  };

  // Rascunhos locais — só aplicam ao state do wizard no "Salvar"
  const [draftType, setDraftType] = useState<ConsultaType | null>(state.type);
  const [draftMode, setDraftMode] = useState<ConsultaMode | null>(state.mode);
  const [draftPatient, setDraftPatient] = useState<WizardPatient | null>(state.patient);
  const [draftReturnType, setDraftReturnType] = useState<PatientReturnType>(state.patientReturnType);
  const [draftDate, setDraftDate] = useState(state.scheduledDate);
  const [draftTime, setDraftTime] = useState(state.scheduledTime);
  const [draftObs, setDraftObs] = useState(state.scheduleObservation);
  const [draftSync, setDraftSync] = useState(state.syncCalendar);

  // Sincroniza rascunhos ao abrir um popup
  useEffect(() => {
    if (!editing) return;
    setDraftType(state.type);
    setDraftMode(state.mode);
    setDraftPatient(state.patient);
    setDraftReturnType(state.patientReturnType);
    setDraftDate(state.scheduledDate);
    setDraftTime(state.scheduledTime);
    setDraftObs(state.scheduleObservation);
    setDraftSync(state.syncCalendar);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing]);

  const closeModal = () => setEditing(null);

  const saveType = () => {
    if (draftType) onUpdate('type', draftType);
    closeModal();
  };
  const saveMode = () => {
    if (draftMode) onUpdate('mode', draftMode);
    closeModal();
  };
  const savePatient = () => {
    if (draftPatient) onUpdate('patient', draftPatient);
    onUpdate('patientReturnType', draftReturnType);
    closeModal();
  };
  const saveSchedule = () => {
    onUpdate('scheduledDate', draftDate);
    onUpdate('scheduledTime', draftTime);
    onUpdate('scheduleObservation', draftObs);
    closeModal();
  };
  const saveCalendar = () => {
    onUpdate('syncCalendar', draftSync);
    closeModal();
  };

  return (
    <>
      <div className="nc2-step__header">
        <span className="nc2-step__kicker">
          <CheckCircle2 size={12} /> Etapa final · Revisão
        </span>
        <h2 className="nc2-step__title">Confira antes de começar</h2>
        <p className="nc2-step__subtitle">
          Revise as informações abaixo. Tudo certo? É só confirmar o consentimento e iniciar.
        </p>
      </div>

      <div className="nc2-review">
        <div className="nc2-review__card">
          <div className="nc2-review__head">
            <span className="nc2-review__title">Resumo</span>
          </div>
          <div className="nc2-review__body">
            <SummaryRow
              label="Tipo"
              value={state.type === 'instantanea' ? 'Instantânea' : state.type === 'agendamento' ? 'Agendamento' : '—'}
              onEdit={() => setEditing('type')}
            />
            <SummaryRow
              label="Modalidade"
              value={modeLabel(state.mode)}
              onEdit={() => setEditing('mode')}
            />
            <SummaryRow
              label="Paciente"
              value={
                state.patient ? (
                  <div>
                    <strong>{state.patient.name}</strong>
                    <div style={{ color: 'var(--h2-text-muted)', fontSize: '0.8125rem' }}>
                      {state.patient.email ?? 'Sem email'} ·{' '}
                      {state.patientReturnType === 'novo' ? 'Primeira consulta' : 'Consulta de retorno'}
                    </div>
                  </div>
                ) : (
                  '—'
                )
              }
              onEdit={() => setEditing('patient')}
            />

            {isAgenda ? (
              <>
                <SummaryRow
                  label="Quando"
                  value={
                    state.scheduledDate && state.scheduledTime
                      ? `${formatDate(state.scheduledDate)} às ${state.scheduledTime}`
                      : '—'
                  }
                  onEdit={() => setEditing('schedule')}
                />
                <SummaryRow
                  label="Calendário"
                  value={state.syncCalendar ? 'Sincronizar com Google Calendar' : 'Não sincronizar'}
                  onEdit={() => setEditing('calendar')}
                />
                {state.scheduleObservation ? (
                  <SummaryRow
                    label="Observação"
                    value={state.scheduleObservation}
                    onEdit={() => setEditing('schedule')}
                  />
                ) : null}
              </>
            ) : null}
          </div>
        </div>

        <div className="nc2-review__card">
          <div className="nc2-review__head">
            <span className="nc2-review__title">
              <ClipboardList size={13} /> Anamnese prévia
            </span>
            {state.anamneseSent ? (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: '0.6875rem',
                  fontWeight: 700,
                  color: '#047857',
                  padding: '0.2rem 0.55rem',
                  background: 'var(--h2-success-bg)',
                  borderRadius: 'var(--h2-radius-pill)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}
              >
                <Check size={11} strokeWidth={3.5} /> Enviada
              </span>
            ) : null}
          </div>
          <div
            className="nc2-review__body"
            style={{
              padding: '1rem 1.25rem 1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              flexWrap: 'wrap',
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: '0.875rem',
                color: 'var(--h2-text-secondary)',
                lineHeight: 1.5,
                flex: 1,
                minWidth: 0,
              }}
            >
              Envie o formulário de anamnese para {state.patient?.name ?? 'o paciente'} preencher antes da consulta.
            </p>
            <button
              type="button"
              className="nc2-btn nc2-btn--primary"
              onClick={handleSendAnamnese}
              disabled={state.anamneseSent || sendingAnamnese}
              style={{ flexShrink: 0 }}
            >
              {state.anamneseSent ? (
                <>
                  <Check size={14} strokeWidth={3} /> Anamnese enviada
                </>
              ) : sendingAnamnese ? (
                <>
                  <Loader2 size={14} className="nc2-spin" /> Enviando...
                </>
              ) : (
                <>
                  <Send size={14} /> Enviar anamnese
                </>
              )}
            </button>
          </div>
        </div>

        <div className="nc2-review__card">
          <div className="nc2-review__head">
            <span className="nc2-review__title">
              <ShieldCheck size={13} /> Consentimento de gravação
            </span>
          </div>
          <div className="nc2-review__body" style={{ padding: '1rem 1.25rem 1.25rem' }}>
            <label className="nc2-checkbox-row" style={{ marginTop: 0 }}>
              <input
                type="checkbox"
                checked={state.recordingConsent}
                onChange={(e) => onConsentChange(e.target.checked)}
              />
              <span>
                Eu confirmo que o paciente foi informado e consentiu com a gravação e transcrição da consulta para fins médicos e de análise.
              </span>
            </label>
          </div>
        </div>

        <div className="nc2-review__cta">
          <button
            type="button"
            className="nc2-review__cta-btn"
            disabled={!canStart || starting}
            onClick={onStart}
            title={
              !state.anamneseSent
                ? 'Envie a anamnese antes de iniciar'
                : !state.recordingConsent
                ? 'Confirme o consentimento de gravação'
                : undefined
            }
          >
            <PlayCircle size={18} />
            {starting ? 'Iniciando...' : ctaLabel}
          </button>
        </div>
        {!canStart ? (
          <p
            style={{
              textAlign: 'center',
              fontSize: '0.75rem',
              color: 'var(--h2-text-muted)',
              margin: '-0.5rem 0 0',
            }}
          >
            {!state.anamneseSent
              ? 'Envie a anamnese e confirme o consentimento para liberar o início.'
              : 'Confirme o consentimento para liberar o início.'}
          </p>
        ) : null}
      </div>

      {/* ─── Popups de edição ────────────────────────────────────────── */}

      <ReviewEditModal
        open={editing === 'type'}
        title="Alterar tipo"
        onSave={saveType}
        onCancel={closeModal}
        canSave={draftType !== null}
      >
        <TypePicker value={draftType} onChange={setDraftType} />
      </ReviewEditModal>

      <ReviewEditModal
        open={editing === 'mode'}
        title="Alterar modalidade"
        onSave={saveMode}
        onCancel={closeModal}
        canSave={draftMode !== null}
      >
        <ModePicker value={draftMode} onChange={setDraftMode} />
      </ReviewEditModal>

      <ReviewEditModal
        open={editing === 'patient'}
        title="Alterar paciente"
        onSave={savePatient}
        onCancel={closeModal}
        canSave={draftPatient !== null}
      >
        <PatientPicker
          patient={draftPatient}
          returnType={draftReturnType}
          onPatientChange={setDraftPatient}
          onReturnTypeChange={setDraftReturnType}
        />
      </ReviewEditModal>

      <ReviewEditModal
        open={editing === 'schedule'}
        title="Alterar data e hora"
        onSave={saveSchedule}
        onCancel={closeModal}
        canSave={!!draftDate && !!draftTime}
      >
        <SchedulePicker
          date={draftDate}
          time={draftTime}
          observation={draftObs}
          onDateChange={setDraftDate}
          onTimeChange={setDraftTime}
          onObsChange={setDraftObs}
        />
      </ReviewEditModal>

      <ReviewEditModal
        open={editing === 'calendar'}
        title="Sincronização de calendário"
        onSave={saveCalendar}
        onCancel={closeModal}
      >
        <label className="nc2-checkbox-row" style={{ marginTop: 0 }}>
          <input type="checkbox" checked={draftSync} onChange={(e) => setDraftSync(e.target.checked)} />
          <span>
            <strong>Sincronizar com Google Calendar</strong>
            <br />
            <span style={{ color: 'var(--h2-text-muted)', fontSize: '0.8125rem' }}>
              Adiciona o evento ao seu calendário e envia lembretes automáticos.
            </span>
          </span>
        </label>
      </ReviewEditModal>
    </>
  );
}

// ─── Sub-pickers para os modais ────────────────────────────────────────

function TypePicker({
  value,
  onChange,
}: {
  value: ConsultaType | null;
  onChange: (t: ConsultaType) => void;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      <PickerOption
        selected={value === 'instantanea'}
        title="Instantânea"
        description="Iniciar agora"
        onClick={() => onChange('instantanea')}
      />
      <PickerOption
        selected={value === 'agendamento'}
        title="Agendamento"
        description="Agendar para depois"
        onClick={() => onChange('agendamento')}
      />
    </div>
  );
}

function ModePicker({
  value,
  onChange,
}: {
  value: ConsultaMode | null;
  onChange: (m: ConsultaMode) => void;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      <PickerOption
        selected={value === 'online'}
        title="Online"
        description="Vídeo chamada"
        onClick={() => onChange('online')}
      />
      <PickerOption
        selected={value === 'presencial'}
        title="Presencial"
        description="Transcrição de áudio no consultório"
        onClick={() => onChange('presencial')}
      />
    </div>
  );
}

function PickerOption({
  selected,
  title,
  description,
  onClick,
}: {
  selected: boolean;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`nc2-patient-pick${selected ? ' is-selected' : ''}`}
      style={{ padding: '0.75rem 0.875rem' }}
    >
      <div className="nc2-patient-pick__info">
        <span className="nc2-patient-pick__name">{title}</span>
        <span className="nc2-patient-pick__meta">{description}</span>
      </div>
      <span className="nc2-patient-pick__radio" aria-hidden />
    </button>
  );
}

function PatientPicker({
  patient,
  returnType,
  onPatientChange,
  onReturnTypeChange,
}: {
  patient: WizardPatient | null;
  returnType: PatientReturnType;
  onPatientChange: (p: WizardPatient) => void;
  onReturnTypeChange: (t: PatientReturnType) => void;
}) {
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<WizardPatient[]>(patient ? [patient] : []);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const MOCK: WizardPatient[] = useMemo(
    () => [
      { id: 'p1', name: 'Ana Silva', email: 'ana@exemplo.com', phone: '(11) 99999-1111', status: 'active' },
      { id: 'p2', name: 'Bruno Costa', email: 'bruno@exemplo.com', phone: '(11) 99999-2222', status: 'active' },
      { id: 'p3', name: 'Camila Ferreira', email: 'camila@exemplo.com', phone: '(11) 99999-3333', status: 'active' },
      { id: 'p4', name: 'Diego Oliveira', email: 'diego@exemplo.com', phone: '(11) 99999-4444', status: 'inactive' },
      { id: 'p5', name: 'Eduarda Rocha', email: 'eduarda@exemplo.com', phone: '(11) 99999-5555', status: 'active' },
    ],
    [],
  );

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setLoading(true);
      const term = search.trim().toLowerCase();
      const filtered = term
        ? MOCK.filter((p) => p.name.toLowerCase().includes(term) || (p.email ?? '').toLowerCase().includes(term))
        : MOCK;
      setItems(filtered);
      setLoading(false);
      // In production: replace with gatewayClient.get('/patients?search=...')
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [search, MOCK]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <div className="nc2-patient-search__input-wrap">
        <Search size={14} className="nc2-patient-search__icon" aria-hidden />
        <input
          type="search"
          className="nc2-patient-search__input"
          placeholder="Buscar paciente..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem', maxHeight: 280, overflowY: 'auto' }}>
        {loading && items.length === 0 ? (
          <div className="nc2-tab-empty">Buscando...</div>
        ) : items.length === 0 ? (
          <div className="nc2-tab-empty">Nenhum paciente encontrado.</div>
        ) : (
          items.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onPatientChange(p)}
              className={`nc2-patient-pick${patient?.id === p.id ? ' is-selected' : ''}`}
              style={{ padding: '0.6rem 0.75rem' }}
            >
              <span className="nc2-patient-pick__avatar" aria-hidden>
                {(p.name[0] ?? '?').toUpperCase()}
              </span>
              <div className="nc2-patient-pick__info">
                <span className="nc2-patient-pick__name">{p.name}</span>
                <span className="nc2-patient-pick__meta">{p.email ?? 'Sem email'}</span>
              </div>
              <span className="nc2-patient-pick__radio" aria-hidden />
            </button>
          ))
        )}
      </div>

      <LayoutGroup id="nc2-review-return-type">
        <div className="nc2-pill-group" role="radiogroup" aria-label="Tipo de consulta">
          {(
            [
              { key: 'novo' as PatientReturnType, label: 'Primeira consulta' },
              { key: 'retorno' as PatientReturnType, label: 'Consulta de retorno' },
            ] as const
          ).map((item) => {
            const active = returnType === item.key;
            return (
              <button
                key={item.key}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onReturnTypeChange(item.key)}
                className={`nc2-pill${active ? ' is-active' : ''}`}
              >
                {active ? <motion.span layoutId="nc2-review-return-pill" className="nc2-pill__bg" aria-hidden /> : null}
                {item.label}
              </button>
            );
          })}
        </div>
      </LayoutGroup>
    </div>
  );
}

function SchedulePicker({
  date,
  time,
  observation,
  onDateChange,
  onTimeChange,
  onObsChange,
}: {
  date: string;
  time: string;
  observation: string;
  onDateChange: (v: string) => void;
  onTimeChange: (v: string) => void;
  onObsChange: (v: string) => void;
}) {
  const today = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }, []);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
      <div className="nc2-schedule-grid">
        <label className="nc2-field">
          <span className="nc2-field__label">Data</span>
          <input
            type="date"
            className="nc2-input"
            value={date}
            min={today}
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
          onChange={(e) => onObsChange(e.target.value)}
          placeholder="Notas internas sobre o agendamento..."
        />
      </label>
    </div>
  );
}
