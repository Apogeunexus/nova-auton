'use client';

import { motion } from 'framer-motion';
import { FileIcon, Paperclip, Upload } from 'lucide-react';
import { rowFadeIn } from '@/components/home2/motion';
import type { ExamAttachment } from '@/hooks/useConsultationRoomActions';

interface ExamsTabProps {
  exams: ExamAttachment[];
  onUpload?: () => void;
}

function fmtSize(kb?: number): string {
  if (!kb) return '';
  if (kb < 1024) return `${kb} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

function fmtDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return iso;
  }
}

export function ExamsTab({ exams, onUpload }: ExamsTabProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
      <button
        type="button"
        onClick={onUpload}
        className="nc2-btn nc2-btn--new-patient"
        style={{ justifyContent: 'center', padding: '0.625rem 0.75rem' }}
      >
        <Upload size={14} /> Anexar exame
      </button>

      {exams.length === 0 ? (
        <div className="nc2-tab-empty">
          <Paperclip size={28} color="var(--h2-text-muted)" />
          <span>Nenhum exame anexado ainda.</span>
        </div>
      ) : (
        exams.map((e, i) => (
          <motion.article
            key={e.id}
            custom={i}
            variants={rowFadeIn}
            initial="hidden"
            animate="show"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.625rem',
              padding: '0.625rem 0.75rem',
              border: '1px solid var(--h2-border-subtle)',
              borderRadius: 'var(--h2-radius)',
              background: 'var(--h2-surface)',
            }}
          >
            <span
              style={{
                width: 32,
                height: 32,
                borderRadius: 'var(--h2-radius-sm)',
                background: 'rgba(71,101,235,0.10)',
                color: '#3653d6',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <FileIcon size={14} />
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  color: 'var(--h2-text)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {e.name}
              </div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--h2-text-muted)' }}>
                {fmtDate(e.uploadedAt)} · {fmtSize(e.sizeKb)}
              </div>
            </div>
          </motion.article>
        ))
      )}
    </div>
  );
}
