'use client';

import { useEffect, useRef } from 'react';
import { ScrollText, Loader2 } from 'lucide-react';
import { formatChunkTime, type TranscriptChunk } from '@/hooks/useConsultationRoomActions';

interface TranscriptTabProps {
  chunks: TranscriptChunk[];
}

export function TranscriptTab({ chunks }: TranscriptTabProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [chunks.length]);

  if (chunks.length === 0) {
    return (
      <div className="nc2-tab-empty">
        <ScrollText size={28} color="var(--h2-text-muted)" />
        <span>A transcrição começará quando a fala for detectada.</span>
        <span className="nc2-transcript-card__waiting" style={{ marginTop: '0.5rem' }}>
          <Loader2 size={12} />
          Aguardando áudio...
        </span>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
      {chunks.map((c) => (
        <div key={c.id} className="nc2-transcript-chunk">
          <div className="nc2-transcript-chunk__head">
            <span className={`nc2-speaker-pill nc2-speaker-pill--${c.speaker}`}>
              {c.speaker === 'medico' ? 'Médico' : 'Paciente'}
            </span>
            <span className="nc2-transcript-chunk__time">{formatChunkTime(c.timestamp)}</span>
          </div>
          <div className="nc2-transcript-chunk__text">{c.text}</div>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
