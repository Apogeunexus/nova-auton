export type MessageStatus = 'streaming' | 'done' | 'error';
export type MessageRole = 'user' | 'assistant' | 'system';

/** Uma mensagem individual dentro de um Chat. */
export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: number;
  status?: MessageStatus;
  /** Agente que gerou esta mensagem (usado em respostas do assistente). */
  agentId?: string;
}

/** Ícones permitidos para agentes — mapeados em AgentIcon.tsx para lucide-react. */
export type AgentIconKey =
  | 'stethoscope'
  | 'heart'
  | 'brain'
  | 'pill'
  | 'baby'
  | 'book'
  | 'sparkles'
  | 'apple';

/**
 * Agente treinado — persona do assistente de IA.
 * Um Chat tem exatamente um agente em qualquer momento, mas pode ser trocado.
 */
export interface Agent {
  id: string;
  name: string;
  description: string;
  icon: AgentIconKey;
  /** Prompt base (usado quando o provider real for plugado). */
  systemPrompt: string;
  /** Cor de destaque (hex) para chips/cards. */
  accent?: string;
  /** Respostas mockadas que o provider usa quando este agente está ativo. */
  mockResponses?: string[];
}

/**
 * Uma conversa. Contextualizada por paciente (obrigatório), consulta
 * específica (opcional) e agente (obrigatório, pode ser trocado in-chat).
 */
export interface Chat {
  id: string;
  title: string;
  folderId: string | null;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  /** FK para paciente (MOCK_PACIENTES ou backend). Obrigatório desde v3. */
  patientId: string;
  /** Snapshot do nome do paciente no momento da criação (exibição rápida). */
  patientName: string;
  /** Consulta específica associada (opcional). */
  consultationId?: string;
  /** Label amigável da consulta: "dd/MM/yyyy · Presencial". */
  consultationLabel?: string;
  /** Agente treinado atualmente ativo no chat. */
  agentId: string;
}

export interface Folder {
  id: string;
  name: string;
  expanded?: boolean;
  createdAt: number;
}

export interface ChatStoreState {
  folders: Folder[];
  chats: Chat[];
  activeChatId: string | null;
}

/** Input usado pelo modal para criar um novo chat. */
export interface ChatInit {
  patientId: string;
  patientName: string;
  consultationId?: string;
  consultationLabel?: string;
  agentId: string;
  folderId?: string | null;
}

export const STORAGE_KEY = 'chat-ia-store:v3';
export const CLEARED_MARKER_KEY = 'chat-ia-cleared:v3';
export const MAX_MESSAGES_PER_CHAT = 200;
export const MAX_CONTENT_LENGTH = 20000;
export const MAX_FOLDERS = 50;
export const DEFAULT_CHAT_TITLE = 'Nova conversa';
export const DEFAULT_FOLDER_NAME = 'Nova pasta';
export const DEFAULT_AGENT_ID = 'clinico-geral';
