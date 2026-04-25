'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ScrollText, Loader2 } from 'lucide-react';
import {
  formatChunkTime,
  useConsultationRoomActions,
  type TranscriptChunk,
} from '@/hooks/useConsultationRoomActions';
import { RoomHeader } from './RoomHeader';
import { RoomSidebar } from './RoomSidebar';
import { EndCallModal } from './EndCallModal';
import { RecordingConsentModal } from './RecordingConsentModal';
import { ExamUploadModal } from './ExamUploadModal';
import type { MicRowConfig } from './tabs/PatientTab';

interface PresencialRoomV2Props {
  consultationId: string;
  patientId?: string;
  patientName?: string;
  micMode?: 'single' | 'dual';
}

export function PresencialRoomV2({
  consultationId,
  patientId,
  patientName,
  micMode = 'single',
}: PresencialRoomV2Props) {
  const router = useRouter();
  const actions = useConsultationRoomActions({
    roomOrConsultationId: consultationId,
    mode: 'presencial',
    patientId,
    patientName,
    micMode,
  });

  const [endModalOpen, setEndModalOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  // Mock mic levels
  const [medicoLevel, setMedicoLevel] = useState(0);
  const [pacienteLevel, setPacienteLevel] = useState(0);

  const mics: MicRowConfig[] =
    micMode === 'single'
      ? [
          {
            id: 'single',
            label: 'Microfone',
            level: medicoLevel,
            selectedId: actions.media.selectedMicId,
            onSelect: actions.media.selectMic,
          },
        ]
      : [
          {
            id: 'medico',
            label: 'Profissional',
            level: medicoLevel,
            selectedId: actions.media.selectedMicId,
            onSelect: actions.media.selectMic,
          },
          {
            id: 'paciente',
            label: 'Paciente',
            level: pacienteLevel,
            selectedId: actions.media.selectedPatientMicId,
            onSelect: actions.media.selectPatientMic,
          },
        ];

  useEffect(() => {
    const interval = setInterval(() => {
      setMedicoLevel(Math.random() * 60 + (Math.random() > 0.5 ? 20 : 5));
      setPacienteLevel(Math.random() * 55 + (Math.random() > 0.5 ? 15 : 3));
    }, 180);
    return () => clearInterval(interval);
  }, []);

  const handleEnd = useCallback(async () => {
    await actions.call.end();
    setEndModalOpen(false);
    router.push('/consultas-2');
  }, [actions.call, router]);

  return (
    <div className="nc2-root">
      <div className="nc2-room-shell">
        <RoomHeader
          patientName={actions.patient.name}
          callDuration={actions.call.duration}
          isConnected={actions.call.isConnected}
          isRecording={actions.recording.isRecording}
          network={actions.network}
          mode="presencial"
        />

        <div className="nc2-pres-body">
          {/* KPI strip removida — duração agora no header, mics vão para o sidebar */}

        <main className="nc2-pres-main">
          <TranscriptCard chunks={actions.transcription.chunks} isActive={actions.transcription.isActive} />

          <RoomSidebar
            mode="presencial"
            patient={actions.patient}
            anamneses={actions.anamneses}
            exams={actions.exams}
            suggestions={actions.suggestions}
            transcriptChunks={actions.transcription.chunks}
            onUploadExam={() => setUploadOpen(true)}
            onCompleteConsultation={() => setEndModalOpen(true)}
            mics={mics}
          />
        </main>
        </div>

      </div>

      <RecordingConsentModal
        open={actions.recording.needsConsent}
        onGrant={actions.recording.grantConsent}
        onDecline={actions.recording.declineConsent}
      />

      <ExamUploadModal
        open={uploadOpen}
        onCancel={() => setUploadOpen(false)}
        onAttach={async (files) => {
          await new Promise((r) => setTimeout(r, 400));
          console.log(
            '[ExamUpload] arquivos anexados:',
            files.map((f) => f.name),
          );
          setUploadOpen(false);
        }}
      />

      <EndCallModal
        open={endModalOpen}
        callDuration={actions.call.duration}
        isRecording={actions.recording.isRecording}
        ending={actions.call.isEnding}
        onConfirm={handleEnd}
        onCancel={() => setEndModalOpen(false)}
      />
    </div>
  );
}

// ─── Large transcript card (center panel of presencial) ───────────────────

function TranscriptCard({ chunks, isActive }: { chunks: TranscriptChunk[]; isActive: boolean }) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [chunks.length]);

  return (
    <section className="nc2-transcript-card" aria-label="Transcrição ao vivo">
      <header className="nc2-transcript-card__head">
        <span className="nc2-transcript-card__title">
          <ScrollText size={13} /> Transcrição ao vivo
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--h2-text-muted)', fontWeight: 600 }}>
          {isActive ? 'Capturando...' : 'Pausada'}
        </span>
      </header>

      <div className="nc2-transcript-card__body">
        {chunks.length === 0 ? (
          <div className="nc2-tab-empty" style={{ padding: '3rem 1rem' }}>
            <ScrollText size={36} color="var(--h2-text-muted)" />
            <span>A transcrição começa assim que o áudio é detectado.</span>
            <span className="nc2-transcript-card__waiting" style={{ marginTop: '0.75rem' }}>
              <Loader2 size={12} />
              Aguardando fala...
            </span>
          </div>
        ) : (
          <>
            {chunks.map((c) => (
              <div key={c.id} className="nc2-transcript-chunk">
                <div className="nc2-transcript-chunk__head">
                  <span className={`nc2-speaker-pill nc2-speaker-pill--${c.speaker}`}>
                    {c.speaker === 'medico' ? 'Profissional' : 'Paciente'}
                  </span>
                  <span className="nc2-transcript-chunk__time">{formatChunkTime(c.timestamp)}</span>
                </div>
                <div className="nc2-transcript-chunk__text">{c.text}</div>
              </div>
            ))}
            {isActive ? (
              <span className="nc2-transcript-card__waiting">
                <Loader2 size={12} />
                Recebendo próximo chunk...
              </span>
            ) : null}
            <div ref={bottomRef} />
          </>
        )}
      </div>
    </section>
  );
}
