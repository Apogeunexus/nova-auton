'use client';

import { motion } from 'framer-motion';
import { Sparkles, Stethoscope, BookOpen, Clock3, ThumbsUp, ThumbsDown } from 'lucide-react';
import { rowFadeIn } from '@/components/home2/motion';
import type { AISuggestion } from '@/hooks/useConsultationRoomActions';

interface SuggestionsTabProps {
  suggestions: AISuggestion[];
}

const ICONS = {
  diagnostic: Stethoscope,
  protocol: BookOpen,
  followup: Clock3,
};

const LABELS = {
  diagnostic: 'Diagnóstico',
  protocol: 'Protocolo',
  followup: 'Acompanhamento',
};

export function SuggestionsTab({ suggestions }: SuggestionsTabProps) {
  if (suggestions.length === 0) {
    return (
      <div className="nc2-tab-empty">
        <Sparkles size={28} color="var(--h2-text-muted)" />
        <span>A IA vai sugerir insights conforme a consulta avança.</span>
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
      {suggestions.map((s, i) => {
        const Icon = ICONS[s.kind];
        return (
          <motion.article
            key={s.id}
            custom={i}
            variants={rowFadeIn}
            initial="hidden"
            animate="show"
            style={{
              padding: '0.875rem',
              background: 'var(--h2-surface)',
              border: '1px solid var(--h2-border)',
              borderLeft: '3px solid var(--h2-action)',
              borderRadius: 'var(--h2-radius)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 6,
                  background: 'rgba(71,101,235,0.10)',
                  color: '#3653d6',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon size={12} />
              </span>
              <span
                style={{
                  fontSize: '0.625rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: 'var(--h2-text-muted)',
                }}
              >
                {LABELS[s.kind]}
              </span>
            </div>
            <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--h2-text)', lineHeight: 1.35 }}>
              {s.title}
            </div>
            <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--h2-text-secondary)', lineHeight: 1.5 }}>
              {s.body}
            </p>
            <div style={{ display: 'flex', gap: '0.3rem', paddingTop: 2 }}>
              <button type="button" className="nc2-room-action-btn" style={{ flex: 'initial', padding: '4px 8px' }}>
                <ThumbsUp size={12} /> Útil
              </button>
              <button type="button" className="nc2-room-action-btn" style={{ flex: 'initial', padding: '4px 8px' }}>
                <ThumbsDown size={12} /> Descartar
              </button>
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}
