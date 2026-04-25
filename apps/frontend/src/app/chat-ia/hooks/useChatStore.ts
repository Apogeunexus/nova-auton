'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { makeId } from '../../consultas-2/types/analysisTemplates';
import { SEED_STATE } from '../data/seed';
import {
  Chat,
  ChatInit,
  ChatStoreState,
  CLEARED_MARKER_KEY,
  DEFAULT_AGENT_ID,
  DEFAULT_CHAT_TITLE,
  DEFAULT_FOLDER_NAME,
  Folder,
  MAX_CONTENT_LENGTH,
  MAX_FOLDERS,
  MAX_MESSAGES_PER_CHAT,
  Message,
  STORAGE_KEY,
} from '../types';

const emptyState: ChatStoreState = { folders: [], chats: [], activeChatId: null };

function loadFromStorage(): ChatStoreState {
  if (typeof window === 'undefined') return emptyState;
  try {
    const userCleared = window.localStorage.getItem(CLEARED_MARKER_KEY) === '1';
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // Primeira visita — carrega seed (a menos que o usuário tenha limpado explicitamente).
      return userCleared ? emptyState : { ...SEED_STATE };
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return userCleared ? emptyState : { ...SEED_STATE };
    }
    const hasContent =
      (Array.isArray(parsed.folders) && parsed.folders.length > 0) ||
      (Array.isArray(parsed.chats) && parsed.chats.length > 0);
    // Storage existe mas está vazio e usuário não limpou — repopula com seed.
    if (!hasContent && !userCleared) {
      return { ...SEED_STATE };
    }
    // Valida shape v3 — chats sem patientId são dados antigos: ignora e reseeda.
    const chatsRaw: unknown[] = Array.isArray(parsed.chats) ? parsed.chats : [];
    const allV3 = chatsRaw.every(
      (c): c is Chat => !!c && typeof (c as Chat).patientId === 'string' && typeof (c as Chat).agentId === 'string',
    );
    if (chatsRaw.length > 0 && !allV3 && !userCleared) {
      return { ...SEED_STATE };
    }
    return {
      folders: Array.isArray(parsed.folders) ? parsed.folders : [],
      chats: chatsRaw as Chat[],
      activeChatId: typeof parsed.activeChatId === 'string' ? parsed.activeChatId : null,
    };
  } catch {
    return { ...SEED_STATE };
  }
}

function persistToStorage(state: ChatStoreState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('chat-ia persist failed', err);
  }
}

function titleFromContent(content: string): string {
  const trimmed = content.trim().replace(/\s+/g, ' ');
  if (trimmed.length <= 40) return trimmed;
  return trimmed.slice(0, 40) + '…';
}

export function useChatStore() {
  const [state, setState] = useState<ChatStoreState>(emptyState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(loadFromStorage());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    persistToStorage(state);
  }, [state, hydrated]);

  // ─── CHATS ──────────────────────────────────────────────
  const createChat = useCallback((init: ChatInit): Chat => {
    const now = Date.now();
    const chat: Chat = {
      id: makeId(),
      title: DEFAULT_CHAT_TITLE,
      folderId: init.folderId ?? null,
      messages: [],
      createdAt: now,
      updatedAt: now,
      patientId: init.patientId,
      patientName: init.patientName,
      consultationId: init.consultationId,
      consultationLabel: init.consultationLabel,
      agentId: init.agentId || DEFAULT_AGENT_ID,
    };
    setState(prev => ({
      ...prev,
      chats: [chat, ...prev.chats],
      activeChatId: chat.id,
    }));
    return chat;
  }, []);

  const updateChatAgent = useCallback((chatId: string, agentId: string) => {
    setState(prev => ({
      ...prev,
      // Não atualiza updatedAt — troca de agente não deve subir o chat na lista.
      chats: prev.chats.map(c => (c.id === chatId ? { ...c, agentId } : c)),
    }));
  }, []);

  const renameChat = useCallback((id: string, title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setState(prev => ({
      ...prev,
      chats: prev.chats.map(c => (c.id === id ? { ...c, title: trimmed, updatedAt: Date.now() } : c)),
    }));
  }, []);

  const deleteChat = useCallback((id: string) => {
    setState(prev => {
      const chats = prev.chats.filter(c => c.id !== id);
      let activeChatId = prev.activeChatId;
      if (activeChatId === id) {
        const next = chats.slice().sort((a, b) => b.updatedAt - a.updatedAt)[0];
        activeChatId = next ? next.id : null;
      }
      return { ...prev, chats, activeChatId };
    });
  }, []);

  const duplicateChat = useCallback((id: string) => {
    setState(prev => {
      const src = prev.chats.find(c => c.id === id);
      if (!src) return prev;
      // Evita duplicação em Strict Mode: se o mesmo ID já foi inserido, retorna.
      const now = Date.now();
      const newChatId = makeId();
      // Checa se um duplicado idêntico já existe no topo (efeito do Strict Mode)
      if (prev.chats[0]?.title === `${src.title} (cópia)` && now - prev.chats[0].createdAt < 50) {
        return prev;
      }
      const copy: Chat = {
        ...src,
        id: newChatId,
        title: `${src.title} (cópia)`,
        messages: src.messages.map((m, i) => ({ ...m, id: `${newChatId}-m${i}` })),
        createdAt: now,
        updatedAt: now,
      };
      return { ...prev, chats: [copy, ...prev.chats], activeChatId: copy.id };
    });
  }, []);

  const moveChatToFolder = useCallback((chatId: string, folderId: string | null) => {
    setState(prev => ({
      ...prev,
      chats: prev.chats.map(c => (c.id === chatId ? { ...c, folderId, updatedAt: Date.now() } : c)),
    }));
  }, []);

  const setActiveChat = useCallback((id: string | null) => {
    setState(prev => ({ ...prev, activeChatId: id }));
  }, []);

  // ─── MENSAGENS ──────────────────────────────────────────
  const appendMessage = useCallback((chatId: string, message: Omit<Message, 'id' | 'createdAt'> & { id?: string; createdAt?: number }): string => {
    const finalId = message.id ?? makeId();
    const finalCreatedAt = message.createdAt ?? Date.now();
    const fullMessage: Message = {
      id: finalId,
      role: message.role,
      content: (message.content ?? '').slice(0, MAX_CONTENT_LENGTH),
      createdAt: finalCreatedAt,
      status: message.status,
      agentId: message.agentId,
    };

    setState(prev => ({
      ...prev,
      chats: prev.chats.map(c => {
        if (c.id !== chatId) return c;
        const nextMessages = [...c.messages, fullMessage].slice(-MAX_MESSAGES_PER_CHAT);
        let nextTitle = c.title;
        if (c.title === DEFAULT_CHAT_TITLE && fullMessage.role === 'user' && fullMessage.content.trim()) {
          nextTitle = titleFromContent(fullMessage.content);
        }
        return { ...c, messages: nextMessages, title: nextTitle, updatedAt: Date.now() };
      }),
    }));

    return finalId;
  }, []);

  const updateMessage = useCallback((chatId: string, messageId: string, patch: Partial<Message>) => {
    setState(prev => ({
      ...prev,
      chats: prev.chats.map(c => {
        if (c.id !== chatId) return c;
        return {
          ...c,
          messages: c.messages.map(m => (m.id === messageId ? { ...m, ...patch } : m)),
          updatedAt: Date.now(),
        };
      }),
    }));
  }, []);

  // ─── PASTAS ─────────────────────────────────────────────
  const createFolder = useCallback((name?: string): Folder | null => {
    const now = Date.now();
    const folder: Folder = {
      id: makeId(),
      name: (name || DEFAULT_FOLDER_NAME).trim() || DEFAULT_FOLDER_NAME,
      expanded: true,
      createdAt: now,
    };
    let accepted = false;
    setState(prev => {
      if (prev.folders.length >= MAX_FOLDERS) return prev;
      accepted = true;
      // Evita duplicação em Strict Mode (updater chamado 2x)
      if (prev.folders.some(f => f.id === folder.id)) return prev;
      return { ...prev, folders: [...prev.folders, folder] };
    });
    return accepted ? folder : null;
  }, []);

  const renameFolder = useCallback((id: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setState(prev => ({
      ...prev,
      folders: prev.folders.map(f => (f.id === id ? { ...f, name: trimmed } : f)),
    }));
  }, []);

  const deleteFolder = useCallback((id: string, moveChildrenToRoot = true) => {
    setState(prev => {
      const folders = prev.folders.filter(f => f.id !== id);
      const chats = moveChildrenToRoot
        ? prev.chats.map(c => (c.folderId === id ? { ...c, folderId: null } : c))
        : prev.chats.filter(c => c.folderId !== id);
      let activeChatId = prev.activeChatId;
      if (!moveChildrenToRoot && activeChatId) {
        const stillExists = chats.some(c => c.id === activeChatId);
        if (!stillExists) {
          const next = chats.slice().sort((a, b) => b.updatedAt - a.updatedAt)[0];
          activeChatId = next ? next.id : null;
        }
      }
      return { ...prev, folders, chats, activeChatId };
    });
  }, []);

  const toggleFolder = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      folders: prev.folders.map(f => (f.id === id ? { ...f, expanded: !f.expanded } : f)),
    }));
  }, []);

  const clearAll = useCallback(() => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(CLEARED_MARKER_KEY, '1');
      } catch {
        /* ignore */
      }
    }
    setState(emptyState);
  }, []);

  const activeChat = useMemo(
    () => state.chats.find(c => c.id === state.activeChatId) ?? null,
    [state.chats, state.activeChatId],
  );

  return {
    state,
    hydrated,
    activeChat,
    createChat,
    updateChatAgent,
    renameChat,
    deleteChat,
    duplicateChat,
    moveChatToFolder,
    setActiveChat,
    appendMessage,
    updateMessage,
    createFolder,
    renameFolder,
    deleteFolder,
    toggleFolder,
    clearAll,
  };
}

export type UseChatStoreReturn = ReturnType<typeof useChatStore>;
