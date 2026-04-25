'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Clock, Dumbbell, Pencil, Trash2, X } from 'lucide-react';
import { rowFadeIn } from '@/components/home2/motion';
import type { TreinoExercicio } from '../types';

interface TreinoExerciseRowProps {
  item: TreinoExercicio;
  index: number;
  onUpdate: (data: { series?: number; repeticoes?: string; descanso?: string; observacao?: string }) => Promise<void>;
  onRemove: () => Promise<void>;
}

export function TreinoExerciseRow({ item, index, onUpdate, onRemove }: TreinoExerciseRowProps) {
  const ex = item.cadastro_exercicios;
  const [series, setSeries] = useState<string>(item.series?.toString() || '');
  const [repeticoes, setRepeticoes] = useState<string>(item.repeticoes || '');
  const [descanso, setDescanso] = useState<string>(item.descanso || '');
  const [obs, setObs] = useState<string>(item.observacao || '');
  const [editingObs, setEditingObs] = useState(false);
  const obsRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (editingObs) setTimeout(() => obsRef.current?.focus(), 60);
  }, [editingObs]);

  useEffect(() => {
    setSeries(item.series?.toString() || '');
    setRepeticoes(item.repeticoes || '');
    setDescanso(item.descanso || '');
    setObs(item.observacao || '');
  }, [item.series, item.repeticoes, item.descanso, item.observacao]);

  const scheduleSave = (patch: any) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => onUpdate(patch), 600);
  };

  const handleSaveObs = async () => {
    await onUpdate({ observacao: obs });
    setEditingObs(false);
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
        <span className="cad2-row-item__name">{ex?.nome || '(Sem nome)'}</span>
        <div className="cad2-row-item__sub">
          {ex?.grupo_muscular && <span className="cad2-tag">{ex.grupo_muscular}</span>}
          {ex?.equipamento && <span className="cad2-tag cad2-tag--subtle">{ex.equipamento}</span>}
        </div>
        {editingObs ? (
          <div className="cad2-inline-obs cad2-inline-obs--editing">
            <input
              ref={obsRef}
              type="text"
              value={obs}
              onChange={(e) => setObs(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveObs();
                if (e.key === 'Escape') setEditingObs(false);
              }}
              placeholder="Observação"
            />
            <button type="button" className="cad2-card__action-btn" onClick={handleSaveObs} title="Salvar"><Check size={12} /></button>
            <button type="button" className="cad2-card__action-btn" onClick={() => setEditingObs(false)} title="Cancelar"><X size={12} /></button>
          </div>
        ) : (
          item.observacao && <span className="cad2-inline-obs">&ldquo;{item.observacao}&rdquo;</span>
        )}
      </div>

      <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
        <span className="cad2-inline-num" title="Séries">
          <Dumbbell size={11} style={{ marginRight: 2 }} />
          <input
            type="number"
            value={series}
            onChange={(e) => {
              setSeries(e.target.value);
              const n = parseInt(e.target.value, 10);
              if (!isNaN(n)) scheduleSave({ series: n });
            }}
            placeholder="×"
            min="0"
            aria-label="Séries"
            style={{ width: 36 }}
          />
        </span>

        <span className="cad2-inline-num" title="Repetições">
          <input
            type="text"
            value={repeticoes}
            onChange={(e) => {
              setRepeticoes(e.target.value);
              scheduleSave({ repeticoes: e.target.value });
            }}
            placeholder="rep"
            aria-label="Repetições"
            style={{ width: 56, textAlign: 'left' }}
          />
        </span>

        <span className="cad2-inline-num" title="Descanso">
          <Clock size={11} style={{ marginRight: 2 }} />
          <input
            type="text"
            value={descanso}
            onChange={(e) => {
              setDescanso(e.target.value);
              scheduleSave({ descanso: e.target.value });
            }}
            placeholder="1min"
            aria-label="Descanso"
            style={{ width: 52, textAlign: 'left' }}
          />
        </span>
      </div>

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
