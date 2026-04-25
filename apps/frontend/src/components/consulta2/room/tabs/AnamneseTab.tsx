'use client';

import { motion } from 'framer-motion';
import { FileText } from 'lucide-react';
import { rowFadeIn } from '@/components/home2/motion';
import type { Anamnese } from '@/hooks/useConsultationRoomActions';

interface AnamneseTabProps {
  anamneses: Anamnese[];
}

function fmt(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return iso;
  }
}

export function AnamneseTab({ anamneses }: AnamneseTabProps) {
  if (anamneses.length === 0) {
    return (
      <div className="nc2-tab-empty">
        <FileText size={28} color="var(--h2-text-muted)" />
        <span>Nenhuma anamnese registrada ainda.</span>
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
      {anamneses.map((a, i) => (
        <motion.article
          key={a.id}
          custom={i}
          variants={rowFadeIn}
          initial="hidden"
          animate="show"
          style={{
            padding: '0.75rem 0.875rem',
            background: 'var(--h2-bg-tinted)',
            border: '1px solid var(--h2-border-subtle)',
            borderRadius: 'var(--h2-radius)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.375rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--h2-text)' }}>{a.title}</span>
            <span style={{ fontSize: '0.6875rem', color: 'var(--h2-text-muted)', fontWeight: 600 }}>{fmt(a.date)}</span>
          </div>
          <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--h2-text-secondary)', lineHeight: 1.5 }}>
            {a.summary}
          </p>
        </motion.article>
      ))}
    </div>
  );
}
