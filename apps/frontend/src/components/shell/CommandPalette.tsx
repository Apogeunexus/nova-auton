'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Plus, Search, Sparkles, X } from 'lucide-react';
import { HELP_VIDEOS, NAV_ITEMS, PRIMARY_ACTION } from '@/lib/nav/routes';
import { useShell } from './ShellContext';

type ResultKind = 'navigate' | 'action' | 'help' | 'recent';

interface Result {
  key: string;
  title: string;
  description?: string;
  Icon: typeof Search;
  kind: ResultKind;
  section: string;
  onSelect: () => void;
  shortcut?: string;
  keywords?: string[];
}

const RECENT_KEY = 'auton.shell.palette.recents';

function loadRecents(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

function pushRecent(key: string) {
  try {
    const current = loadRecents().filter((k) => k !== key);
    current.unshift(key);
    localStorage.setItem(RECENT_KEY, JSON.stringify(current.slice(0, 10)));
  } catch {
    /* ignore */
  }
}

function matches(query: string, result: Result): boolean {
  if (!query) return true;
  const q = query.toLowerCase().trim();
  const haystack = [result.title, result.description, ...(result.keywords ?? [])]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return haystack.includes(q);
}

export function CommandPalette() {
  const { paletteOpen, closePalette, isAdmin, isClinicAdmin } = useShell();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const [recents, setRecents] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (paletteOpen) {
      setRecents(loadRecents());
      setQuery('');
      setCursor(0);
      // Delay focus so animation finishes
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [paletteOpen]);

  const allResults = useMemo<Result[]>(() => {
    const out: Result[] = [];

    // Primary action
    out.push({
      key: `action:${PRIMARY_ACTION.id}`,
      title: PRIMARY_ACTION.label,
      Icon: Plus,
      kind: 'action',
      section: 'Ações',
      shortcut: 'N',
      keywords: ['nova', 'consulta', 'novo atendimento', 'criar'],
      onSelect: () => {
        pushRecent(`action:${PRIMARY_ACTION.id}`);
        router.push(PRIMARY_ACTION.href);
        closePalette();
      },
    });

    // Navigate entries
    NAV_ITEMS.forEach((item) => {
      if (item.section === 'admin') {
        const allowed =
          (item.roles?.includes('admin') && isAdmin) ||
          (item.roles?.includes('clinica_admin') && isClinicAdmin);
        if (!allowed) return;
      }
      out.push({
        key: `nav:${item.id}`,
        title: item.label,
        description: item.href,
        Icon: item.icon,
        kind: 'navigate',
        section: item.section === 'admin' ? 'Administração' : 'Navegar',
        shortcut: item.shortcutLabel,
        keywords: item.keywords,
        onSelect: () => {
          pushRecent(`nav:${item.id}`);
          router.push(item.href);
          closePalette();
        },
      });
    });

    // Help
    Object.values(HELP_VIDEOS).forEach((v) => {
      out.push({
        key: `help:${v.videoId}`,
        title: v.title,
        description: 'Vídeo de ajuda',
        Icon: Sparkles,
        kind: 'help',
        section: 'Ajuda',
        keywords: ['ajuda', 'tutorial', 'vídeo'],
        onSelect: () => {
          window.open(v.url, '_blank', 'noopener');
          closePalette();
        },
      });
    });

    return out;
  }, [router, closePalette, isAdmin, isClinicAdmin]);

  const recentResults = useMemo<Result[]>(() => {
    return recents
      .map((k) => allResults.find((r) => r.key === k))
      .filter((r): r is Result => Boolean(r))
      .slice(0, 5)
      .map((r) => ({ ...r, section: 'Recentes', kind: 'recent' as const }));
  }, [recents, allResults]);

  const filtered = useMemo<Result[]>(() => {
    const source = query ? allResults : [...recentResults, ...allResults];
    const seen = new Set<string>();
    const out: Result[] = [];
    source.forEach((r) => {
      if (seen.has(r.key + r.section)) return;
      if (!matches(query, r)) return;
      seen.add(r.key + r.section);
      out.push(r);
    });
    return out;
  }, [query, allResults, recentResults]);

  const grouped = useMemo(() => {
    const groups: Record<string, Result[]> = {};
    filtered.forEach((r) => {
      if (!groups[r.section]) groups[r.section] = [];
      groups[r.section].push(r);
    });
    return groups;
  }, [filtered]);

  // Reset cursor on query change
  useEffect(() => setCursor(0), [query]);

  const commit = useCallback(
    (idx: number) => {
      const r = filtered[idx];
      if (r) r.onSelect();
    },
    [filtered],
  );

  useEffect(() => {
    if (!paletteOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setCursor((c) => Math.min(c + 1, filtered.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setCursor((c) => Math.max(c - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        commit(cursor);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closePalette();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paletteOpen, cursor, filtered, commit, closePalette]);

  useEffect(() => {
    if (!listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(`[data-idx="${cursor}"]`);
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [cursor]);

  let globalIdx = -1;

  return (
    <AnimatePresence>
      {paletteOpen && (
        <motion.div
          className="h2-modal-scrim"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
          onClick={closePalette}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Busca global"
            className="h2-palette"
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.98, opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h2-palette__header">
              <Search size={18} aria-hidden />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar pacientes, consultas, ações…"
                className="h2-palette__input"
                aria-label="Buscar"
                autoComplete="off"
              />
              <button
                type="button"
                className="h2-palette__close"
                onClick={closePalette}
                aria-label="Fechar busca"
              >
                <X size={16} />
              </button>
            </div>

            <div ref={listRef} className="h2-palette__results" role="listbox">
              {filtered.length === 0 ? (
                <div className="h2-palette__empty">
                  Nenhum resultado para <strong>{query}</strong>
                </div>
              ) : (
                Object.entries(grouped).map(([section, results]) => (
                  <div key={section} className="h2-palette__group">
                    <div className="h2-palette__group-label">{section}</div>
                    {results.map((r) => {
                      globalIdx += 1;
                      const idx = globalIdx;
                      const active = idx === cursor;
                      const { Icon } = r;
                      return (
                        <button
                          key={r.key + section}
                          data-idx={idx}
                          role="option"
                          aria-selected={active}
                          type="button"
                          className={`h2-palette__item ${active ? 'is-active' : ''}`}
                          onMouseEnter={() => setCursor(idx)}
                          onClick={() => commit(idx)}
                        >
                          <span className="h2-palette__item-icon" aria-hidden>
                            <Icon size={16} />
                          </span>
                          <span className="h2-palette__item-text">
                            <span className="h2-palette__item-title">{r.title}</span>
                            {r.description && (
                              <span className="h2-palette__item-desc">{r.description}</span>
                            )}
                          </span>
                          {r.shortcut && <kbd className="h2-kbd">{r.shortcut}</kbd>}
                          <ArrowRight size={14} className="h2-palette__item-go" aria-hidden />
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            <footer className="h2-palette__footer">
              <span><kbd className="h2-kbd">↑↓</kbd> navegar</span>
              <span><kbd className="h2-kbd">↵</kbd> abrir</span>
              <span><kbd className="h2-kbd">Esc</kbd> fechar</span>
            </footer>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
