'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock, Plus, X } from 'lucide-react';
import { rowFadeIn } from '@/components/home2/motion';

interface HorariosInputProps {
  value: string[];
  onChange: (v: string[]) => void;
}

export function HorariosInput({ value, onChange }: HorariosInputProps) {
  const [time, setTime] = useState('08:00');

  const add = () => {
    if (!time) return;
    if (value.includes(time)) return;
    const next = [...value, time].sort();
    onChange(next);
  };

  const remove = (t: string) => {
    onChange(value.filter((v) => v !== t));
  };

  return (
    <div className="cad2-horarios">
      <AnimatePresence>
        {value.map((t, i) => (
          <motion.span
            key={t}
            className="cad2-horarios__chip"
            variants={rowFadeIn}
            custom={i}
            initial="hidden"
            animate="show"
            exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.12 } }}
            layout
          >
            <Clock size={11} aria-hidden /> {t}
            <button type="button" onClick={() => remove(t)} aria-label={`Remover ${t}`}>
              <X size={11} />
            </button>
          </motion.span>
        ))}
      </AnimatePresence>
      <span className="cad2-horarios__add">
        <input type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="Novo horário" />
        <button
          type="button"
          className="cad2-horarios__add-btn"
          onClick={add}
          disabled={!time || value.includes(time)}
          title="Adicionar horário"
        >
          <Plus size={13} />
        </button>
      </span>
    </div>
  );
}
