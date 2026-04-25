'use client';

import { createPortal } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Loader2, Pill, X } from 'lucide-react';
import { heroScaleIn } from '@/components/home2/motion';
import type { Prescricao, PrescricaoTipo } from '../types';
import type { CatalogoItem } from '@/hooks/useCadastroPrescricoes';
import { HorariosInput } from '../forms/HorariosInput';

interface PrescricaoModalProps {
  open: boolean;
  editing?: Prescricao | null;
  onClose: () => void;
  onSave: (tipo: PrescricaoTipo, payload: any, isEdit: boolean) => Promise<{ success: boolean; error?: string }>;
  onMessage: (msg: { type: 'success' | 'error'; text: string }) => void;
  searchCatalogo: (tipo: PrescricaoTipo, term: string) => Promise<CatalogoItem[]>;
}

export function PrescricaoModal({ open, editing, onClose, onSave, onMessage, searchCatalogo }: PrescricaoModalProps) {
  const [tipo, setTipo] = useState<PrescricaoTipo>('suplementos');
  const [catalogoId, setCatalogoId] = useState<string>('');
  const [catalogoLabel, setCatalogoLabel] = useState<string>('');
  const [dosagem, setDosagem] = useState('');
  const [horarios, setHorarios] = useState<string[]>([]);
  const [descricao, setDescricao] = useState('');
  const [saving, setSaving] = useState(false);

  const [catSearch, setCatSearch] = useState('');
  const [catResults, setCatResults] = useState<CatalogoItem[]>([]);
  const [showCatDropdown, setShowCatDropdown] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setTipo(editing._tipo);
      setCatalogoId(editing.catalogo_id || '');
      const catLabel =
        editing._tipo === 'suplementos'
          ? editing.catalogo_suplementos?.nome
          : editing.catalogo_fitoterapicos?.nome;
      setCatalogoLabel(catLabel || '');
      setDosagem(editing.dosagem || '');
      setHorarios(editing.horarios || []);
      setDescricao(editing.descricao || '');
    } else {
      setTipo('suplementos');
      setCatalogoId('');
      setCatalogoLabel('');
      setDosagem('');
      setHorarios([]);
      setDescricao('');
    }
    setCatSearch('');
    setCatResults([]);
    setShowCatDropdown(false);
  }, [open, editing]);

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

  // Debounced catalog search
  useEffect(() => {
    if (!open || editing) return;
    if (catalogoId) return;
    if (!catSearch || catSearch.trim().length < 2) {
      setCatResults([]);
      setShowCatDropdown(false);
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      const items = await searchCatalogo(tipo, catSearch);
      setCatResults(items);
      setShowCatDropdown(items.length > 0);
    }, 300);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [catSearch, tipo, open, editing, catalogoId, searchCatalogo]);

  const pickCatalogo = (item: CatalogoItem) => {
    setCatalogoId(item.id);
    setCatalogoLabel(item.nome);
    if (!descricao && item.descricao) setDescricao(item.descricao);
    setCatResults([]);
    setShowCatDropdown(false);
    setCatSearch('');
  };

  const clearCatalogo = () => {
    setCatalogoId('');
    setCatalogoLabel('');
  };

  const handleSubmit = async () => {
    if (saving) return;
    if (!editing && !catalogoId) {
      onMessage({ type: 'error', text: 'Selecione um item do catálogo' });
      return;
    }
    setSaving(true);
    const payload: any = {
      catalogo_id: catalogoId || undefined,
      dosagem: dosagem || undefined,
      horarios,
      descricao: descricao || undefined,
    };
    const res = await onSave(tipo, payload, !!editing);
    setSaving(false);
    if (res.success) {
      onMessage({ type: 'success', text: editing ? 'Prescrição atualizada!' : 'Prescrição cadastrada!' });
      onClose();
    } else {
      onMessage({ type: 'error', text: res.error || 'Erro ao salvar prescrição' });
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
                  <Pill size={16} />
                </span>
                <h3 className="cad2-modal__title">{editing ? 'Editar prescrição' : 'Nova prescrição'}</h3>
              </div>
              <button type="button" className="cad2-modal__close" onClick={onClose} aria-label="Fechar"><X size={16} /></button>
            </header>

            <div className="cad2-modal__body">
              {!editing && (
                <div className="cad2-field">
                  <label className="cad2-field__label">Tipo <em>*</em></label>
                  <select
                    className="cad2-input"
                    value={tipo}
                    onChange={(e) => {
                      setTipo(e.target.value as PrescricaoTipo);
                      setCatalogoId('');
                      setCatalogoLabel('');
                    }}
                  >
                    <option value="suplementos">Suplemento</option>
                    <option value="fitoterapicos">Fitoterápico</option>
                  </select>
                </div>
              )}

              <div className="cad2-field cad2-autocomplete">
                <label className="cad2-field__label">
                  Item do Catálogo {!editing && <em>*</em>}
                </label>
                {catalogoLabel ? (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      padding: '0.5rem 0.75rem',
                      border: '1px solid var(--h2-border)',
                      borderRadius: 'var(--h2-radius-sm)',
                      background: 'var(--h2-bg-tinted)',
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>{catalogoLabel}</span>
                    {!editing && (
                      <button type="button" className="cad2-card__action-btn" onClick={clearCatalogo} title="Trocar">
                        <X size={12} />
                      </button>
                    )}
                  </div>
                ) : (
                  <>
                    <input
                      type="text"
                      className="cad2-input"
                      value={catSearch}
                      onChange={(e) => setCatSearch(e.target.value)}
                      placeholder={`Buscar ${tipo === 'suplementos' ? 'suplemento' : 'fitoterápico'}...`}
                    />
                    {showCatDropdown && (
                      <div className="cad2-autocomplete__dropdown">
                        {catResults.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            className="cad2-autocomplete__item"
                            onClick={() => pickCatalogo(item)}
                          >
                            <span className="cad2-autocomplete__item-title">{item.nome}</span>
                            {(item.tipo || item.objetivo) && (
                              <span className="cad2-autocomplete__item-sub">
                                {item.tipo}{item.tipo && item.objetivo ? ' · ' : ''}{item.objetivo}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="cad2-field">
                <label className="cad2-field__label">Dosagem</label>
                <input
                  type="text"
                  className="cad2-input"
                  value={dosagem}
                  onChange={(e) => setDosagem(e.target.value)}
                  placeholder="Ex: 5g/dia, 600mg 2x ao dia"
                />
              </div>

              <div className="cad2-field">
                <label className="cad2-field__label">Horários</label>
                <HorariosInput value={horarios} onChange={setHorarios} />
              </div>

              <div className="cad2-field">
                <label className="cad2-field__label">Descrição</label>
                <textarea
                  className="cad2-input"
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Observações sobre a prescrição"
                />
              </div>
            </div>

            <footer className="cad2-modal__footer">
              <button type="button" className="cad2-btn cad2-btn--ghost" onClick={onClose} disabled={saving}>Cancelar</button>
              <button
                type="button"
                className="cad2-btn cad2-btn--primary"
                onClick={handleSubmit}
                disabled={saving || (!editing && !catalogoId)}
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
