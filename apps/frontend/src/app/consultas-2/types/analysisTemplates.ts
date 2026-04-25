// ── Tipos para Templates de Análise Personalizados ──────────────

export type BuiltinSectionId =
  | 'sintese'
  | 'cadastro'
  | 'objetivos'
  | 'historico'
  | 'observacao'
  | 'historia'
  | 'setenios'
  | 'ambiente'
  | 'sensacao'
  | 'crencas'
  | 'reino';

export interface CustomField {
  id: string;
  label: string;
}

export interface BuiltinSectionRef {
  kind: 'builtin';
  id: BuiltinSectionId;
}

export interface CustomSection {
  kind: 'custom';
  id: string;
  title: string;
  fields: CustomField[];
  /** ID do agente de IA que atuará neste tópico (ver src/app/chat-ia/data/agents.ts). */
  agentId?: string;
}

export type TemplateSection = BuiltinSectionRef | CustomSection;

export interface CustomAnalysisTemplate {
  id: string;
  name: string;
  sections: TemplateSection[];
  createdAt: string;
  updatedAt: string;
}

export const DEFAULT_TEMPLATE_ID = '__default__';

export const BUILTIN_META: Record<BuiltinSectionId, { label: string }> = {
  sintese: { label: 'Síntese' },
  cadastro: { label: 'Dados do Paciente' },
  objetivos: { label: 'Objetivos e Queixas' },
  historico: { label: 'Histórico de Risco' },
  observacao: { label: 'Observação Clínica' },
  historia: { label: 'História de Vida' },
  setenios: { label: 'Setênios' },
  ambiente: { label: 'Ambiente e Contexto' },
  sensacao: { label: 'Sensação e Emoções' },
  crencas: { label: 'Preocupações e Crenças' },
  reino: { label: 'Reino e Miasma' },
};

export const BUILTIN_IDS: BuiltinSectionId[] = [
  'sintese', 'cadastro', 'objetivos', 'historico', 'observacao',
  'historia', 'setenios', 'ambiente', 'sensacao', 'crencas', 'reino',
];

// Simple uuid helper with fallback for environments without crypto.randomUUID
export function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}
