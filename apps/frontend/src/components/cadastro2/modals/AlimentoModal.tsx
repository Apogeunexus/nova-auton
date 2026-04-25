'use client';

import { createPortal } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Loader2, UtensilsCrossed, X } from 'lucide-react';
import { heroScaleIn } from '@/components/home2/motion';
import type { Alimento, AlimentoNutricional } from '../types';
import { ALIMENTO_CATEGORIAS } from '../types';

interface AlimentoModalProps {
  open: boolean;
  editing?: Alimento | null;
  onClose: () => void;
  onSave: (payload: Partial<Alimento>) => Promise<{ success: boolean; error?: string }>;
  onMessage: (msg: { type: 'success' | 'error'; text: string }) => void;
  searchTaco: (term: string) => Promise<AlimentoNutricional[]>;
}

interface FormState {
  nome: string;
  categoria: string;
  descricao: string;
  porcao: string;
  calorias: string;
  proteinas: string;
  carboidratos: string;
  gorduras: string;
  fibras: string;
}

const EMPTY: FormState = {
  nome: '', categoria: '', descricao: '',
  porcao: '', calorias: '', proteinas: '',
  carboidratos: '', gorduras: '', fibras: '',
};

export function AlimentoModal({ open, editing, onClose, onSave, onMessage, searchTaco }: AlimentoModalProps) {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [taco, setTaco] = useState<AlimentoNutricional | null>(null);
  const [results, setResults] = useState<AlimentoNutricional[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  // Reset on open
  useEffect(() => {
    if (!open) return;
    if (editing) {
      setForm({
        nome: editing.nome || '',
        categoria: editing.categoria || '',
        descricao: editing.descricao || '',
        porcao: editing.porcao?.toString() || '',
        calorias: editing.calorias?.toString() || '',
        proteinas: editing.proteinas?.toString() || '',
        carboidratos: editing.carboidratos?.toString() || '',
        gorduras: editing.gorduras?.toString() || '',
        fibras: editing.fibras?.toString() || '',
      });
    } else {
      setForm(EMPTY);
    }
    setTaco(null);
    setResults([]);
    setShowDropdown(false);
    setTimeout(() => searchRef.current?.focus(), 120);
  }, [open, editing]);

  // Lock scroll + ESC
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

  // Debounced TACO search
  useEffect(() => {
    if (editing) return;
    if (!open) return;
    if (taco) return;
    if (!form.nome || form.nome.trim().length < 2) {
      setResults([]);
      setShowDropdown(false);
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      const items = await searchTaco(form.nome);
      setResults(items);
      setShowDropdown(items.length > 0);
    }, 300);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [form.nome, open, editing, taco, searchTaco]);

  const pickTaco = (item: AlimentoNutricional) => {
    setTaco(item);
    setForm((p) => ({
      ...p,
      nome: item.nome,
      categoria: item.categoria || p.categoria,
      porcao: '100',
      calorias: item.energia_kcal ? parseFloat(item.energia_kcal).toString() : '',
      proteinas: item.proteina_g ? parseFloat(item.proteina_g).toString() : '',
      carboidratos: item.carboidrato_g ? parseFloat(item.carboidrato_g).toString() : '',
      gorduras: item.lipideos_g ? parseFloat(item.lipideos_g).toString() : '',
      fibras: item.fibra_alimentar_g ? parseFloat(item.fibra_alimentar_g).toString() : '',
    }));
    setResults([]);
    setShowDropdown(false);
  };

  // Recalcula valores quando porção muda (se TACO)
  const handlePorcaoChange = (g: string) => {
    if (!taco) {
      setForm((p) => ({ ...p, porcao: g }));
      return;
    }
    const gNum = parseFloat(g);
    const scale = (base: string | undefined) => {
      if (!base || !gNum || gNum <= 0) return '';
      const baseNum = parseFloat(base);
      if (isNaN(baseNum)) return '';
      return (Math.round((baseNum / 100) * gNum * 10) / 10).toString();
    };
    setForm((p) => ({
      ...p,
      porcao: g,
      calorias: scale(taco.energia_kcal),
      proteinas: scale(taco.proteina_g),
      carboidratos: scale(taco.carboidrato_g),
      gorduras: scale(taco.lipideos_g),
      fibras: scale(taco.fibra_alimentar_g),
    }));
  };

  const handleSubmit = async () => {
    if (saving) return;
    if (!form.nome.trim()) {
      onMessage({ type: 'error', text: 'Nome é obrigatório' });
      return;
    }
    setSaving(true);
    const toNum = (s: string) => (s.trim() === '' ? null : parseFloat(s));
    const payload: Partial<Alimento> = {
      nome: form.nome.trim(),
      categoria: form.categoria || undefined,
      descricao: form.descricao || undefined,
      porcao: form.porcao || undefined,
      calorias: (toNum(form.calorias) ?? undefined) as any,
      proteinas: (toNum(form.proteinas) ?? undefined) as any,
      carboidratos: (toNum(form.carboidratos) ?? undefined) as any,
      gorduras: (toNum(form.gorduras) ?? undefined) as any,
      fibras: (toNum(form.fibras) ?? undefined) as any,
    };
    const res = await onSave(payload);
    setSaving(false);
    if (res.success) {
      onMessage({ type: 'success', text: editing ? 'Alimento atualizado!' : 'Alimento cadastrado!' });
      onClose();
    } else {
      onMessage({ type: 'error', text: res.error || 'Erro ao salvar alimento' });
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="cad2-modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
          <motion.div
            className="cad2-modal"
            variants={heroScaleIn}
            initial="hidden"
            animate="show"
            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.14 } }}
            role="dialog"
            aria-modal="true"
          >
            <header className="cad2-modal__header">
              <div className="cad2-modal__title-group">
                <span className="h2-icon-chip h2-icon-chip--violet" aria-hidden>
                  <UtensilsCrossed size={16} />
                </span>
                <h3 className="cad2-modal__title">{editing ? 'Editar alimento' : 'Novo alimento'}</h3>
              </div>
              <button type="button" className="cad2-modal__close" onClick={onClose} aria-label="Fechar"><X size={16} /></button>
            </header>

            <div className="cad2-modal__body">
              {/* Nome com autocomplete TACO */}
              <div className="cad2-field cad2-autocomplete">
                <label className="cad2-field__label">Nome <em>*</em></label>
                <input
                  ref={searchRef}
                  type="text"
                  className="cad2-input"
                  value={form.nome}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, nome: e.target.value }));
                    if (taco) setTaco(null);
                  }}
                  placeholder="Ex: Arroz branco cozido"
                  autoComplete="off"
                />
                {!editing && <span className="cad2-field__hint">Dica: busque na tabela TACO para preencher valores automaticamente</span>}

                {showDropdown && !editing && (
                  <div className="cad2-autocomplete__dropdown">
                    {results.map((item) => (
                      <button
                        key={item.table_id}
                        type="button"
                        className="cad2-autocomplete__item"
                        onClick={() => pickTaco(item)}
                      >
                        <span className="cad2-autocomplete__item-title">{item.nome}</span>
                        <span className="cad2-autocomplete__item-sub">
                          {item.energia_kcal ? `${parseFloat(item.energia_kcal)} kcal` : ''}
                          {item.proteina_g ? ` · P ${parseFloat(item.proteina_g)}g` : ''}
                          {item.carboidrato_g ? ` · C ${parseFloat(item.carboidrato_g)}g` : ''}
                          {item.lipideos_g ? ` · G ${parseFloat(item.lipideos_g)}g` : ''}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {taco && (
                <div className="cad2-info-banner">
                  <Check size={14} className="cad2-info-banner__icon" />
                  <span>
                    <strong>Valores TACO por 100g:</strong>{' '}
                    {taco.energia_kcal} kcal · P: {taco.proteina_g}g · C: {taco.carboidrato_g}g · G: {taco.lipideos_g}g
                  </span>
                </div>
              )}

              <div className="cad2-field">
                <label className="cad2-field__label">Categoria</label>
                <select
                  className="cad2-input"
                  value={form.categoria}
                  onChange={(e) => setForm((p) => ({ ...p, categoria: e.target.value }))}
                >
                  <option value="">Selecione</option>
                  {(form.categoria && !ALIMENTO_CATEGORIAS.includes(form.categoria)
                    ? [form.categoria, ...ALIMENTO_CATEGORIAS]
                    : ALIMENTO_CATEGORIAS
                  ).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="cad2-field">
                <label className="cad2-field__label">Porção (g) <em>*</em></label>
                <input
                  type="number"
                  className="cad2-input"
                  value={form.porcao}
                  onChange={(e) => handlePorcaoChange(e.target.value)}
                  placeholder="100"
                  min="0"
                  step="any"
                />
              </div>

              <div className="cad2-field__row cad2-field__row--5">
                <div className="cad2-field">
                  <label className="cad2-field__label">Calorias</label>
                  <input
                    type="number"
                    className={`cad2-input ${taco ? 'is-readonly-taco' : ''}`}
                    value={form.calorias}
                    onChange={(e) => setForm((p) => ({ ...p, calorias: e.target.value }))}
                    readOnly={!!taco}
                  />
                </div>
                <div className="cad2-field">
                  <label className="cad2-field__label">Proteínas</label>
                  <input
                    type="number"
                    className={`cad2-input ${taco ? 'is-readonly-taco' : ''}`}
                    value={form.proteinas}
                    onChange={(e) => setForm((p) => ({ ...p, proteinas: e.target.value }))}
                    readOnly={!!taco}
                  />
                </div>
                <div className="cad2-field">
                  <label className="cad2-field__label">Carboidr.</label>
                  <input
                    type="number"
                    className={`cad2-input ${taco ? 'is-readonly-taco' : ''}`}
                    value={form.carboidratos}
                    onChange={(e) => setForm((p) => ({ ...p, carboidratos: e.target.value }))}
                    readOnly={!!taco}
                  />
                </div>
                <div className="cad2-field">
                  <label className="cad2-field__label">Gorduras</label>
                  <input
                    type="number"
                    className={`cad2-input ${taco ? 'is-readonly-taco' : ''}`}
                    value={form.gorduras}
                    onChange={(e) => setForm((p) => ({ ...p, gorduras: e.target.value }))}
                    readOnly={!!taco}
                  />
                </div>
                <div className="cad2-field">
                  <label className="cad2-field__label">Fibras</label>
                  <input
                    type="number"
                    className={`cad2-input ${taco ? 'is-readonly-taco' : ''}`}
                    value={form.fibras}
                    onChange={(e) => setForm((p) => ({ ...p, fibras: e.target.value }))}
                    readOnly={!!taco}
                  />
                </div>
              </div>

              <div className="cad2-field">
                <label className="cad2-field__label">Descrição</label>
                <textarea
                  className="cad2-input"
                  value={form.descricao}
                  onChange={(e) => setForm((p) => ({ ...p, descricao: e.target.value }))}
                  placeholder="Observações, marca, etc."
                />
              </div>
            </div>

            <footer className="cad2-modal__footer">
              <button type="button" className="cad2-btn cad2-btn--ghost" onClick={onClose} disabled={saving}>
                Cancelar
              </button>
              <button
                type="button"
                className="cad2-btn cad2-btn--primary"
                onClick={handleSubmit}
                disabled={saving || !form.nome.trim()}
              >
                {saving ? <><Loader2 size={14} className="cad2-inline-spin" /> Salvando…</> : <><Check size={14} /> {editing ? 'Salvar' : 'Cadastrar'}</>}
              </button>
            </footer>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
