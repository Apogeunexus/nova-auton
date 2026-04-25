// ── Consultas 2.0 — Shared Types ─────────────────────

export interface Consultation {
  id: string;
  doctor_id: string;
  patient_id: string;
  patient_name: string;
  patient_context: string;
  consultation_type: 'PRESENCIAL' | 'TELEMEDICINA';
  status: 'CREATED' | 'RECORDING' | 'PROCESSING' | 'VALIDATION' | 'VALID_ANAMNESE' | 'VALID_DIAGNOSTICO' | 'VALID_SOLUCAO' | 'ERROR' | 'CANCELLED' | 'COMPLETED' | 'AGENDAMENTO' | 'DELETED';
  from: string;
  etapa?: 'ANAMNESE' | 'DIAGNOSTICO' | 'SOLUCAO';
  solucao_etapa?: 'MENTALIDADE' | 'ALIMENTACAO' | 'SUPLEMENTACAO' | 'ATIVIDADE_FISICA' | null;
  duration: number;
  recording_url: string | null;
  notes: string;
  diagnosis: string;
  treatment: string;
  prescription: string | null;
  next_appointment: string | null;
  consulta_inicio: string;
  consulta_fim: string | null;
  created_at: string;
  updated_at: string;
  patients?: {
    id: string;
    name: string;
    email?: string;
    phone?: string;
    profile_pic?: string;
  };
  transcription?: {
    id: string;
    raw_text: string;
    summary: string;
    key_points: string;
    diagnosis: string;
    treatment: string;
    observations: string;
    confidence: number;
    processing_time: number;
    language: string;
    model_used: string;
    created_at: string;
  } | null;
  audioFiles?: any[];
  documents?: any[];
}

export interface ConsultationsResponse {
  consultations: Consultation[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ExercicioFisico {
  id: string;
  consulta_id: string;
  paciente_id: string;
  user_id: string;
  thread_id: string | null;
  tipo_treino: string;
  grupo_muscular: string;
  nome_exercicio: string;
  series: string;
  repeticoes: string;
  descanso: string;
  observacoes: string;
  treino_atual: boolean;
  proximo_treino: boolean;
  ultimo_treino: boolean;
  alertas_importantes: string;
  nome_treino: string;
  created_at: string;
}

export interface SuplementacaoItem {
  nome: string;
  objetivo: string;
  dosagem: string;
  horario: string;
  inicio: string;
  termino: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: string;
}

export type SectionType = 'ANAMNESE' | 'DIAGNOSTICO' | 'SOLUCOES' | 'EXAMES' | 'EVOLUCAO' | null;
export type SolutionType = 'MENTALIDADE' | 'ALIMENTACAO' | 'SUPLEMENTACAO' | 'ATIVIDADE_FISICA' | null;
