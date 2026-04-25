'use client';

import { useState } from 'react';
import { Sparkles, User as UserIcon, Copy, Check, AlertCircle } from 'lucide-react';
import type { Message } from '../types';
import { renderMarkdown } from '../utils/renderMarkdown';
import { formatFullDateTime } from '../utils/formatRelativeTime';
import { getAgentById } from '../data/agents';
import AgentIcon from './AgentIcon';

interface Props {
  message: Message;
  onRetry?: () => void;
  /** Usado quando a mensagem não tem agentId (ex.: seeds antigos). */
  fallbackAgentId?: string;
}

export default function MessageBubble({ message, onRetry, fallbackAgentId }: Props) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';
  const isError = message.status === 'error';
  const isStreaming = message.status === 'streaming';
  const effectiveAgentId = message.agentId ?? fallbackAgentId;

  if (isSystem) {
    return (
      <div
        className="cia-system-line"
        style={{
          alignSelf: 'center',
          padding: '6px 14px',
          fontSize: 12,
          color: 'var(--c2-text-muted)',
          background: 'rgba(30, 58, 95, 0.04)',
          border: '1px solid var(--c2-border)',
          borderRadius: 100,
          margin: '4px auto',
          textAlign: 'center',
        }}
        title={formatFullDateTime(message.createdAt)}
      >
        {renderMarkdown(message.content)}
      </div>
    );
  }

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(message.content);
      } else {
        const ta = document.createElement('textarea');
        ta.value = message.content;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  return (
    <div
      className="cia-bubble-row"
      style={{
        display: 'flex',
        gap: '.625rem',
        alignItems: 'flex-start',
        flexDirection: isUser ? 'row-reverse' : 'row',
      }}
    >
      {(() => {
        const agent = !isUser && effectiveAgentId ? getAgentById(effectiveAgentId) : null;
        const avatarBg = isUser
          ? 'linear-gradient(180deg, #1e3a5f, #172c48)'
          : agent?.accent
          ? `${agent.accent}18`
          : 'rgba(30,58,95,.08)';
        const avatarColor = isUser ? '#fff' : agent?.accent ?? '#1e3a5f';
        return (
          <div
            aria-hidden
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              flexShrink: 0,
              background: avatarBg,
              color: avatarColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginTop: 2,
            }}
          >
            {isUser ? (
              <UserIcon size={13} />
            ) : agent ? (
              <AgentIcon icon={agent.icon} size={13} />
            ) : (
              <Sparkles size={13} />
            )}
          </div>
        );
      })()}

      <div style={{ maxWidth: '78%', display: 'flex', flexDirection: 'column', alignItems: isUser ? 'flex-end' : 'flex-start', gap: 4 }}>
        {!isUser && effectiveAgentId && (() => {
          const agent = getAgentById(effectiveAgentId);
          return (
            <span
              className="cia-agent-label"
              style={agent.accent ? { color: agent.accent, borderColor: `${agent.accent}40` } : undefined}
            >
              <AgentIcon icon={agent.icon} size={10} />
              {agent.name}
            </span>
          );
        })()}
        <div
          className="cia-bubble"
          title={formatFullDateTime(message.createdAt)}
          style={{
            padding: '12px 16px',
            borderRadius: isUser ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
            background: isUser
              ? 'linear-gradient(180deg, #1e3a5f 0%, #172c48 100%)'
              : '#ffffff',
            color: isUser ? '#FFFFFF' : '#1f1d2a',
            fontSize: '.9rem',
            lineHeight: 1.6,
            wordBreak: 'break-word',
            whiteSpace: 'pre-wrap',
            border: isError ? '1px solid #fecaca' : isUser ? 'none' : '1px solid rgba(216,215,219,.4)',
          }}
        >
          {isError ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#b91c1c' }}>
              <AlertCircle size={14} />
              <span>Falha na geração da resposta.</span>
            </div>
          ) : (
            <>
              {renderMarkdown(message.content)}
              {isStreaming && (
                <span className="cia-caret" aria-hidden>
                  ▍
                </span>
              )}
            </>
          )}
        </div>

        {!isUser && !isError && !isStreaming && message.content && (
          <button
            onClick={handleCopy}
            className="cia-copy-btn"
            title="Copiar resposta"
            aria-label="Copiar resposta"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              background: 'transparent',
              border: 'none',
              padding: '2px 6px',
              cursor: 'pointer',
              color: 'var(--c2-text-muted)',
              fontSize: 11,
              borderRadius: 4,
            }}
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? 'Copiado' : 'Copiar'}
          </button>
        )}

        {!isUser && isError && onRetry && (
          <button
            onClick={onRetry}
            style={{
              background: 'transparent',
              border: '1px solid var(--c2-border)',
              padding: '4px 10px',
              cursor: 'pointer',
              color: 'var(--c2-text)',
              fontSize: 12,
              borderRadius: 6,
            }}
          >
            Tentar novamente
          </button>
        )}
      </div>
    </div>
  );
}
