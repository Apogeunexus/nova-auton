'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { rowFadeIn } from '@/components/home2/motion';

interface TagInputProps {
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}

export function TagInput({ value, onChange, placeholder = 'Adicionar tag e Enter' }: TagInputProps) {
  const [input, setInput] = useState('');

  const add = () => {
    const t = input.trim();
    if (!t) return;
    if (value.includes(t)) return;
    onChange([...value, t]);
    setInput('');
  };

  const remove = (tag: string) => onChange(value.filter((v) => v !== tag));

  return (
    <div className="cad2-tag-input">
      <AnimatePresence>
        {value.map((tag, i) => (
          <motion.span
            key={tag}
            className="cad2-tag-input__chip"
            variants={rowFadeIn}
            custom={i}
            initial="hidden"
            animate="show"
            exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.12 } }}
            layout
          >
            {tag}
            <button type="button" onClick={() => remove(tag)} aria-label={`Remover ${tag}`}>
              <X size={11} />
            </button>
          </motion.span>
        ))}
      </AnimatePresence>
      <input
        type="text"
        className="cad2-tag-input__input"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            add();
          } else if (e.key === 'Backspace' && !input && value.length > 0) {
            remove(value[value.length - 1]);
          }
        }}
        onBlur={() => input.trim() && add()}
        placeholder={placeholder}
      />
    </div>
  );
}
