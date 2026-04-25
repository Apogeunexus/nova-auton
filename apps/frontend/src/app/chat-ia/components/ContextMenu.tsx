'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';

export interface ContextMenuAction {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
  divider?: boolean;
  submenu?: ContextMenuAction[];
}

interface Props {
  anchor: { x: number; y: number } | null;
  actions: ContextMenuAction[];
  onClose: () => void;
}

export default function ContextMenu({ anchor, actions, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [submenuOpen, setSubmenuOpen] = useState<string | null>(null);

  useEffect(() => {
    if (!anchor) return;
    const handle = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', handle);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handle);
      document.removeEventListener('keydown', handleKey);
    };
  }, [anchor, onClose]);

  if (!anchor || typeof document === 'undefined') return null;

  // Clamp position into viewport
  const maxLeft = typeof window !== 'undefined' ? window.innerWidth - 220 : anchor.x;
  const maxTop = typeof window !== 'undefined' ? window.innerHeight - (actions.length * 36 + 12) : anchor.y;
  const left = Math.min(anchor.x, Math.max(8, maxLeft));
  const top = Math.min(anchor.y, Math.max(8, maxTop));

  return createPortal(
    <motion.div
      ref={ref}
      role="menu"
      initial={{ opacity: 0, y: 6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
      style={{
        position: 'fixed',
        top,
        left,
        minWidth: 200,
        background: 'var(--c2-surface, #fff)',
        border: '1px solid var(--c2-border, #c4d9e5)',
        borderRadius: 10,
        boxShadow: '0 8px 24px rgba(0,0,0,.15)',
        padding: '4px',
        zIndex: 10000,
        fontSize: 13,
        color: 'var(--c2-text, #1a1a1a)',
        transformOrigin: 'top left',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {actions.map((action, idx) => {
        if (action.divider) {
          return (
            <div
              key={`div-${idx}`}
              style={{ height: 1, background: 'var(--c2-border, #c4d9e5)', margin: '4px 2px' }}
            />
          );
        }
        const hasSub = !!action.submenu && action.submenu.length > 0;
        const isOpen = submenuOpen === action.id;
        return (
          <div
            key={action.id}
            role="menuitem"
            onClick={() => {
              if (hasSub) {
                setSubmenuOpen(isOpen ? null : action.id);
                return;
              }
              action.onClick();
              onClose();
            }}
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '7px 10px',
              borderRadius: 6,
              cursor: 'pointer',
              color: action.danger ? '#dc2626' : 'var(--c2-text, #1a1a1a)',
              background: isOpen ? 'rgba(30,58,95,.06)' : 'transparent',
              transition: 'background .15s',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLDivElement).style.background = 'rgba(30,58,95,.08)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLDivElement).style.background = isOpen ? 'rgba(30,58,95,.06)' : 'transparent';
            }}
          >
            {action.icon && (
              <span style={{ display: 'inline-flex', alignItems: 'center', color: action.danger ? '#dc2626' : 'var(--c2-text-muted, #5b5b5b)' }}>
                {action.icon}
              </span>
            )}
            <span style={{ flex: 1 }}>{action.label}</span>
            {hasSub && <span style={{ fontSize: 11, color: 'var(--c2-text-muted)' }}>▸</span>}

            {hasSub && isOpen && (
              <div
                style={{
                  position: 'absolute',
                  left: '100%',
                  top: -4,
                  marginLeft: 4,
                  minWidth: 200,
                  background: 'var(--c2-surface, #fff)',
                  border: '1px solid var(--c2-border, #c4d9e5)',
                  borderRadius: 10,
                  boxShadow: '0 8px 24px rgba(0,0,0,.15)',
                  padding: '4px',
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {action.submenu!.map((sub) => (
                  <div
                    key={sub.id}
                    role="menuitem"
                    onClick={() => {
                      sub.onClick();
                      onClose();
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '7px 10px',
                      borderRadius: 6,
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLDivElement).style.background = 'rgba(30,58,95,.08)';
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLDivElement).style.background = 'transparent';
                    }}
                  >
                    {sub.icon && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', color: 'var(--c2-text-muted, #5b5b5b)' }}>
                        {sub.icon}
                      </span>
                    )}
                    <span>{sub.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </motion.div>,
    document.body,
  );
}
