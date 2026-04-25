'use client';

import { useState, useEffect, useRef } from 'react';
import { Edit, Save, X, Loader2 } from 'lucide-react';
import { cleanText } from '../utils/formatters';
import { useProtocolChanges, EtapaKey } from '../context/ProtocolChangesContext';
import UnpublishedBadge from '../detalhes/components/UnpublishedBadge';

interface Props {
  label: string;
  value: any;
  fieldPath?: string;
  consultaId?: string;
  onSave?: (fieldPath: string, newValue: string, consultaId: string) => Promise<void>;
  editable?: boolean;
  forceEdit?: boolean;
  etapa?: EtapaKey;
}

export default function DataField({ label, value, fieldPath, consultaId, onSave, editable = true, forceEdit = false, etapa }: Props) {
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState('');
  const [saving, setSaving] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { isProtocolCompleted, readOnly, trackChange, fieldHasChange } = useProtocolChanges();

  const displayValue = cleanText(value);
  const isEmpty = !displayValue;
  const originalValueRef = useRef(displayValue);

  // Keep a snapshot of the "original" value as seen when entering edit mode
  useEffect(() => {
    if (!editing) originalValueRef.current = displayValue;
  }, [editing, displayValue]);

  const maybeTrackChange = (newValue: string) => {
    if (!etapa || !fieldPath) return;
    const orig = originalValueRef.current;
    if (orig === newValue) return;
    trackChange(etapa, fieldPath, label, orig, newValue);
  };

  useEffect(() => {
    if (forceEdit && !editing) {
      setEditValue(displayValue);
      originalValueRef.current = displayValue;
      setEditing(true);
    } else if (!forceEdit && editing) {
      // Auto-save on exit from forceEdit mode
      if (editValue !== displayValue && onSave && fieldPath && consultaId) {
        onSave(fieldPath, editValue, consultaId);
        maybeTrackChange(editValue);
      }
      setEditing(false);
    }
  }, [forceEdit]);

  useEffect(() => {
    if (editing && !forceEdit && textareaRef.current) {
      textareaRef.current.focus({ preventScroll: true });
    }
  }, [editing]);

  const startEdit = () => {
    setEditValue(displayValue);
    originalValueRef.current = displayValue;
    setEditing(true);
  };

  const handleSave = async () => {
    if (!onSave || !fieldPath || !consultaId) return;
    setSaving(true);
    try {
      await onSave(fieldPath, editValue, consultaId);
      maybeTrackChange(editValue);
      setEditing(false);
    } catch {} finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditing(false);
    setEditValue('');
  };

  const showUnpublishedBadge = !editing && etapa && fieldPath ? fieldHasChange(etapa, fieldPath) : false;

  // Inline edit mode (when forceEdit from parent) — clean inputs without individual buttons
  if (editing && forceEdit) {
    const isLongField = displayValue.length > 60 || label.toLowerCase().includes('observ') || label.toLowerCase().includes('alerta');

    return (
      <div style={{ marginBottom: '.25rem' }}>
        <div style={{ fontSize: '.625rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.5px', color: 'var(--c2-text-muted, #64748b)', marginBottom: '3px', display: 'flex', alignItems: 'center' }}>
          {label}
          {etapa && fieldPath && fieldHasChange(etapa, fieldPath) && <UnpublishedBadge inline />}
        </div>
        {isLongField ? (
          <textarea
            value={editValue}
            onChange={e => {
              setEditValue(e.target.value);
              if (onSave && fieldPath && consultaId) onSave(fieldPath, e.target.value, consultaId);
              maybeTrackChange(e.target.value);
            }}
            rows={2}
            style={{
              width: '100%', padding: '.5rem .625rem',
              border: '1px solid var(--c2-border, #e5e7eb)',
              borderRadius: '.375rem',
              background: 'var(--c2-input, #fff)', color: 'var(--c2-text, #1e293b)',
              fontSize: '.8125rem', resize: 'vertical', boxSizing: 'border-box', outline: 'none',
              transition: 'border-color .15s',
            }}
            onFocus={e => e.currentTarget.style.borderColor = 'var(--c2-primary, #1e3a5f)'}
            onBlur={e => e.currentTarget.style.borderColor = 'var(--c2-border, #e5e7eb)'}
          />
        ) : (
          <input
            type="text"
            value={editValue}
            onChange={e => {
              setEditValue(e.target.value);
              if (onSave && fieldPath && consultaId) onSave(fieldPath, e.target.value, consultaId);
              maybeTrackChange(e.target.value);
            }}
            style={{
              width: '100%', padding: '.4rem .625rem',
              border: '1px solid var(--c2-border, #e5e7eb)',
              borderRadius: '.375rem',
              background: 'var(--c2-input, #fff)', color: 'var(--c2-text, #1e293b)',
              fontSize: '.8125rem', boxSizing: 'border-box', outline: 'none',
              transition: 'border-color .15s',
            }}
            onFocus={e => e.currentTarget.style.borderColor = 'var(--c2-primary, #1e3a5f)'}
            onBlur={e => e.currentTarget.style.borderColor = 'var(--c2-border, #e5e7eb)'}
          />
        )}
      </div>
    );
  }

  // Manual edit mode (when user clicks to edit individually) — with save/cancel buttons
  if (editing) {
    return (
      <div style={{ marginBottom: '.75rem' }}>
        <div style={{ fontSize: '.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.5px', color: 'var(--c2-text-muted, #64748b)', marginBottom: '4px' }}>{label}</div>
        <textarea
          value={editValue}
          onChange={e => setEditValue(e.target.value)}
          rows={3}
          ref={textareaRef}
          style={{ width: '100%', padding: '.625rem', border: '1px solid var(--c2-primary, #1e3a5f)', borderRadius: 'var(--c2-radius-sm, .5rem)', background: 'var(--c2-surface, #fafbfc)', color: 'var(--c2-text, #1e293b)', fontSize: '.875rem', resize: 'vertical', boxSizing: 'border-box', outline: 'none' }}
        />
        <div style={{ display: 'flex', gap: '.375rem', marginTop: '.375rem', justifyContent: 'flex-end' }}>
          <button className="c2-btn c2-btn-sm c2-btn-secondary" onClick={handleCancel} disabled={saving}><X size={12} /> Cancelar</button>
          <button className="c2-btn c2-btn-sm c2-btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 size={12} style={{ animation: 'c2-spin .8s linear infinite' }} /> : <Save size={12} />} Salvar
          </button>
        </div>
      </div>
    );
  }

  // Read-only mode
  const canEdit = editable && !readOnly && !!onSave && !!fieldPath;

  return (
    <div
      onClick={canEdit ? startEdit : undefined}
      style={{
        marginBottom: '.75rem',
        cursor: canEdit ? 'text' : 'default',
        borderRadius: 'var(--c2-radius-sm, 4px)',
        padding: '.25rem .375rem',
        transition: 'background .15s ease',
        background: showUnpublishedBadge ? 'rgba(245,158,11,.04)' : 'transparent',
        boxShadow: showUnpublishedBadge ? 'inset 2px 0 0 #f59e0b' : 'none',
      }}
      onMouseEnter={e => { if (canEdit && !showUnpublishedBadge) e.currentTarget.style.background = 'rgba(30,58,95,.03)'; }}
      onMouseLeave={e => { e.currentTarget.style.background = showUnpublishedBadge ? 'rgba(245,158,11,.04)' : 'transparent'; }}
      title={canEdit ? 'Clique para editar' : undefined}
    >
      <div style={{ fontSize: '.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.5px', color: 'var(--c2-text-muted, #64748b)', marginBottom: '3px', display: 'flex', alignItems: 'center' }}>
        {label}
        {showUnpublishedBadge && <UnpublishedBadge />}
      </div>
      <div style={{ fontSize: '.875rem', color: isEmpty ? 'var(--c2-text-muted, #64748b)' : 'var(--c2-text, #1e293b)', fontStyle: isEmpty ? 'italic' : 'normal', lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-word', overflowWrap: 'anywhere' }}>
        {isEmpty ? 'Não informado' : displayValue}
      </div>
    </div>
  );
}
