'use client';

import { useEffect, useRef, useState } from 'react';
import { Send, Square, Paperclip, Mic, StopCircle } from 'lucide-react';
import { MAX_CONTENT_LENGTH } from '../types';

interface Props {
  value: string;
  onChange: (value: string) => void;
  onSend: (override?: string) => void;
  onCancel?: () => void;
  isTyping: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  contextChips?: React.ReactNode;
}

const LINE_HEIGHT = 20;
const MIN_HEIGHT = 44;
const MAX_HEIGHT = 180; // ~6 linhas

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDuration(seconds: number): string {
  const mm = Math.floor(seconds / 60);
  const ss = seconds % 60;
  return `${mm}:${ss.toString().padStart(2, '0')}`;
}

export default function ChatInput({ value, onChange, onSend, onCancel, isTyping, disabled, autoFocus, contextChips }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [recording, setRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    const newHeight = Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, el.scrollHeight));
    el.style.height = newHeight + 'px';
  }, [value]);

  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus]);

  // Timer de gravação (mock)
  useEffect(() => {
    if (!recording) return;
    const interval = setInterval(() => setRecSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [recording]);

  const remaining = MAX_CONTENT_LENGTH - value.length;
  const nearLimit = remaining < 500;
  const canSend = value.trim().length > 0 && !isTyping && !disabled && !recording;

  const handleFileClick = () => {
    if (isTyping || disabled || recording) return;
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onSend(`📎 **Anexo:** ${file.name} _(${formatFileSize(file.size)})_`);
    e.target.value = '';
  };

  const handleMicClick = () => {
    if (isTyping || disabled) return;
    if (!recording) {
      setRecording(true);
      setRecSeconds(0);
    } else {
      const duration = recSeconds;
      setRecording(false);
      setRecSeconds(0);
      if (duration > 0) {
        onSend(`🎤 **Mensagem de áudio** _(${formatDuration(duration)})_`);
      }
    }
  };

  const handleMicCancel = () => {
    setRecording(false);
    setRecSeconds(0);
  };

  return (
    <div className="cia-input-wrap">
      <div className="cia-input-inner">
        {contextChips && !recording && (
          <div className="cia-input-chips">
            {contextChips}
          </div>
        )}
        <div className={`cia-input-box ${recording ? 'is-recording' : ''}`}>
          <div className="cia-input-row">
          {recording ? (
            <div className="cia-recording-view">
              <div className="cia-recording-indicator">
                <span className="cia-recording-dot" />
                <span className="cia-recording-label">Gravando…</span>
                <span className="cia-recording-time">{formatDuration(recSeconds)}</span>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  onClick={handleMicCancel}
                  className="cia-btn cia-btn-secondary"
                  aria-label="Cancelar gravação"
                  title="Cancelar"
                  type="button"
                  style={{ padding: 8, minWidth: 40, minHeight: 40, borderRadius: 10 }}
                >
                  <Square size={14} />
                </button>
                <button
                  onClick={handleMicClick}
                  className="cia-btn cia-btn-primary"
                  aria-label="Enviar áudio"
                  title="Enviar áudio"
                  type="button"
                  style={{ padding: 8, minWidth: 40, minHeight: 40, borderRadius: 10 }}
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          ) : (
            <>
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileChange}
                style={{ display: 'none' }}
                accept="*/*"
              />
              <button
                onClick={handleFileClick}
                disabled={isTyping || disabled}
                aria-label="Anexar arquivo"
                title="Anexar arquivo"
                type="button"
                className="cia-input-action-btn"
              >
                <Paperclip size={18} />
              </button>

              <textarea
                ref={ref}
                value={value}
                onChange={(e) => {
                  const next = e.target.value;
                  if (next.length <= MAX_CONTENT_LENGTH) onChange(next);
                  else onChange(next.slice(0, MAX_CONTENT_LENGTH));
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    if (canSend) onSend();
                  }
                }}
                placeholder={isTyping ? 'Aguardando resposta...' : 'Pergunte algo...'}
                rows={1}
                disabled={disabled}
                className="cia-input-textarea"
                style={{
                  maxHeight: MAX_HEIGHT,
                  overflowY: value.length > 200 ? 'auto' : 'hidden',
                }}
              />

              {!value.trim() && !isTyping && (
                <button
                  onClick={handleMicClick}
                  disabled={isTyping || disabled}
                  aria-label="Gravar mensagem de áudio"
                  title="Gravar áudio"
                  type="button"
                  className="cia-input-action-btn"
                >
                  <Mic size={18} />
                </button>
              )}

              {isTyping && onCancel ? (
                <button
                  onClick={onCancel}
                  aria-label="Parar geração"
                  title="Parar geração"
                  className="cia-btn cia-btn-secondary"
                  type="button"
                  style={{ padding: 8, minWidth: 40, minHeight: 40, borderRadius: 10 }}
                >
                  <StopCircle size={16} />
                </button>
              ) : (
                <button
                  onClick={() => onSend()}
                  disabled={!canSend}
                  aria-label="Enviar mensagem"
                  title="Enviar (Enter)"
                  className="cia-btn cia-btn-primary"
                  type="button"
                  style={{
                    padding: 8,
                    minWidth: 40,
                    minHeight: 40,
                    borderRadius: 10,
                    opacity: canSend ? 1 : 0.5,
                  }}
                >
                  <Send size={16} />
                </button>
              )}
            </>
          )}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: 8,
            fontSize: 11,
            color: nearLimit ? '#dc2626' : 'var(--c2-text-muted)',
            padding: '0 4px',
          }}
        >
          <span>
            {recording
              ? 'Clique em enviar para anexar o áudio, ou no quadrado para cancelar.'
              : 'Pressione Enter para enviar • Shift+Enter para quebrar linha'}
          </span>
          <span>{value.length} / {MAX_CONTENT_LENGTH}</span>
        </div>
      </div>
    </div>
  );
}
