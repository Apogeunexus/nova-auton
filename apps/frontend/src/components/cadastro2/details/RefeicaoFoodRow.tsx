'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Pencil, Trash2, X } from 'lucide-react';
import { rowFadeIn } from '@/components/home2/motion';
import { calcNutri, type RefeicaoAlimento } from '../types';

interface RefeicaoFoodRowProps {
  item: RefeicaoAlimento;
  index: number;
  onUpdateGramatura: (porcao: string) => Promise<void>;
  onUpdateObservacao: (obs: string) => Promise<void>;
  onRemove: () => Promise<void>;
}

export function RefeicaoFoodRow({ item, index, onUpdateGramatura, onUpdateObservacao, onRemove }: RefeicaoFoodRowProps) {
  const alimento = item.cadastro_alimentos;
  const defaultPorcao = item.porcao_customizada || alimento?.porcao || '100';
  const [porcao, setPorcao] = useState(defaultPorcao);
  const [editingObs, setEditingObs] = useState(false);
  const [obs, setObs] = useState(item.observacao || '');
  const obsInputRef = useRef<HTMLInputElement>(null);
  const porcaoDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (editingObs) setTimeout(() => obsInputRef.current?.focus(), 60);
  }, [editingObs]);

  useEffect(() => {
    setPorcao(item.porcao_customizada || alimento?.porcao || '100');
    setObs(item.observacao || '');
  }, [item.porcao_customizada, item.observacao, alimento?.porcao]);

  const handlePorcaoChange = (v: string) => {
    setPorcao(v);
    if (porcaoDebounce.current) clearTimeout(porcaoDebounce.current);
    porcaoDebounce.current = setTimeout(() => {
      if (v && parseFloat(v) > 0) onUpdateGramatura(v);
    }, 600);
  };

  const handleSaveObs = async () => {
    await onUpdateObservacao(obs);
    setEditingObs(false);
  };

  // Valores por 100g
  const base = {
    cal: alimento?.calorias,
    p: alimento?.proteinas,
    c: alimento?.carboidratos,
    g: alimento?.gorduras,
    f: alimento?.fibras,
  };

  // Se o base é por "porcao" do alimento, normalizar para 100g não é trivial sem know how;
  // aqui assumimos base já é referência para calcular (igual à v1 que usa calcNutri(valorBase, gramas)
  // onde "valorBase" é o valor por 100g).
  const v = {
    cal: calcNutri(base.cal, porcao),
    p: calcNutri(base.p, porcao),
    c: calcNutri(base.c, porcao),
    g: calcNutri(base.g, porcao),
    f: calcNutri(base.f, porcao),
  };

  return (
    <motion.div
      className="cad2-row-item"
      custom={index}
      variants={rowFadeIn}
      initial="hidden"
      animate="show"
      exit={{ opacity: 0, x: -8, transition: { duration: 0.15 } }}
      layout
    >
      <span className="cad2-row-item__order" aria-hidden>{index + 1}</span>

      <div className="cad2-row-item__body">
        <span className="cad2-row-item__name">{alimento?.nome || '(Sem nome)'}</span>
        <div className="cad2-row-item__sub">
          {alimento?.categoria && <span>{alimento.categoria}</span>}
          {v.cal != null && <span className="cad2-tag cad2-tag--accent">{v.cal} kcal</span>}
          {v.p != null && <span className="cad2-tag">P: {v.p}g</span>}
          {v.c != null && <span className="cad2-tag">C: {v.c}g</span>}
          {v.g != null && <span className="cad2-tag">G: {v.g}g</span>}
          {v.f != null && <span className="cad2-tag">F: {v.f}g</span>}
        </div>
        {editingObs ? (
          <div className="cad2-inline-obs cad2-inline-obs--editing">
            <input
              ref={obsInputRef}
              type="text"
              value={obs}
              onChange={(e) => setObs(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveObs();
                if (e.key === 'Escape') setEditingObs(false);
              }}
              placeholder="Observação do alimento"
            />
            <button type="button" className="cad2-card__action-btn" onClick={handleSaveObs} title="Salvar"><Check size={12} /></button>
            <button type="button" className="cad2-card__action-btn" onClick={() => setEditingObs(false)} title="Cancelar"><X size={12} /></button>
          </div>
        ) : (
          item.observacao && <span className="cad2-inline-obs">&ldquo;{item.observacao}&rdquo;</span>
        )}
      </div>

      <span className="cad2-inline-num" title="Gramatura">
        <input
          type="number"
          value={porcao}
          onChange={(e) => handlePorcaoChange(e.target.value)}
          min="0"
          step="any"
          aria-label="Gramatura"
        />
        <span>g</span>
      </span>

      <div className="cad2-row-item__actions">
        <button
          type="button"
          className="cad2-card__action-btn cad2-card__action-btn--edit"
          onClick={() => setEditingObs((p) => !p)}
          title="Editar observação"
          aria-label="Editar observação"
        >
          <Pencil size={12} />
        </button>
        <button
          type="button"
          className="cad2-card__action-btn cad2-card__action-btn--delete"
          onClick={onRemove}
          title="Remover"
          aria-label="Remover"
        >
          <Trash2 size={12} />
        </button>
      </div>
    </motion.div>
  );
}
