'use client';

import { useState } from 'react';
import { Folder, FolderOpen, MoreVertical, ChevronRight, ChevronDown } from 'lucide-react';
import type { Folder as FolderType } from '../types';
import RenameInlineInput from './RenameInlineInput';

interface Props {
  folder: FolderType;
  renaming: boolean;
  onToggle: () => void;
  onRename: (newName: string) => void;
  onCancelRename: () => void;
  onOpenMenu: (anchor: { x: number; y: number }) => void;
  children: React.ReactNode;
}

export default function FolderItem({
  folder,
  renaming,
  onToggle,
  onRename,
  onCancelRename,
  onOpenMenu,
  children,
}: Props) {
  const [hover, setHover] = useState(false);
  const expanded = folder.expanded ?? false;

  return (
    <div className="cia-folder" style={{ marginBottom: 2 }}>
      <div
        className="cia-folder-header"
        onClick={renaming ? undefined : onToggle}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '7px 10px',
          borderRadius: 6,
          cursor: renaming ? 'text' : 'pointer',
          background: 'transparent',
          transition: 'background .15s',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', color: 'var(--c2-text-muted)' }}>
          {expanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
        </span>
        {expanded ? (
          <FolderOpen size={13} style={{ color: 'var(--c2-text-muted)', flexShrink: 0 }} />
        ) : (
          <Folder size={13} style={{ color: 'var(--c2-text-muted)', flexShrink: 0 }} />
        )}

        <div style={{ flex: 1, minWidth: 0 }}>
          {renaming ? (
            <RenameInlineInput initialValue={folder.name} onSave={onRename} onCancel={onCancelRename} />
          ) : (
            <span
              style={{
                display: 'block',
                fontSize: 13,
                fontWeight: 600,
                color: 'var(--c2-text)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {folder.name}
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
            aria-label="Abrir menu da pasta"
            style={{
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              color: 'var(--c2-text-muted)',
              padding: 2,
              borderRadius: 4,
              opacity: hover ? 1 : 0,
              transition: 'opacity .15s',
              flexShrink: 0,
            }}
          >
            <MoreVertical size={14} />
          </button>
        )}
      </div>

      {expanded && <div className="cia-folder-children">{children}</div>}
    </div>
  );
}
