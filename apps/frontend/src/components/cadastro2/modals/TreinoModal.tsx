'use client';

import { createPortal } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Dumbbell, Loader2, X } from 'lucide-react';
import { heroScaleIn } from '@/components/home2/motion';
import type { Treino } from '../types';
import { TREINO_CATEGORIAS } from '../types';
import { TagInput } from '../forms/TagInput';

interface TreinoModalProps {
  open: boolean;
  editing?: Treino | null;
  onClose: () => void;
  onSave: (payload: any) => Promise<{ success: boolean; error?: string; treino?: Treino }>;
  onMessage: (msg: { type: 'success' | 'error'; text: string }) => void;
  onAfterCreate?: (id: string) => void;
}

export function TreinoModal({ open, editing, onClose, onSave, onMessage, onAfterCreate }: TreinoModalProps) {
  const [nome, setNome] = useState('');
  const [categoria, setCategoria] = useState('');
  const [descricao, setDescricao] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const nomeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setNome(editing.nome || '');
      setCategoria(editing.categoria || '');
      setDescricao(editing.descricao || '');
      setTags(editing.tags || []);
    } else {
      setNome(''); setCategoria(''); setDescricao(''); setTags([]);
    }
    setTimeout(() => nomeRef.current?.focus(), 120);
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

  const handleSubmit = async () => {
    if (saving) return;
    if (!nome.trim()) {
      onMessage({ type: 'error', text: 'Nome é obrigatório' });
      return;
    }
    setSaving(true);
    const res = await onSave({ nome: nome.trim(), categoria, descricao, tags });
    setSaving(false);
    if (res.success) {
      onMessage({ type: 'success', text: editing ? 'Treino atualizado!' : 'Treino criado!' });
      const newId = res.treino?.id;
      onClose();
      if (!editing && newId && onAfterCreate) onAfterCreate(newId);
    } else {
      onMessage({ type: 'error', text: res.error || 'Erro ao salvar treino' });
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
                <span className="h2-icon-chip h2-icon-chip--blue" aria-hidden>
                  <Dumbbell size={16} />
                </span>
                <h3 className="cad2-modal__title">{editing ? 'Editar treino' : 'Novo treino'}</h3>
              </div>
              <button type="button" className="cad2-modal__close" onClick={onClose} aria-label="Fechar"><X size={16} /></button>
            </header>

            <div className="cad2-modal__body">
              <div className="cad2-field">
                <label className="cad2-field__label">Nome <em>*</em></label>
                <input
                  ref={nomeRef}
                  type="text"
                  className="cad2-input"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Ex: Treino A - Peito/Tríceps"
                />
              </div>
              <div className="cad2-field">
                <label className="cad2-field__label">Categoria</label>
                <select className="cad2-input" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
                  <option value="">Selecione</option>
                  {TREINO_CATEGORIAS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="cad2-field">
                <label className="cad2-field__label">Descrição</label>
                <textarea
                  className="cad2-input"
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Objetivo, nível, observações…"
                />
              </div>
              <div className="cad2-field">
                <label className="cad2-field__label">Tags</label>
                <TagInput value={tags} onChange={setTags} />
              </div>

              {!editing && (
                <div className="cad2-info-banner">
                  <Dumbbell size={14} className="cad2-info-banner__icon" />
                  <span>Após criar, você será levado ao detalhe para adicionar os exercícios deste treino.</span>
                </div>
              )}
            </div>

            <footer className="cad2-modal__footer">
              <button type="button" className="cad2-btn cad2-btn--ghost" onClick={onClose} disabled={saving}>Cancelar</button>
              <button
                type="button"
                className="cad2-btn cad2-btn--primary"
                onClick={handleSubmit}
                disabled={saving || !nome.trim()}
              >
                {saving ? <><Loader2 size={14} className="cad2-inline-spin" /> Salvando…</> : <><Check size={14} /> {editing ? 'Salvar' : 'Criar treino'}</>}
              </button>
            </footer>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
