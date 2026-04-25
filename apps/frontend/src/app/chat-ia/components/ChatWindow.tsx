'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  MoreVertical,
  ChevronDown,
  User as UserIcon,
  Calendar,
  ChevronDown as ChevronDownIcon,
  ExternalLink,
  Pencil,
  Trash2,
  Copy as CopyIcon,
  Download,
  Check,
} from 'lucide-react';
import type { Chat, Message } from '../types';
import MessageBubble from './MessageBubble';
import ChatInput from './ChatInput';
import EmptyState from './EmptyState';
import RenameInlineInput from './RenameInlineInput';
import ContextMenu, { ContextMenuAction } from './ContextMenu';
import AgentIcon from './AgentIcon';
import { AGENTS, getAgentById } from '../data/agents';
import { formatFullDateTime } from '../utils/formatRelativeTime';
import { useAIMock } from '../hooks/useAIMock';
import { ConfirmModal } from '@/components/modals/ConfirmModal';

interface Props {
  chat: Chat;
  onRenameChat: (title: string) => void;
  onDeleteChat: () => void;
  onDuplicateChat: () => void;
  onExportChat: () => void;
  onUpdateAgent: (agentId: string) => void;
  onAppendMessage: (message: Omit<Message, 'id' | 'createdAt'>) => string;
  onUpdateMessage: (messageId: string, patch: Partial<Message>) => void;
}

export default function ChatWindow({
  chat,
  onRenameChat,
  onDeleteChat,
  onDuplicateChat,
  onExportChat,
  onUpdateAgent,
  onAppendMessage,
  onUpdateMessage,
}: Props) {
  const [input, setInput] = useState('');
  const [renaming, setRenaming] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<{ x: number; y: number } | null>(null);
  const [agentMenuAnchor, setAgentMenuAnchor] = useState<{ x: number; y: number } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const streamingIdRef = useRef<string | null>(null);
  const streamingContentRef = useRef<string>('');
  const onUpdateMessageRef = useRef(onUpdateMessage);
  const mountedRef = useRef(true);

  const currentAgent = useMemo(() => getAgentById(chat.agentId), [chat.agentId]);

  useEffect(() => {
    onUpdateMessageRef.current = onUpdateMessage;
  }, [onUpdateMessage]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const handleChunk = (chunk: string) => {
    const id = streamingIdRef.current;
    if (!id || !mountedRef.current) return;
    streamingContentRef.current += chunk;
    onUpdateMessageRef.current(id, { content: streamingContentRef.current });
  };

  const handleDone = () => {
    const id = streamingIdRef.current;
    if (id && mountedRef.current) onUpdateMessageRef.current(id, { status: 'done' });
    streamingIdRef.current = null;
    streamingContentRef.current = '';
    if (mountedRef.current) setStreamingMessageId(null);
  };

  const handleError = (err: unknown) => {
    const id = streamingIdRef.current;
    if (id && mountedRef.current) {
      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      onUpdateMessageRef.current(id, { status: isAbort ? 'done' : 'error' });
    }
    streamingIdRef.current = null;
    streamingContentRef.current = '';
    if (mountedRef.current) setStreamingMessageId(null);
  };

  const { isTyping, sendMessage, cancel } = useAIMock({
    onChunk: handleChunk,
    onDone: handleDone,
    onError: handleError,
  });

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat.messages, isTyping]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const handler = () => {
      const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 200;
      setShowScrollBtn(!atBottom);
    };
    el.addEventListener('scroll', handler);
    return () => el.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => {
    setInput('');
    setRenaming(false);
    streamingIdRef.current = null;
    streamingContentRef.current = '';
    setStreamingMessageId(null);
  }, [chat.id]);

  const handleSend = (override?: string) => {
    const prompt = (override ?? input).trim();
    if (!prompt || isTyping) return;

    onAppendMessage({ role: 'user', content: prompt, status: 'done' });
    const assistantId = onAppendMessage({
      role: 'assistant',
      content: '',
      status: 'streaming',
      agentId: currentAgent.id,
    });
    streamingIdRef.current = assistantId;
    streamingContentRef.current = '';
    setStreamingMessageId(assistantId);
    setInput('');

    sendMessage(prompt, chat.messages, {
      patient: chat.patientId ? { id: chat.patientId, name: chat.patientName } : undefined,
      consultation:
        chat.consultationId && chat.consultationLabel
          ? { id: chat.consultationId, label: chat.consultationLabel }
          : undefined,
      agent: currentAgent,
    });
  };

  const handleRetry = () => {
    const lastUser = [...chat.messages].reverse().find((m) => m.role === 'user');
    if (!lastUser) return;

    const lastMessage = chat.messages[chat.messages.length - 1];
    if (lastMessage && lastMessage.role === 'assistant' && lastMessage.status === 'error') {
      onUpdateMessage(lastMessage.id, { status: 'streaming', content: '', agentId: currentAgent.id });
      streamingIdRef.current = lastMessage.id;
      streamingContentRef.current = '';
      setStreamingMessageId(lastMessage.id);
      sendMessage(lastUser.content, chat.messages, {
        patient: chat.patientId ? { id: chat.patientId, name: chat.patientName } : undefined,
        consultation:
          chat.consultationId && chat.consultationLabel
            ? { id: chat.consultationId, label: chat.consultationLabel }
            : undefined,
        agent: currentAgent,
      });
    }
  };

  const handleSwitchAgent = (newAgentId: string) => {
    if (newAgentId === chat.agentId) return;
    const newAgent = getAgentById(newAgentId);
    onUpdateAgent(newAgentId);
    onAppendMessage({
      role: 'system',
      content: `_Agente alterado para **${newAgent.name}**_`,
      status: 'done',
    });
  };

  const menuActions: ContextMenuAction[] = [
    { id: 'rename', label: 'Renomear', icon: <Pencil size={14} />, onClick: () => setRenaming(true) },
    { id: 'duplicate', label: 'Duplicar', icon: <CopyIcon size={14} />, onClick: onDuplicateChat },
    { id: 'export', label: 'Exportar como .txt', icon: <Download size={14} />, onClick: onExportChat },
    { id: 'd1', label: '', onClick: () => {}, divider: true },
    {
      id: 'delete',
      label: 'Excluir',
      icon: <Trash2 size={14} />,
      danger: true,
      onClick: () => setConfirmDelete(true),
    },
  ];

  const agentMenuActions: ContextMenuAction[] = AGENTS.map((a) => ({
    id: a.id,
    label: a.id === chat.agentId ? `✓ ${a.name}` : a.name,
    icon: <AgentIcon icon={a.icon} size={14} color={a.accent} />,
    onClick: () => handleSwitchAgent(a.id),
  }));

  return (
    <section className="cia-main">
      <header className="cia-main-header">
        <div className="cia-main-header-inner">
          <div style={{ flex: 1, minWidth: 0 }}>
            {renaming ? (
              <RenameInlineInput
                initialValue={chat.title}
                onSave={(v) => {
                  onRenameChat(v);
                  setRenaming(false);
                }}
                onCancel={() => setRenaming(false)}
                style={{ fontSize: 15, fontWeight: 600 }}
              />
            ) : (
              <h1
                onClick={() => setRenaming(true)}
                title="Clique para renomear"
                style={{
                  margin: 0,
                  fontSize: 15,
                  fontWeight: 600,
                  color: 'var(--c2-text)',
                  cursor: 'text',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {chat.title}
              </h1>
            )}
          </div>

          <button
            onClick={(e) => {
              const rect = (e.currentTarget as HTMLButtonElement).getBoundingClientRect();
              setMenuAnchor({ x: rect.right - 4, y: rect.bottom + 4 });
            }}
            aria-label="Menu do chat"
            style={{
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              color: 'var(--c2-text-muted)',
              padding: 6,
              borderRadius: 6,
            }}
          >
            <MoreVertical size={16} />
          </button>
        </div>
      </header>

      <div ref={scrollRef} className="cia-messages-area">
        {chat.messages.length === 0 && !isTyping ? (
          <EmptyState variant="new-chat" onPickSuggestion={(p) => { setInput(p); handleSend(p); }} />
        ) : (
          <div className="cia-messages-list">
            {chat.messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                fallbackAgentId={chat.agentId}
                onRetry={msg.status === 'error' ? handleRetry : undefined}
              />
            ))}
            {isTyping && streamingMessageId === null && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 44px', color: 'var(--c2-text-muted)', fontSize: 12 }}>
                <span className="cia-dots"><span /><span /><span /></span>
              </div>
            )}
            <div ref={endRef} />
          </div>
        )}

        {showScrollBtn && (
          <button
            onClick={() => endRef.current?.scrollIntoView({ behavior: 'smooth' })}
            aria-label="Ir ao final"
            className="cia-scroll-to-bottom"
          >
            <ChevronDown size={16} />
          </button>
        )}
      </div>

      <ChatInput
        value={input}
        onChange={setInput}
        onSend={(override) => handleSend(override)}
        onCancel={cancel}
        isTyping={isTyping}
        autoFocus
        contextChips={
          <>
            <span className="cia-context-chip">
              <UserIcon size={11} />
              {chat.patientName || 'Paciente'}
            </span>
            {chat.consultationLabel && (
              <span className="cia-context-chip">
                <Calendar size={11} />
                {chat.consultationLabel}
              </span>
            )}
            <button
              type="button"
              className="cia-context-chip cia-context-chip-agent"
              onClick={(e) => {
                const rect = (e.currentTarget as HTMLButtonElement).getBoundingClientRect();
                setAgentMenuAnchor({ x: rect.left, y: rect.top - 8 });
              }}
              style={
                currentAgent.accent
                  ? { color: currentAgent.accent, borderColor: `${currentAgent.accent}40`, background: `${currentAgent.accent}0a` }
                  : undefined
              }
              title="Trocar agente"
            >
              <AgentIcon icon={currentAgent.icon} size={11} />
              {currentAgent.name}
              <ChevronDownIcon size={10} style={{ opacity: 0.5 }} />
            </button>
          </>
        }
      />

      <ContextMenu anchor={menuAnchor} actions={menuActions} onClose={() => setMenuAnchor(null)} />
      <ContextMenu
        anchor={agentMenuAnchor}
        actions={agentMenuActions}
        onClose={() => setAgentMenuAnchor(null)}
      />
      <ConfirmModal
        isOpen={confirmDelete}
        title="Excluir conversa?"
        message={`"${chat.title}" será removida. Esta ação não pode ser desfeita.`}
        confirmText="Excluir"
        cancelText="Cancelar"
        variant="danger"
        onConfirm={onDeleteChat}
        onClose={() => setConfirmDelete(false)}
      />
    </section>
  );
}
