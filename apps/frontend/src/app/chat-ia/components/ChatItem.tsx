'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { MoreVertical } from 'lucide-react';
import type { Chat } from '../types';
import RenameInlineInput from './RenameInlineInput';
import { rowFadeIn } from '@/components/home2/motion';

interface Props {
  chat: Chat;
  active: boolean;
  renaming: boolean;
  onSelect: () => void;
  onRename: (newTitle: string) => void;
  onCancelRename: () => void;
  onOpenMenu: (anchor: { x: number; y: number }) => void;
  nested?: boolean;
  index?: number;
}

export default function ChatItem({
  chat,
  active,
  renaming,
  onSelect,
  onRename,
  onCancelRename,
  onOpenMenu,
  nested,
  index = 0,
}: Props) {
  const [hover, setHover] = useState(false);

  return (
    <motion.div
      className={`cia-chat-item ${active ? 'is-active' : ''}`}
      custom={Math.min(index, 14)}
      variants={rowFadeIn}
      initial="hidden"
      animate="show"
      onClick={renaming ? undefined : onSelect}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        padding: '7px 10px',
        paddingLeft: nested ? 22 : 10,
        borderRadius: 6,
        cursor: renaming ? 'text' : 'pointer',
        background: active ? 'rgba(30,58,95,.08)' : 'transparent',
        marginBottom: 1,
        transition: 'background .15s',
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        {renaming ? (
          <RenameInlineInput initialValue={chat.title} onSave={onRename} onCancel={onCancelRename} />
        ) : (
          <span
            style={{
              display: 'block',
              fontSize: 13,
              fontWeight: active ? 600 : 500,
              color: active ? 'var(--c2-primary)' : 'var(--c2-text)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {chat.title}
          </span>
        )}
      </div>

      {!renaming && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            const rect = (e.currentTarget as HTMLButtonElement).getBoundingClientRect();
            onOpenMenu({ x: rect.right - 4, y: rect.bottom + 4 });
          }}
          className="cia-item-menu-btn"
          aria-label="Abrir menu do chat"
          style={{
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            color: 'var(--c2-text-muted)',
            padding: 2,
            borderRadius: 4,
            opacity: hover || active ? 1 : 0,
            transition: 'opacity .15s',
            flexShrink: 0,
          }}
        >
          <MoreVertical size={14} />
        </button>
      )}
    </motion.div>
  );
}
