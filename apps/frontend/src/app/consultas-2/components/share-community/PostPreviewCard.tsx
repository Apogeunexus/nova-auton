'use client';

import { Heart, MessageCircle, Share2, User as UserIcon } from 'lucide-react';
import type { CommunityPostDraft } from './types';
import { CATEGORY_LABELS } from './types';

interface Props {
  draft: CommunityPostDraft;
  authorName?: string;
}

export default function PostPreviewCard({ draft, authorName = 'Dr. Demo' }: Props) {
  return (
    <div
      className="c2d-share-modal__preview"
      style={{
        border: '1px solid var(--c2-border, #e5e7eb)',
        borderRadius: 12,
        background: '#fff',
        overflow: 'hidden',
        boxShadow: '0 2px 8px rgba(0,0,0,.04)',
      }}
    >
      {/* Badge prévia */}
      <div
        className="c2d-share-modal__preview-badge"
        style={{
          background: 'rgba(30, 58, 95, .06)',
          padding: '6px 16px',
          fontSize: 11,
          fontWeight: 600,
          color: 'var(--c2-primary, #1e3a5f)',
          textTransform: 'uppercase',
          letterSpacing: '.04em',
          borderBottom: '1px solid var(--c2-border, #e5e7eb)',
        }}
      >
        Prévia — este post será publicado na Comunidade Auton
      </div>

      <div style={{ padding: '16px 20px' }}>
        {/* Header do post */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: 'var(--c2-primary, #1e3a5f)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <UserIcon size={18} />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--c2-text, #1a1a1a)' }}>
              {authorName}
            </div>
            <div style={{ fontSize: 11, color: 'var(--c2-text-muted, #64748b)' }}>
              agora · {CATEGORY_LABELS[draft.category]}
            </div>
          </div>
        </div>

        {/* Título */}
        <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--c2-text, #1a1a1a)', margin: '0 0 10px' }}>
          {draft.title || 'Sem título'}
        </h3>

        {/* Conteúdo */}
        <div
          style={{
            fontSize: 13.5,
            lineHeight: 1.6,
            color: 'var(--c2-text, #1a1a1a)',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            maxHeight: 300,
            overflowY: 'auto',
          }}
        >
          {draft.content.split('\n').map((line, i) => {
            if (line.startsWith('**') && line.endsWith('**')) {
              return (
                <div key={i} style={{ fontWeight: 700, marginTop: i > 0 ? 8 : 0, marginBottom: 2 }}>
                  {line.replace(/\*\*/g, '')}
                </div>
              );
            }
            if (line === '---') {
              return <hr key={i} className="c2d-share-modal__preview-hr" style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '10px 0' }} />;
            }
            if (!line.trim()) return <div key={i} style={{ height: 6 }} />;
            return <div key={i}>{line}</div>;
          })}
        </div>

        {/* Tags */}
        {draft.tags.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 12 }}>
            {draft.tags.map((t) => (
              <span
                key={t}
                className="c2d-share-modal__preview-tag"
                style={{
                  padding: '2px 10px',
                  borderRadius: 100,
                  background: 'rgba(30, 58, 95, .08)',
                  color: '#1e3a5f',
                  fontSize: 11,
                  fontWeight: 600,
                }}
              >
                #{t}
              </span>
            ))}
          </div>
        )}

        {/* Interações (zeradas) */}
        <div
          className="c2d-share-modal__preview-stats"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            marginTop: 14,
            paddingTop: 12,
            borderTop: '1px solid #f1f5f9',
            color: 'var(--c2-text-muted, #64748b)',
            fontSize: 12,
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Heart size={14} /> 0
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <MessageCircle size={14} /> 0
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Share2 size={14} /> 0
          </span>
        </div>
      </div>
    </div>
  );
}
