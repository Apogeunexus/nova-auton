'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────

export type RoomMode = 'online' | 'presencial';
export type NetworkQuality = 'good' | 'warn' | 'bad';

export interface TranscriptChunk {
  id: string;
  speaker: 'medico' | 'paciente';
  text: string;
  timestamp: number; // ms
}

export interface PatientSummary {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  ageYears?: number;
  heightCm?: number;
  weightKg?: number;
  bloodType?: string;
  gender?: 'M' | 'F' | 'O';
}

export interface Anamnese {
  id: string;
  title: string;
  date: string;
  summary: string;
}

export interface ExamAttachment {
  id: string;
  name: string;
  type: string;
  uploadedAt: string;
  sizeKb?: number;
}

export interface AISuggestion {
  id: string;
  title: string;
  body: string;
  kind: 'diagnostic' | 'protocol' | 'followup';
}

export interface UseConsultationRoomActionsParams {
  roomOrConsultationId: string;
  mode: RoomMode;
  patientId?: string;
  patientName?: string;
  micMode?: 'single' | 'dual';
}

// ─── Mock content ─────────────────────────────────────────────────────────

const USE_MOCK = true;

const MOCK_ANAMNESES: Anamnese[] = [
  { id: 'a1', title: 'Primeira consulta', date: '2026-02-18', summary: 'Paciente chegou com queixa de dor lombar crônica há 8 meses.' },
  { id: 'a2', title: 'Retorno', date: '2026-03-10', summary: 'Melhora significativa após fisioterapia. Mantido plano de exercícios.' },
  { id: 'a3', title: 'Retorno', date: '2026-04-02', summary: 'Exames de sangue sem alterações. Ajuste de dosagem de magnésio.' },
];

const MOCK_EXAMS: ExamAttachment[] = [
  { id: 'e1', name: 'Hemograma_completo_2026-03.pdf', type: 'application/pdf', uploadedAt: '2026-03-12T14:20:00Z', sizeKb: 320 },
  { id: 'e2', name: 'Ressonancia_lombar.jpg', type: 'image/jpeg', uploadedAt: '2026-02-18T09:55:00Z', sizeKb: 2480 },
];

const MOCK_SUGGESTIONS: AISuggestion[] = [
  {
    id: 's1',
    kind: 'diagnostic',
    title: 'Considerar rastreio de deficiência de vitamina D',
    body: 'Paciente reporta fadiga persistente e dor difusa; vitamina D baixa é causa comum e facilmente testável.',
  },
  {
    id: 's2',
    kind: 'protocol',
    title: 'Prescrição alinhada com guideline SBCBM',
    body: 'A dosagem sugerida está dentro do intervalo recomendado pela Sociedade Brasileira de Cirurgia Bariátrica e Metabólica.',
  },
  {
    id: 's3',
    kind: 'followup',
    title: 'Sugerir reavaliação em 30 dias',
    body: 'Com base no padrão de consultas anteriores, uma reavaliação em 4 semanas melhora a adesão.',
  },
];

const MOCK_TRANSCRIPT: Omit<TranscriptChunk, 'timestamp'>[] = [
  { id: 't1', speaker: 'medico', text: 'Bom dia, como você está se sentindo hoje?' },
  { id: 't2', speaker: 'paciente', text: 'Bom dia, doutora. Estou bem melhor. A dor diminuiu bastante.' },
  { id: 't3', speaker: 'medico', text: 'Ótimo. Você conseguiu seguir os exercícios diários?' },
  { id: 't4', speaker: 'paciente', text: 'Sim, quase todos os dias. Pulei só dois dias na semana passada.' },
  { id: 't5', speaker: 'medico', text: 'Perfeito. Vamos dar uma olhada nos seus exames agora.' },
];

// ─── Hook ─────────────────────────────────────────────────────────────────

export function useConsultationRoomActions(params: UseConsultationRoomActionsParams) {
  const { roomOrConsultationId, mode, patientId, patientName, micMode = 'single' } = params;

  // Call timer
  const [callDuration, setCallDuration] = useState(0); // seconds
  const [isConnected, setIsConnected] = useState(false);
  const startedAtRef = useRef<number | null>(null);

  useEffect(() => {
    // Simula conexão em 800ms
    const t = setTimeout(() => setIsConnected(true), 800);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!isConnected) return;
    startedAtRef.current = Date.now();
    const interval = setInterval(() => {
      if (startedAtRef.current) {
        setCallDuration(Math.floor((Date.now() - startedAtRef.current) / 1000));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isConnected]);

  // Media toggles
  const [isVideoEnabled, setVideoEnabled] = useState(mode === 'online');
  const [isAudioEnabled, setAudioEnabled] = useState(true);

  // Device selection (câmera + microfone médico + microfone paciente — presencial dual)
  const [selectedCameraId, setSelectedCameraId] = useState<string | null>(null);
  const [selectedMicId, setSelectedMicId] = useState<string | null>(null);
  const [selectedPatientMicId, setSelectedPatientMicId] = useState<string | null>(null);

  // Recording
  const [isRecording, setRecording] = useState(false);
  const [recordingConsent, setRecordingConsent] = useState(false);
  const [needsConsent, setNeedsConsent] = useState(false);

  const toggleRecording = useCallback(() => {
    if (!recordingConsent) {
      setNeedsConsent(true);
      return;
    }
    setRecording((r) => !r);
  }, [recordingConsent]);

  const grantConsent = useCallback(() => {
    setRecordingConsent(true);
    setNeedsConsent(false);
    setRecording(true);
  }, []);

  const declineConsent = useCallback(() => {
    setNeedsConsent(false);
  }, []);

  // Transcription
  const [isTranscribing, setTranscribing] = useState(true);
  const [transcriptChunks, setTranscriptChunks] = useState<TranscriptChunk[]>([]);
  const chunkIdxRef = useRef(0);

  useEffect(() => {
    if (!isTranscribing || !USE_MOCK) return;
    const interval = setInterval(() => {
      if (chunkIdxRef.current >= MOCK_TRANSCRIPT.length) {
        chunkIdxRef.current = 0;
      }
      const source = MOCK_TRANSCRIPT[chunkIdxRef.current++];
      setTranscriptChunks((prev) => [
        ...prev,
        {
          id: `${source.id}-${Date.now()}`,
          speaker: source.speaker,
          text: source.text,
          timestamp: Date.now(),
        },
      ]);
    }, 5000);
    return () => clearInterval(interval);
  }, [isTranscribing]);

  const toggleTranscribing = useCallback(() => setTranscribing((v) => !v), []);

  // Network
  const [network, setNetwork] = useState<{ quality: NetworkQuality; latency: number }>({
    quality: 'good',
    latency: 45,
  });
  useEffect(() => {
    if (!USE_MOCK) return;
    const interval = setInterval(() => {
      const latency = 30 + Math.floor(Math.random() * 120);
      const quality: NetworkQuality = latency > 140 ? 'bad' : latency > 90 ? 'warn' : 'good';
      setNetwork({ quality, latency });
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Patient — MOCK: em produção vem do GET /patients/:id
  const patient: PatientSummary = useMemo(
    () => ({
      id: patientId ?? 'unknown',
      name: patientName ?? 'Paciente',
      email: 'ana@exemplo.com',
      phone: '(11) 99999-1111',
      ageYears: 34,
      heightCm: 165,
      weightKg: 62,
      bloodType: 'O+',
      gender: 'F',
    }),
    [patientId, patientName],
  );

  // End call
  const [isEnding, setIsEnding] = useState(false);
  const endCall = useCallback(async () => {
    setIsEnding(true);
    // MOCK: aqui emitiria endCall / endPresencialSession via Socket.IO
    await new Promise((r) => setTimeout(r, 500));
    startedAtRef.current = null;
    setCallDuration(0);
    setIsConnected(false);
    setRecording(false);
    setIsEnding(false);
  }, []);

  return {
    call: {
      duration: callDuration,
      isConnected,
      isEnding,
      end: endCall,
    },
    media: {
      isVideoEnabled,
      toggleVideo: () => setVideoEnabled((v) => !v),
      isAudioEnabled,
      toggleAudio: () => setAudioEnabled((v) => !v),
      selectedCameraId,
      selectedMicId,
      selectedPatientMicId,
      selectCamera: (id: string) => setSelectedCameraId(id),
      selectMic: (id: string) => setSelectedMicId(id),
      selectPatientMic: (id: string) => setSelectedPatientMicId(id),
    },
    recording: {
      isRecording,
      consent: recordingConsent,
      needsConsent,
      toggle: toggleRecording,
      grantConsent,
      declineConsent,
    },
    transcription: {
      chunks: transcriptChunks,
      isActive: isTranscribing,
      toggle: toggleTranscribing,
    },
    network,
    patient,
    anamneses: MOCK_ANAMNESES,
    exams: MOCK_EXAMS,
    suggestions: MOCK_SUGGESTIONS,
    meta: {
      roomOrConsultationId,
      mode,
      micMode,
    },
  };
}

// ─── Helpers ──────────────────────────────────────────────────────────────

export function formatDuration(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatChunkTime(ts: number): string {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(
    d.getSeconds(),
  ).padStart(2, '0')}`;
}
