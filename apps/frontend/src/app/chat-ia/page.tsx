'use client';

import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Menu, X as XIcon } from 'lucide-react';
import ChatSidebar from './components/ChatSidebar';
import ChatWindow from './components/ChatWindow';
import EmptyState from './components/EmptyState';
import NewChatModal from './components/NewChatModal';
import { useChatStore } from './hooks/useChatStore';
import { getAgentById } from './data/agents';
import type { Chat, ChatInit } from './types';
import { formatFullDateTime } from './utils/formatRelativeTime';
import { staggerContainer } from '@/components/home2/motion';
import '../(dashboard)/dashboard-2/tokens.css';
import '../(dashboard)/dashboard-2/home2.css';
import './chat-ia.css';

function exportChatAsTxt(chat: Chat) {
  const agent = getAgentById(chat.agentId);
  const lines: string[] = [];
  lines.push(`# ${chat.title}`);
  lines.push(`Paciente: ${chat.patientName || '—'}`);
  if (chat.consultationLabel) lines.push(`Consulta: ${chat.consultationLabel}`);
  lines.push(`Agente: ${agent.name}`);
  lines.push(`Criado em: ${formatFullDateTime(chat.createdAt)}`);
  lines.push(`Atualizado em: ${formatFullDateTime(chat.updatedAt)}`);
  lines.push('');
  for (const m of chat.messages) {
    const role =
      m.role === 'user' ? 'Você' : m.role === 'system' ? 'Sistema' : 'Assistente IA';
    lines.push(`— ${role} (${formatFullDateTime(m.createdAt)}) —`);
    lines.push(m.content);
    lines.push('');
  }
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const safeName = chat.title.replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '_') || 'chat';
  a.download = `${safeName}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function ChatIAPage() {
  const store = useChatStore();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [newChatFolderId, setNewChatFolderId] = useState<string | null>(null);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);

  const requestNewChat = useCallback((folderId: string | null = null, prompt?: string) => {
    setNewChatFolderId(folderId);
    setPendingPrompt(prompt ?? null);
    setNewChatOpen(true);
  }, []);

  const handleConfirmNewChat = useCallback(
    (init: ChatInit) => {
      const created = store.createChat({ ...init, folderId: newChatFolderId });
      setNewChatOpen(false);
      setMobileSidebarOpen(false);
      if (pendingPrompt && created) {
        store.appendMessage(created.id, { role: 'user', content: pendingPrompt, status: 'done' });
      }
      setPendingPrompt(null);
    },
    [newChatFolderId, pendingPrompt, store],
  );

  // Atalhos de teclado globais
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA';
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        if (!newChatOpen) requestNewChat(null);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !inInput) {
        e.preventDefault();
        const searchEl = document.querySelector<HTMLInputElement>('.cia-sidebar-search input');
        searchEl?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [newChatOpen, requestNewChat]);

  const handleSelectChat = useCallback(
    (id: string) => {
      store.setActiveChat(store.state.activeChatId === id ? null : id);
      setMobileSidebarOpen(false);
    },
    [store],
  );

  const handleExport = useCallback((chat: Chat) => {
    exportChatAsTxt(chat);
  }, []);

  if (!store.hydrated) {
    return (
      <div className="cia-page">
        <aside className="cia-sidebar" />
        <section className="cia-main" />
      </div>
    );
  }

  const { state, activeChat } = store;
  const hasAnyData = state.chats.length > 0 || state.folders.length > 0;

  return (
    <motion.div
      className={`cia-page ${mobileSidebarOpen ? 'sidebar-open' : ''}`}
      variants={staggerContainer}
      initial="hidden"
      animate="show"
    >
      <button
        className="cia-mobile-toggle"
        onClick={() => setMobileSidebarOpen((v) => !v)}
        aria-label={mobileSidebarOpen ? 'Fechar menu' : 'Abrir menu'}
      >
        {mobileSidebarOpen ? <XIcon size={18} /> : <Menu size={18} />}
      </button>

      <ChatSidebar
        state={state}
        activeChatId={state.activeChatId}
        onSelectChat={handleSelectChat}
        onCreateChat={(folderId) => requestNewChat(folderId ?? null)}
        onCreateFolder={() => {
          const f = store.createFolder();
          return f?.id ?? null;
        }}
        onRenameChat={store.renameChat}
        onDeleteChat={store.deleteChat}
        onDuplicateChat={store.duplicateChat}
        onMoveChatToFolder={store.moveChatToFolder}
        onRenameFolder={store.renameFolder}
        onDeleteFolder={store.deleteFolder}
        onToggleFolder={store.toggleFolder}
        onExportChat={handleExport}
        onClearAll={store.clearAll}
      />

      <div className="cia-main-wrap">
        {activeChat ? (
          <ChatWindow
            key={activeChat.id}
            chat={activeChat}
            onRenameChat={(title) => store.renameChat(activeChat.id, title)}
            onDeleteChat={() => store.deleteChat(activeChat.id)}
            onDuplicateChat={() => store.duplicateChat(activeChat.id)}
            onExportChat={() => handleExport(activeChat)}
            onUpdateAgent={(agentId) => store.updateChatAgent(activeChat.id, agentId)}
            onAppendMessage={(msg) => store.appendMessage(activeChat.id, msg)}
            onUpdateMessage={(id, patch) => store.updateMessage(activeChat.id, id, patch)}
          />
        ) : hasAnyData ? (
          <section className="cia-main">
            <EmptyState variant="no-selection" onCreateChat={() => requestNewChat(null)} />
          </section>
        ) : (
          <section className="cia-main">
            <EmptyState
              variant="no-chats"
              onCreateChat={() => requestNewChat(null)}
              onPickSuggestion={(prompt) => requestNewChat(null, prompt)}
            />
          </section>
        )}
      </div>

      <NewChatModal
        open={newChatOpen}
        folderId={newChatFolderId}
        onClose={() => {
          setNewChatOpen(false);
          setPendingPrompt(null);
        }}
        onCreate={handleConfirmNewChat}
      />
    </motion.div>
  );
}
