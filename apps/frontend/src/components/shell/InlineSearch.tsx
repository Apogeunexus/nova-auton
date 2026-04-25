'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Search, User, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { NAV_ITEMS } from '@/lib/nav/routes';
import { gatewayClient } from '@/lib/gatewayClient';

const USE_MOCK_PATIENTS = true;

const MOCK_PATIENTS = [
  { id: 'p1', name: 'Ana Silva', email: 'ana@exemplo.com' },
  { id: 'p2', name: 'Bruno Costa', email: 'bruno@exemplo.com' },
  { id: 'p3', name: 'Camila Ferreira', email: 'camila@exemplo.com' },
  { id: 'p4', name: 'Diego Oliveira', email: 'diego@exemplo.com' },
  { id: 'p5', name: 'Eduarda Rocha', email: 'eduarda@exemplo.com' },
  { id: 'p6', name: 'Felipe Santos', email: 'felipe@exemplo.com' },
  { id: 'p7', name: 'Giovana Lima', email: 'giovana@exemplo.com' },
  { id: 'p8', name: 'Henrique Alves', email: 'henrique@exemplo.com' },
];

interface PatientResult {
  kind: 'patient';
  id: string;
  name: string;
  email?: string;
}

interface NavResult {
  kind: 'nav';
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  shortcut?: string;
}

type Result = PatientResult | NavResult;

function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

export function InlineSearch() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(0);
  const [patients, setPatients] = useState<PatientResult[]>([]);
  const [loadingPatients, setLoadingPatients] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Ctrl+K / Cmd+K → focus input
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // Click outside → close dropdown
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  // Patient search (debounced 300ms)
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const q = query.trim();
    if (q.length < 2) {
      setPatients([]);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      setLoadingPatients(true);
      if (USE_MOCK_PATIENTS) {
        const nq = norm(q);
        const results = MOCK_PATIENTS.filter(
          (p) => norm(p.name).includes(nq) || norm(p.email).includes(nq),
        ).slice(0, 6);
        setPatients(results.map((p) => ({ kind: 'patient', ...p })));
        setLoadingPatients(false);
        return;
      }
      try {
        const params = new URLSearchParams({ search: q, limit: '6' });
        const data: any = await gatewayClient.get(`/patients?${params.toString()}`);
        const list = data?.patients ?? [];
        setPatients(
          list.map((p: any) => ({ kind: 'patient', id: p.id, name: p.name, email: p.email })),
        );
      } catch {
        setPatients([]);
      } finally {
        setLoadingPatients(false);
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  const navResults = useMemo<NavResult[]>(() => {
    const q = norm(query.trim());
    const items = NAV_ITEMS.filter((i) => i.section === 'primary');
    const filtered = q
      ? items.filter(
          (i) =>
            norm(i.label).includes(q) ||
            i.keywords?.some((k) => norm(k).includes(q)),
        )
      : items;
    return filtered.slice(0, 6).map((i) => ({
      kind: 'nav',
      id: i.id,
      label: i.label,
      href: i.href,
      icon: i.icon,
      shortcut: i.shortcutLabel,
    }));
  }, [query]);

  const flatResults = useMemo<Result[]>(
    () => [...patients, ...navResults],
    [patients, navResults],
  );

  useEffect(() => {
    setCursor(0);
  }, [flatResults.length]);

  const runResult = useCallback(
    (r: Result) => {
      if (r.kind === 'patient') {
        router.push(`/pacientes-2/detalhes?id=${r.id}`);
      } else {
        router.push(r.href);
      }
      setOpen(false);
      setQuery('');
      inputRef.current?.blur();
    },
    [router],
  );

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setOpen(false);
      inputRef.current?.blur();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCursor((c) => Math.min(c + 1, Math.max(0, flatResults.length - 1)));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCursor((c) => Math.max(0, c - 1));
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      const r = flatResults[cursor];
      if (r) runResult(r);
    }
  };

  const clearQuery = () => {
    setQuery('');
    inputRef.current?.focus();
  };

  return (
    <div
      ref={rootRef}
      className={`h2-inline-search${open ? ' is-open' : ''}`}
      role="combobox"
      aria-expanded={open}
      aria-haspopup="listbox"
      aria-owns="h2-inline-search__list"
    >
      <div className="h2-inline-search__input-wrap">
        <Search size={16} className="h2-inline-search__icon" aria-hidden />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Buscar pacientes, consultas, ações..."
          className="h2-inline-search__input"
          aria-label="Busca global"
          autoComplete="off"
        />
        {query ? (
          <button
            type="button"
            className="h2-inline-search__clear"
            onClick={clearQuery}
            aria-label="Limpar busca"
          >
            <X size={14} />
          </button>
        ) : (
          <kbd className="h2-kbd">⌘K</kbd>
        )}
      </div>

      {open ? (
        <div
          id="h2-inline-search__list"
          className="h2-inline-search__dropdown"
          role="listbox"
        >
          {flatResults.length === 0 && !loadingPatients ? (
            <div className="h2-inline-search__empty">
              {query.trim().length < 2
                ? 'Digite ao menos 2 letras para buscar pacientes.'
                : 'Nenhum resultado encontrado.'}
            </div>
          ) : null}

          {patients.length > 0 ? (
            <>
              <div className="h2-inline-search__section">Pacientes</div>
              {patients.map((p, i) => {
                const idx = i;
                const active = cursor === idx;
                return (
                  <button
                    key={`p-${p.id}`}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onMouseEnter={() => setCursor(idx)}
                    onClick={() => runResult(p)}
                    className={`h2-inline-search__item${active ? ' is-active' : ''}`}
                  >
                    <span className="h2-inline-search__item-icon" aria-hidden>
                      <User size={14} />
                    </span>
                    <span className="h2-inline-search__item-body">
                      <span className="h2-inline-search__item-title">{p.name}</span>
                      {p.email ? (
                        <span className="h2-inline-search__item-sub">{p.email}</span>
                      ) : null}
                    </span>
                    <ArrowRight size={13} aria-hidden />
                  </button>
                );
              })}
            </>
          ) : loadingPatients ? (
            <div className="h2-inline-search__section">Buscando pacientes...</div>
          ) : null}

          {navResults.length > 0 ? (
            <>
              <div className="h2-inline-search__section">Navegar</div>
              {navResults.map((n, i) => {
                const idx = patients.length + i;
                const active = cursor === idx;
                const Icon = n.icon;
                return (
                  <button
                    key={`n-${n.id}`}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onMouseEnter={() => setCursor(idx)}
                    onClick={() => runResult(n)}
                    className={`h2-inline-search__item${active ? ' is-active' : ''}`}
                  >
                    <span className="h2-inline-search__item-icon" aria-hidden>
                      <Icon size={14} />
                    </span>
                    <span className="h2-inline-search__item-body">
                      <span className="h2-inline-search__item-title">{n.label}</span>
                      <span className="h2-inline-search__item-sub">{n.href}</span>
                    </span>
                    {n.shortcut ? <kbd className="h2-kbd">{n.shortcut}</kbd> : null}
                    <ArrowRight size={13} aria-hidden />
                  </button>
                );
              })}
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
