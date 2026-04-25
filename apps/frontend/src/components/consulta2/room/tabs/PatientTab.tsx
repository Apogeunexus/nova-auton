'use client';

import { CheckCircle2, ClipboardCopy, Droplet, FileQuestion, Mail, Phone, Ruler, Scale, User } from 'lucide-react';
import type { PatientSummary } from '@/hooks/useConsultationRoomActions';
import { MicRow } from '../MicRow';

function initial(name: string): string {
  return (name?.trim()?.[0] ?? '?').toUpperCase();
}

export interface MicRowConfig {
  id: string;
  label: string;
  level: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

interface PatientTabProps {
  patient: PatientSummary;
  onCopyLink?: () => void;
  onOpenQuestionnaire?: () => void;
  onCompleteConsultation?: () => void;
  /** Se true, card mostra apenas o nome (sem stats/contatos). */
  compact?: boolean;
  /** Mics são renderizados como cards standalone entre o paciente e as ações. */
  mics?: MicRowConfig[];
}

export function PatientTab({
  patient,
  onCopyLink,
  onOpenQuestionnaire,
  onCompleteConsultation,
  compact = false,
  mics,
}: PatientTabProps) {
  const hasStats =
    !compact &&
    (patient.ageYears != null ||
      patient.heightCm != null ||
      patient.weightKg != null ||
      patient.bloodType != null);

  return (
    <>
      <div className="nc2-room-patient-card">
        <div className="nc2-room-patient-card__head">
          <span className="nc2-room-patient-card__avatar" aria-hidden>{initial(patient.name)}</span>
          <div>
            <div className="nc2-room-patient-card__name">{patient.name}</div>
            {!compact ? (
              <div className="nc2-room-patient-card__sub">Paciente em atendimento</div>
            ) : null}
          </div>
        </div>

        {hasStats ? (
          <div className="nc2-patient-stats" role="list" aria-label="Dados do paciente">
            <Stat
              icon={<User size={13} />}
              value={patient.ageYears != null ? `${patient.ageYears}` : '—'}
              label={patient.ageYears === 1 ? 'ano' : 'anos'}
            />
            <Stat
              icon={<Ruler size={13} />}
              value={
                patient.heightCm != null ? (patient.heightCm / 100).toFixed(2).replace('.', ',') : '—'
              }
              label="m"
            />
            <Stat
              icon={<Scale size={13} />}
              value={patient.weightKg != null ? `${patient.weightKg}` : '—'}
              label="kg"
            />
            <Stat
              icon={<Droplet size={13} />}
              value={patient.bloodType ?? '—'}
              label="tipo"
            />
          </div>
        ) : null}

        {!compact ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {patient.email ? (
              <div className="nc2-patient-contact">
                <Mail size={13} color="var(--h2-action)" />
                <span className="nc2-patient-contact__text" title={patient.email}>
                  {patient.email}
                </span>
              </div>
            ) : null}
            {patient.phone ? (
              <div className="nc2-patient-contact">
                <Phone size={13} color="var(--h2-action)" />
                <span className="nc2-patient-contact__text">{patient.phone}</span>
              </div>
            ) : null}
          </div>
        ) : null}

      </div>

      {mics && mics.length > 0 ? (
        <div className="nc2-sidebar__mics" role="group" aria-label="Microfones da consulta">
          {mics.map((m) => (
            <MicRow
              key={m.id}
              label={m.label}
              level={m.level}
              selectedId={m.selectedId}
              onSelect={m.onSelect}
            />
          ))}
        </div>
      ) : null}

      {onCopyLink || onOpenQuestionnaire || onCompleteConsultation ? (
        <div className="nc2-patient-actions">
          {onCopyLink ? (
            <button type="button" className="nc2-room-action-btn" onClick={onCopyLink}>
              <ClipboardCopy size={13} /> Copiar link da consulta
            </button>
          ) : null}
          {onOpenQuestionnaire ? (
            <button type="button" className="nc2-room-action-btn" onClick={onOpenQuestionnaire}>
              <FileQuestion size={13} /> Questionário
            </button>
          ) : null}
          {onCompleteConsultation ? (
            <button
              type="button"
              className="nc2-room-action-btn nc2-room-action-btn--success"
              onClick={onCompleteConsultation}
            >
              <CheckCircle2 size={15} strokeWidth={2.4} /> Concluir consulta
            </button>
          ) : null}
        </div>
      ) : null}
    </>
  );
}

function Stat({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
}) {
  return (
    <div className="nc2-patient-stat" role="listitem">
      <span className="nc2-patient-stat__icon" aria-hidden>{icon}</span>
      <span className="nc2-patient-stat__value">{value}</span>
      <span className="nc2-patient-stat__label">{label}</span>
    </div>
  );
}
