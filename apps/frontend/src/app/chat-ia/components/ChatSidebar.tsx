'use client';

import { useMemo, useState } from 'react';
import { MessageSquarePlus, FolderPlus, Search, Trash, X as XIcon, Pencil, Trash2, Copy as CopyIcon, FolderInput, Download, MessageSquare as MessageSquareIcon } from 'lucide-react';
import type { Chat, ChatStoreState, Folder } from '../types';
import { MAX_FOLDERS } from '../types';
import ChatItem from './ChatItem';
import FolderItem from './FolderItem';
import ContextMenu, { ContextMenuAction } from './ContextMenu';
import { ConfirmModal } from '@/components/modals/ConfirmModal';

interface Props {
  state: ChatStoreState;
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
  onCreateChat: (folderId?: string | null) => void;
  onCreateFolder: () => string | null;
  onRenameChat: (id: string, title: string) => void;
  onDeleteChat: (id: string) => void;
  onDuplicateChat: (id: string) => void;
  onMoveChatToFolder: (chatId: string, folderId: string | null) => void;
  onRenameFolder: (id: string, name: string) => void;
  onDeleteFolder: (id: string, moveChildrenToRoot: boolean) => void;
  onToggleFolder: (id: string) => void;
  onExportChat: (chat: Chat) => void;
  onClearAll: () => void;
}

function matchesSearch(chat: Chat, term: string): boolean {
  if (!term) return true;
  const needle = term.toLowerCase();
  if (chat.title.toLowerCase().includes(needle)) return true;
  return chat.messages.some((m) => m.content.toLowerCase().includes(needle));
}

export default function ChatSidebar(props: Props) {
  const {
    state,
    activeChatId,
    onSelectChat,
    onCreateChat,
    onCreateFolder,
    onRenameChat,
    onDeleteChat,
    onDuplicateChat,
    onMoveChatToFolder,
    onRenameFolder,
    onDeleteFolder,
    onToggleFolder,
    onExportChat,
    onClearAll,
  } = props;

  const [search, setSearch] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [chatMenu, setChatMenu] = useState<{ chat: Chat; anchor: { x: number; y: number } } | null>(null);
  const [folderMenu, setFolderMenu] = useState<{ folder: Folder; anchor: { x: number; y: number } } | null>(null);
  const [deleteChatId, setDeleteChatId] = useState<string | null>(null);
  const [deleteFolderId, setDeleteFolderId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const filteredChats = useMemo(
    () => state.chats.filter((c) => matchesSearch(c, search.trim())),
    [state.chats, search],
  );

  const sortedFolders = useMemo(
    () => [...state.folders].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
    [state.folders],
  );

  const chatsByFolder = useMemo(() => {
    const map = new Map<string, Chat[]>();
    filteredChats.forEach((c) => {
      const key = c.folderId ?? '__root__';
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(c);
    });
    map.forEach((arr) => {
      arr.sort((a: Chat, b: Chat) => b.updatedAt - a.updatedAt);
    });
    return map;
  }, [filteredChats]);

  const rootChats = chatsByFolder.get('__root__') ?? [];
  const totalCount = state.chats.length + state.folders.length;

  const handleCreateFolder = () => {
    if (state.folders.length >= MAX_FOLDERS) return;
    const f = onCreateFolder();
    if (f) setRenamingId(f);
  };

  const buildChatMenu = (chat: Chat): ContextMenuAction[] => {
    const folderOptions: ContextMenuAction[] = [
      {
        id: 'no-folder',
        label: chat.folderId === null ? '✓ Sem pasta' : 'Sem pasta',
        onClick: () => onMoveChatToFolder(chat.id, null),
      },
      ...sortedFolders.map<ContextMenuAction>((f) => ({
        id: `folder-${f.id}`,
        label: chat.folderId === f.id ? `✓ ${f.name}` : f.name,
        icon: <MessageSquareIcon size={13} />,
        onClick: () => onMoveChatToFolder(chat.id, f.id),
      })),
    ];

    return [
      {
        id: 'rename',
        label: 'Renomear',
        icon: <Pencil size={14} />,
        onClick: () => setRenamingId(chat.id),
      },
      {
        id: 'move',
        label: 'Mover para...',
        icon: <FolderInput size={14} />,
        onClick: () => {},
        submenu: folderOptions,
      },
      {
        id: 'duplicate',
        label: 'Duplicar',
        icon: <CopyIcon size={14} />,
        onClick: () => onDuplicateChat(chat.id),
      },
      {
        id: 'export',
        label: 'Exportar como .txt',
        icon: <Download size={14} />,
        onClick: () => onExportChat(chat),
      },
      { id: 'd1', label: '', onClick: () => {}, divider: true },
      {
        id: 'delete',
        label: 'Excluir',
        icon: <Trash2 size={14} />,
        danger: true,
        onClick: () => setDeleteChatId(chat.id),
      },
    ];
  };

  const buildFolderMenu = (folder: Folder): ContextMenuAction[] => [
    {
      id: 'new-chat-in-folder',
      label: 'Novo chat nesta pasta',
      icon: <MessageSquarePlus size={14} />,
      onClick: () => onCreateChat(folder.id),
    },
    {
      id: 'rename',
      label: 'Renomear',
      icon: <Pencil size={14} />,
      onClick: () => setRenamingId(folder.id),
    },
    { id: 'd1', label: '', onClick: () => {}, divider: true },
    {
      id: 'delete',
      label: 'Excluir pasta',
      icon: <Trash2 size={14} />,
      danger: true,
      onClick: () => setDeleteFolderId(folder.id),
    },
  ];

  const pendingDeleteChat = deleteChatId ? state.chats.find((c) => c.id === deleteChatId) : null;
  const pendingDeleteFolder = deleteFolderId ? state.folders.find((f) => f.id === deleteFolderId) : null;

  return (
    <aside className="cia-sidebar">
      <div className="cia-sidebar-top">
        <div className="cia-tag is-primary" style={{ marginBottom: 10 }}>
          <MessageSquarePlus size={10} /> Biblioteca
        </div>
        <button
          className="cia-btn cia-btn-primary"
          onClick={() => onCreateChat(null)}
          style={{ width: '100%', justifyContent: 'center' }}
          type="button"
        >
          <MessageSquarePlus size={15} /> Novo chat
        </button>
        <button
          className="cia-btn cia-btn-ghost cia-btn-sm"
          onClick={handleCreateFolder}
          disabled={state.folders.length >= MAX_FOLDERS}
          title={state.folders.length >= MAX_FOLDERS ? `Limite de ${MAX_FOLDERS} pastas atingido` : 'Nova pasta'}
          style={{ width: '100%', justifyContent: 'flex-start', marginTop: 4 }}
          type="button"
        >
          <FolderPlus size={13} /> Nova pasta
        </button>
      </div>

      <div className="cia-divider-soft" style={{ margin: '0 1rem' }} />

      <div className="cia-sidebar-search">
        <Search size={14} style={{ color: 'var(--cia-text-muted)', flexShrink: 0 }} />
        <input
          type="text"
          placeholder="Buscar..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            flex: 1,
            border: 'none',
            background: 'transparent',
            outline: 'none',
            fontSize: 13,
            color: 'var(--c2-text)',
          }}
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            aria-label="Limpar busca"
            style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--c2-text-muted)', padding: 2 }}
          >
            <XIcon size={12} />
          </button>
        )}
      </div>

      <div className="cia-sidebar-list">
        {totalCount === 0 && (
          <div style={{
            fontSize: 12,
            color: 'var(--c2-text-muted)',
            padding: '16px 8px',
            textAlign: 'center',
            border: '1px dashed var(--c2-border)',
            borderRadius: 8,
            marginTop: 8,
          }}>
            Nenhuma conversa ainda. Clique em <strong>+ Novo chat</strong> para começar.
          </div>
        )}

        {sortedFolders.map((folder) => {
          const childChats = chatsByFolder.get(folder.id) ?? [];
          return (
            <FolderItem
              key={folder.id}
              folder={folder}
              renaming={renamingId === folder.id}
              onToggle={() => onToggleFolder(folder.id)}
              onRename={(name) => {
                onRenameFolder(folder.id, name);
                setRenamingId(null);
              }}
              onCancelRename={() => setRenamingId(null)}
              onOpenMenu={(anchor) => setFolderMenu({ folder, anchor })}
            >
              {childChats.map((chat, idx) => (
                <ChatItem
                  key={chat.id}
                  chat={chat}
                  active={chat.id === activeChatId}
                  renaming={renamingId === chat.id}
                  onSelect={() => onSelectChat(chat.id)}
                  onRename={(title) => {
                    onRenameChat(chat.id, title);
                    setRenamingId(null);
                  }}
                  onCancelRename={() => setRenamingId(null)}
                  onOpenMenu={(anchor) => setChatMenu({ chat, anchor })}
                  nested
                  index={idx}
                />
              ))}
            </FolderItem>
          );
        })}

        {rootChats.length > 0 && sortedFolders.length > 0 && (
          <div style={{ height: 8 }} />
        )}
        {rootChats.map((chat, idx) => (
          <ChatItem
            key={chat.id}
            chat={chat}
            active={chat.id === activeChatId}
            renaming={renamingId === chat.id}
            onSelect={() => onSelectChat(chat.id)}
            onRename={(title) => {
              onRenameChat(chat.id, title);
              setRenamingId(null);
            }}
            onCancelRename={() => setRenamingId(null)}
            onOpenMenu={(anchor) => setChatMenu({ chat, anchor })}
            index={idx}
          />
        ))}
      </div>

      {totalCount > 0 && (
        <div className="cia-sidebar-footer">
          <button
            onClick={() => setConfirmClearAll(true)}
            className="cia-clear-all-btn"
            type="button"
            aria-label="Limpar histórico"
          >
            <Trash size={13} /> Limpar histórico
          </button>
        </div>
      )}

      <ContextMenu
        anchor={chatMenu?.anchor ?? null}
        actions={chatMenu ? buildChatMenu(chatMenu.chat) : []}
        onClose={() => setChatMenu(null)}
      />
      <ContextMenu
        anchor={folderMenu?.anchor ?? null}
        actions={folderMenu ? buildFolderMenu(folderMenu.folder) : []}
        onClose={() => setFolderMenu(null)}
      />

      <ConfirmModal
        isOpen={!!pendingDeleteChat}
        title="Excluir conversa?"
        message={`"${pendingDeleteChat?.title ?? ''}" será removida. Esta ação não pode ser desfeita.`}
        confirmText="Excluir"
        cancelText="Cancelar"
        variant="danger"
        onConfirm={() => {
          if (pendingDeleteChat) onDeleteChat(pendingDeleteChat.id);
        }}
        onClose={() => setDeleteChatId(null)}
      />

      <ConfirmModal
        isOpen={!!pendingDeleteFolder}
        title="Excluir pasta?"
        message={`Os chats dentro de "${pendingDeleteFolder?.name ?? ''}" serão movidos para fora da pasta. Esta ação não pode ser desfeita.`}
        confirmText="Excluir pasta"
        cancelText="Cancelar"
        variant="warning"
        onConfirm={() => {
          if (pendingDeleteFolder) onDeleteFolder(pendingDeleteFolder.id, true);
        }}
        onClose={() => setDeleteFolderId(null)}
      />

      <ConfirmModal
        isOpen={confirmClearAll}
        title="Limpar todo o histórico?"
        message="Todas as conversas e pastas serão apagadas. Esta ação não pode ser desfeita."
        confirmText="Limpar tudo"
        cancelText="Cancelar"
        variant="danger"
        onConfirm={onClearAll}
        onClose={() => setConfirmClearAll(false)}
      />
    </aside>
  );
}
