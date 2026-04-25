'use client';

import { useRef, useEffect } from 'react';
import { X, Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import type { ChatMessage } from '../types';

interface Props {
  show: boolean;
  fieldLabel?: string;
  messages: ChatMessage[];
  input: string;
  isTyping: boolean;
  onInputChange: (val: string) => void;
  onSend: () => void;
  onClose: () => void;
}

export default function AIChatSidebar({ show, fieldLabel, messages, input, isTyping, onInputChange, onSend, onClose }: Props) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  if (!show) return null;

  return (
    <div style={{
      position: 'fixed', top: 0, right: 0, bottom: 0, width: 380,
      background: 'var(--c2-surface)', borderLeft: '1px solid var(--c2-border)',
      display: 'flex', flexDirection: 'column', zIndex: 1000,
      boxShadow: '-4px 0 20px rgba(0,0,0,.08)',
      animation: 'c2-fadeIn .2s ease forwards',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 1.25rem', borderBottom: '1px solid var(--c2-border)', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
          <Sparkles size={16} style={{ color: 'var(--c2-primary)' }} />
          <span style={{ fontSize: '.875rem', fontWeight: 700, color: 'var(--c2-text)' }}>Assistente IA</span>
        </div>
        <button onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--c2-text-muted)', padding: '4px' }}><X size={18} /></button>
      </div>

      {/* Field indicator */}
      {fieldLabel && (
        <div style={{ padding: '.625rem 1.25rem', background: 'var(--c2-bg)', borderBottom: '1px solid var(--c2-border)', fontSize: '.75rem', color: 'var(--c2-text-muted)' }}>
          Editando: <strong style={{ color: 'var(--c2-text)' }}>{fieldLabel}</strong>
        </div>
      )}

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ display: 'flex', gap: '.5rem', alignItems: 'flex-start', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
            <div style={{
              width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
              background: msg.role === 'user' ? 'var(--c2-primary)' : msg.role === 'assistant' ? 'rgba(30,58,95,.1)' : 'var(--c2-bg)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: msg.role === 'user' ? '#fff' : 'var(--c2-primary)',
            }}>
              {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
            </div>
            <div style={{
              maxWidth: '80%', padding: '.625rem .875rem',
              borderRadius: msg.role === 'user' ? '.75rem .75rem 0 .75rem' : '.75rem .75rem .75rem 0',
              background: msg.role === 'user' ? 'var(--c2-primary)' : 'var(--c2-bg)',
              color: msg.role === 'user' ? '#fff' : 'var(--c2-text)',
              fontSize: '.8125rem', lineHeight: 1.5,
            }}>
              {msg.content}
            </div>
          </div>
        ))}
        {isTyping && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', fontSize: '.75rem', color: 'var(--c2-text-muted)' }}>
            <Loader2 size={14} style={{ animation: 'c2-spin .8s linear infinite' }} /> Analisando...
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <div style={{ padding: '.75rem 1.25rem', borderTop: '1px solid var(--c2-border)', display: 'flex', gap: '.5rem', flexShrink: 0 }}>
        <textarea
          value={input}
          onChange={e => onInputChange(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onSend(); } }}
          placeholder="Pergunte ao assistente..."
          rows={1}
          style={{
            flex: 1, padding: '.5rem .75rem', border: '1px solid var(--c2-border)', borderRadius: 'var(--c2-radius-sm)',
            background: 'var(--c2-input)', color: 'var(--c2-text)', fontSize: '.8125rem',
            resize: 'none', outline: 'none', boxSizing: 'border-box',
          }}
        />
        <button
          onClick={onSend}
          disabled={!input.trim() || isTyping}
          className="c2-btn c2-btn-primary"
          style={{ padding: '.5rem .75rem' }}
        >
          <Send size={14} />
        </button>
      </div>
    </div>
  );
}
