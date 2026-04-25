'use client';

import { createPortal } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Plus, Search, X } from 'lucide-react';
import type { Exercicio } from '../types';

interface ExerciseSearchDrawerProps {
  open: boolean;
  onClose: () => void;
  existingExercicioIds: string[];
  searchExercicios: (term: string) => Promise<Exercicio[]>;
  onAddExistente: (exercicioId: string) => Promise<{ success: boolean; error?: string }>;
  onCreateAndAdd: (payload: Partial<Exercicio>) => Promise<{ success: boolean; error?: string }>;
  onMessage: (msg: { type: 'success' | 'error'; text: string }) => void;
}

export function ExerciseSearchDrawer({
  open, onClose, existingExercicioIds,
  searchExercicios, onAddExistente, onCreateAndAdd, onMessage,
}: ExerciseSearchDrawerProps) {
  const [term, setTerm] = useState('');
  const [results, setResults] = useState<Exercicio[]>([]);
  const [searching, setSearching] = useState(false);
  const [adding, setAdding] = useState<string | null>(null);

  // Inline create
  const [showCreate, setShowCreate] = useState(false);
  const [ce_nome, setCeNome] = useState('');
  const [ce_grupo, setCeGrupo] = useState('');
  const [ce_equip, setCeEquip] = useState('');
  const [ce_desc, setCeDesc] = useState('');
  const [ce_url, setCeUrl] = useState('');
  const [creating, setCreating] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setTerm('');
    setResults([]);
    setShowCreate(false);
    setCeNome(''); setCeGrupo(''); setCeEquip(''); setCeDesc(''); setCeUrl('');
    setTimeout(() => searchRef.current?.focus(), 180);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', handler);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    if (!term || term.trim().length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setSearching(true);
    debounceRef.current = setTimeout(async () => {
      const items = await searchExercicios(term);
      setResults(items);
      setSearching(false);
    }, 400);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [term, open, searchExercicios]);

  const handleAdd = async (e: Exercicio) => {
    if (existingExercicioIds.includes(e.id)) return;
    setAdding(e.id);
    const res = await onAddExistente(e.id);
    setAdding(null);
    if (res.success) onMessage({ type: 'success', text: `${e.nome} adicionado` });
    else onMessage({ type: 'error', text: res.error || 'Erro ao adicionar' });
  };

  const handleCreateAndAdd = async () => {
    if (!ce_nome.trim()) {
      onMessage({ type: 'error', text: 'Nome é obrigatório' });
      return;
    }
    setCreating(true);
    const payload: Partial<Exercicio> = {
      nome: ce_nome.trim(),
      grupo_muscular: ce_grupo || undefined,
      equipamento: ce_equip || undefined,
      descricao: ce_desc || undefined,
      url_tutorial: ce_url || undefined,
    };
    const res = await onCreateAndAdd(payload);
    setCreating(false);
    if (res.success) {
      onMessage({ type: 'success', text: `${ce_nome} criado e adicionado` });
      setShowCreate(false);
      setCeNome('');
    } else {
      onMessage({ type: 'error', text: res.error || 'Erro ao criar exercício' });
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="cad2-drawer-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
          />
          <motion.aside
            className="cad2-drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 280 }}
            role="dialog"
            aria-modal="true"
          >
            <header className="cad2-drawer__header">
              <h3 className="cad2-drawer__title">Adicionar exercício</h3>
              <button type="button" className="cad2-modal__close" onClick={onClose} aria-label="Fechar"><X size={16} /></button>
            </header>

            <div className="cad2-drawer__body">
              <div className="cad2-search">
                <Search size={15} className="cad2-search__icon" aria-hidden />
                <input
                  ref={searchRef}
                  type="text"
                  className="cad2-search__input"
                  placeholder="Buscar exercício..."
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                />
                {term && (
                  <button type="button" className="cad2-search__clear" onClick={() => setTerm('')} aria-label="Limpar">
                    <X size={13} />
                  </button>
                )}
              </div>

              {searching && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--h2-text-muted)', fontSize: 13 }}>
                  <Loader2 size={14} className="cad2-inline-spin" /> Buscando…
                </div>
              )}

              {results.length > 0 && (
                <section>
                  <h4 className="cad2-drawer__section-title">Exercícios ({results.length})</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {results.map((e) => {
                      const already = existingExercicioIds.includes(e.id);
                      const isAdding = adding === e.id;
                      return (
                        <div
                          key={e.id}
                          className={`cad2-search-result${already ? ' is-disabled' : ''}`}
                          onClick={() => !already && !isAdding && handleAdd(e)}
                        >
                          <div>
                            <div className="cad2-search-result__title">{e.nome}</div>
                            <div className="cad2-search-result__sub">
                              {e.grupo_muscular || '—'}
                              {e.equipamento && ` · ${e.equipamento}`}
                            </div>
                          </div>
                          <span className="cad2-search-result__badge">
                            {already ? 'Já adicionado' : isAdding ? 'Adicionando…' : '+ Adicionar'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {term.trim().length >= 2 && !searching && results.length === 0 && (
                <p style={{ color: 'var(--h2-text-muted)', fontSize: 13, textAlign: 'center', padding: '1rem 0' }}>
                  Nenhum resultado para "{term}".
                </p>
              )}

              {!showCreate ? (
                <button type="button" className="cad2-btn cad2-btn--dashed" onClick={() => setShowCreate(true)} style={{ width: '100%' }}>
                  <Plus size={14} /> Criar novo exercício
                </button>
              ) : (
                <div
                  style={{
                    border: '1px solid var(--h2-border)',
                    borderRadius: 'var(--h2-radius)',
                    padding: '0.875rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.625rem',
                    background: 'var(--h2-bg-tinted)',
                  }}
                >
                  <div className="cad2-field">
                    <label className="cad2-field__label">Nome <em>*</em></label>
                    <input type="text" className="cad2-input" value={ce_nome} onChange={(e) => setCeNome(e.target.value)} placeholder="Ex: Supino reto" />
                  </div>
                  <div className="cad2-field__row">
                    <div className="cad2-field">
                      <label className="cad2-field__label">Grupo muscular</label>
                      <input type="text" className="cad2-input" value={ce_grupo} onChange={(e) => setCeGrupo(e.target.value)} placeholder="Ex: Peito" />
                    </div>
                    <div className="cad2-field">
                      <label className="cad2-field__label">Equipamento</label>
                      <input type="text" className="cad2-input" value={ce_equip} onChange={(e) => setCeEquip(e.target.value)} placeholder="Ex: Barra" />
                    </div>
                  </div>
                  <div className="cad2-field">
                    <label className="cad2-field__label">Descrição</label>
                    <textarea className="cad2-input" value={ce_desc} onChange={(e) => setCeDesc(e.target.value)} />
                  </div>
                  <div className="cad2-field">
                    <label className="cad2-field__label">URL do tutorial</label>
                    <input type="url" className="cad2-input" value={ce_url} onChange={(e) => setCeUrl(e.target.value)} placeholder="https://..." />
                  </div>
                  <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end', marginTop: 4 }}>
                    <button type="button" className="cad2-btn cad2-btn--ghost" onClick={() => setShowCreate(false)} disabled={creating}>Cancelar</button>
                    <button
                      type="button"
                      className="cad2-btn cad2-btn--primary"
                      onClick={handleCreateAndAdd}
                      disabled={creating || !ce_nome.trim()}
                    >
                      {creating ? <><Loader2 size={14} className="cad2-inline-spin" /> Criando…</> : <><Plus size={14} /> Criar e adicionar</>}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <footer className="cad2-drawer__footer">
              <button type="button" className="cad2-btn cad2-btn--ghost" onClick={onClose}>Fechar</button>
            </footer>
          </motion.aside>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
}
