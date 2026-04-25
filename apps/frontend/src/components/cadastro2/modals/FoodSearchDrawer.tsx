'use client';

import { createPortal } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Plus, Search, X } from 'lucide-react';
import type { Alimento, AlimentoNutricional } from '../types';
import { ALIMENTO_CATEGORIAS } from '../types';

interface FoodSearchDrawerProps {
  open: boolean;
  onClose: () => void;
  /** IDs dos alimentos já adicionados (para badge "Já adicionado") */
  existingAlimentoIds: string[];
  /** IDs de alimentos TACO já adicionados via nome (best-effort) */
  existingNames: string[];
  searchMeus: (term: string) => Promise<Alimento[]>;
  searchTaco: (term: string) => Promise<AlimentoNutricional[]>;
  onAddExistente: (alimentoId: string) => Promise<{ success: boolean; error?: string }>;
  onAddTaco: (taco: AlimentoNutricional) => Promise<{ success: boolean; error?: string }>;
  onCreateAndAdd: (payload: Partial<Alimento>) => Promise<{ success: boolean; error?: string }>;
  onMessage: (msg: { type: 'success' | 'error'; text: string }) => void;
}

export function FoodSearchDrawer({
  open, onClose, existingAlimentoIds, existingNames,
  searchMeus, searchTaco,
  onAddExistente, onAddTaco, onCreateAndAdd,
  onMessage,
}: FoodSearchDrawerProps) {
  const [term, setTerm] = useState('');
  const [meus, setMeus] = useState<Alimento[]>([]);
  const [taco, setTaco] = useState<AlimentoNutricional[]>([]);
  const [searching, setSearching] = useState(false);
  const [adding, setAdding] = useState<string | null>(null);

  // Inline create
  const [showCreate, setShowCreate] = useState(false);
  const [ca_nome, setCaNome] = useState('');
  const [ca_categoria, setCaCategoria] = useState('');
  const [ca_porcao, setCaPorcao] = useState('100');
  const [ca_calorias, setCaCalorias] = useState('');
  const [ca_proteinas, setCaProteinas] = useState('');
  const [ca_carboidratos, setCaCarboidratos] = useState('');
  const [ca_gorduras, setCaGorduras] = useState('');
  const [ca_fibras, setCaFibras] = useState('');
  const [creating, setCreating] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setTerm('');
    setMeus([]);
    setTaco([]);
    setShowCreate(false);
    setCaNome(''); setCaCategoria(''); setCaPorcao('100');
    setCaCalorias(''); setCaProteinas(''); setCaCarboidratos('');
    setCaGorduras(''); setCaFibras('');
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
      setMeus([]); setTaco([]); setSearching(false);
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setSearching(true);
    debounceRef.current = setTimeout(async () => {
      const [m, t] = await Promise.all([searchMeus(term), searchTaco(term)]);
      setMeus(m);
      setTaco(t);
      setSearching(false);
    }, 400);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [term, open, searchMeus, searchTaco]);

  const handleAddExistente = async (a: Alimento) => {
    if (existingAlimentoIds.includes(a.id)) return;
    setAdding(`meu-${a.id}`);
    const res = await onAddExistente(a.id);
    setAdding(null);
    if (res.success) onMessage({ type: 'success', text: `${a.nome} adicionado` });
    else onMessage({ type: 'error', text: res.error || 'Erro ao adicionar' });
  };

  const handleAddTaco = async (t: AlimentoNutricional) => {
    if (existingNames.some((n) => n.toLowerCase() === t.nome.toLowerCase())) return;
    setAdding(`taco-${t.table_id}`);
    const res = await onAddTaco(t);
    setAdding(null);
    if (res.success) onMessage({ type: 'success', text: `${t.nome} adicionado` });
    else onMessage({ type: 'error', text: res.error || 'Erro ao adicionar' });
  };

  const handleCreateAndAdd = async () => {
    if (!ca_nome.trim()) {
      onMessage({ type: 'error', text: 'Nome é obrigatório' });
      return;
    }
    setCreating(true);
    const toNum = (s: string) => (s.trim() === '' ? null : parseFloat(s));
    const payload: Partial<Alimento> = {
      nome: ca_nome.trim(),
      categoria: ca_categoria || undefined,
      porcao: ca_porcao || undefined,
      calorias: (toNum(ca_calorias) ?? undefined) as any,
      proteinas: (toNum(ca_proteinas) ?? undefined) as any,
      carboidratos: (toNum(ca_carboidratos) ?? undefined) as any,
      gorduras: (toNum(ca_gorduras) ?? undefined) as any,
      fibras: (toNum(ca_fibras) ?? undefined) as any,
    };
    const res = await onCreateAndAdd(payload);
    setCreating(false);
    if (res.success) {
      onMessage({ type: 'success', text: `${ca_nome} criado e adicionado` });
      setShowCreate(false);
      setCaNome('');
    } else {
      onMessage({ type: 'error', text: res.error || 'Erro ao criar alimento' });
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
              <h3 className="cad2-drawer__title">Adicionar alimento</h3>
              <button type="button" className="cad2-modal__close" onClick={onClose} aria-label="Fechar"><X size={16} /></button>
            </header>

            <div className="cad2-drawer__body">
              {/* Search */}
              <div className="cad2-search">
                <Search size={15} className="cad2-search__icon" aria-hidden />
                <input
                  ref={searchRef}
                  type="text"
                  className="cad2-search__input"
                  placeholder="Buscar alimento..."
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

              {/* Meus alimentos */}
              {meus.length > 0 && (
                <section>
                  <h4 className="cad2-drawer__section-title">Meus alimentos ({meus.length})</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {meus.map((a) => {
                      const already = existingAlimentoIds.includes(a.id);
                      const isAdding = adding === `meu-${a.id}`;
                      return (
                        <div
                          key={a.id}
                          className={`cad2-search-result${already ? ' is-disabled' : ''}`}
                          onClick={() => !already && !isAdding && handleAddExistente(a)}
                        >
                          <div>
                            <div className="cad2-search-result__title">{a.nome}</div>
                            <div className="cad2-search-result__sub">
                              {a.categoria || '—'}
                              {typeof a.calorias === 'number' && ` · ${a.calorias} kcal`}
                              {a.porcao && ` · ${a.porcao}g`}
                            </div>
                          </div>
                          <span className="cad2-search-result__badge">
                            {already ? 'Já adicionado' : isAdding ? 'Adicionando…' : 'Meu'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* TACO */}
              {taco.length > 0 && (
                <section>
                  <h4 className="cad2-drawer__section-title">Base Nutricional TACO ({taco.length})</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {taco.map((t) => {
                      const already = existingNames.some((n) => n.toLowerCase() === t.nome.toLowerCase());
                      const isAdding = adding === `taco-${t.table_id}`;
                      return (
                        <div
                          key={t.table_id}
                          className={`cad2-search-result${already ? ' is-disabled' : ''}`}
                          onClick={() => !already && !isAdding && handleAddTaco(t)}
                        >
                          <div>
                            <div className="cad2-search-result__title">{t.nome}</div>
                            <div className="cad2-search-result__sub">
                              {t.categoria || '—'}
                              {t.energia_kcal && ` · ${parseFloat(t.energia_kcal)} kcal/100g`}
                            </div>
                          </div>
                          <span className="cad2-search-result__badge">
                            {already ? 'Já adicionado' : isAdding ? 'Adicionando…' : 'TACO'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {term.trim().length >= 2 && !searching && meus.length === 0 && taco.length === 0 && (
                <p style={{ color: 'var(--h2-text-muted)', fontSize: 13, textAlign: 'center', padding: '1rem 0' }}>
                  Nenhum resultado para "{term}".
                </p>
              )}

              {/* Criar novo inline */}
              {!showCreate ? (
                <button type="button" className="cad2-btn cad2-btn--dashed" onClick={() => setShowCreate(true)} style={{ width: '100%' }}>
                  <Plus size={14} /> Criar novo alimento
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
                    <input
                      type="text"
                      className="cad2-input"
                      value={ca_nome}
                      onChange={(e) => setCaNome(e.target.value)}
                      placeholder="Ex: Batata-doce cozida"
                    />
                  </div>
                  <div className="cad2-field">
                    <label className="cad2-field__label">Categoria</label>
                    <select className="cad2-input" value={ca_categoria} onChange={(e) => setCaCategoria(e.target.value)}>
                      <option value="">Selecione</option>
                      {ALIMENTO_CATEGORIAS.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="cad2-field">
                    <label className="cad2-field__label">Porção (g)</label>
                    <input type="number" className="cad2-input" value={ca_porcao} onChange={(e) => setCaPorcao(e.target.value)} />
                  </div>
                  <div className="cad2-field__row cad2-field__row--5">
                    <div className="cad2-field">
                      <label className="cad2-field__label">Cal</label>
                      <input type="number" className="cad2-input" value={ca_calorias} onChange={(e) => setCaCalorias(e.target.value)} />
                    </div>
                    <div className="cad2-field">
                      <label className="cad2-field__label">P</label>
                      <input type="number" className="cad2-input" value={ca_proteinas} onChange={(e) => setCaProteinas(e.target.value)} />
                    </div>
                    <div className="cad2-field">
                      <label className="cad2-field__label">C</label>
                      <input type="number" className="cad2-input" value={ca_carboidratos} onChange={(e) => setCaCarboidratos(e.target.value)} />
                    </div>
                    <div className="cad2-field">
                      <label className="cad2-field__label">G</label>
                      <input type="number" className="cad2-input" value={ca_gorduras} onChange={(e) => setCaGorduras(e.target.value)} />
                    </div>
                    <div className="cad2-field">
                      <label className="cad2-field__label">Fib</label>
                      <input type="number" className="cad2-input" value={ca_fibras} onChange={(e) => setCaFibras(e.target.value)} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end', marginTop: 4 }}>
                    <button type="button" className="cad2-btn cad2-btn--ghost" onClick={() => setShowCreate(false)} disabled={creating}>Cancelar</button>
                    <button
                      type="button"
                      className="cad2-btn cad2-btn--primary"
                      onClick={handleCreateAndAdd}
                      disabled={creating || !ca_nome.trim()}
                    >
                      {creating ? <><Loader2 size={14} className="cad2-inline-spin" /> Criando…</> : <><Plus size={14} /> Criar e adicionar</>}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <footer className="cad2-drawer__footer">
              <button type="button" className="cad2-btn cad2-btn--ghost" onClick={onClose}>
                Fechar
              </button>
            </footer>
          </motion.aside>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
}
