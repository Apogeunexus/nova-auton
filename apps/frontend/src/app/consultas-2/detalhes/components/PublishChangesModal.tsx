'use client';

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, CheckCircle, Loader2, ArrowRight, AlertCircle } from 'lucide-react';
import { useProtocolChanges, ETAPA_LABELS, EtapaKey } from '../../context/ProtocolChangesContext';

interface Props {
  open: boolean;
  onClose: () => void;
  onPublished?: () => void;
}

export default function PublishChangesModal({ open, onClose, onPublished }: Props) {
  const { changes, publishChanges, totalChangesCount } = useProtocolChanges();
  const [publishing, setPublishing] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!open) return null;

  const handlePublish = async () => {
    setPublishing(true);
    try {
      await publishChanges();
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
        onPublished?.();
      }, 1400);
    } finally {
      setPublishing(false);
    }
  };

  const handleClose = () => {
    if (publishing) return;
    onClose();
  };

  const etapaEntries = (Object.entries(changes) as [EtapaKey, Record<string, any>][])
    .filter(([, fields]) => fields && Object.keys(fields).length > 0);

  const content = (
    <div
      onClick={handleClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 99999,
        background: 'rgba(0,0,0,.45)', backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#fff', borderRadius: 16, width: '100%', maxWidth: 560,
          maxHeight: '85vh', display: 'flex', flexDirection: 'column',
          boxShadow: '0 24px 64px rgba(0,0,0,.25)', overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{
          padding: '1.25rem 1.5rem', borderBottom: '1px solid #e5e7eb',
          display: 'flex', alignItems: 'center', gap: '.75rem',
        }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: 'rgba(245,158,11,.1)', color: '#f59e0b',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <AlertCircle size={20} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#1e293b' }}>
              Publicar Alterações no Protocolo
            </h3>
            <p style={{ margin: 0, fontSize: '.8125rem', color: '#64748b', marginTop: 2 }}>
              {totalChangesCount} {totalChangesCount === 1 ? 'alteração pendente' : 'alterações pendentes'}
            </p>
          </div>
          <button
            onClick={handleClose}
            disabled={publishing}
            style={{
              background: 'none', border: 'none', cursor: publishing ? 'default' : 'pointer',
              color: '#64748b', padding: 4, display: 'flex', opacity: publishing ? .5 : 1,
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        {success ? (
          <div style={{ padding: '3rem 2rem', textAlign: 'center' }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%', margin: '0 auto 1rem',
              background: 'rgba(34,197,94,.1)', color: '#16a34a',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <CheckCircle size={32} />
            </div>
            <h4 style={{ margin: 0, fontSize: '1.0625rem', fontWeight: 700, color: '#1e293b' }}>
              Alterações publicadas
            </h4>
            <p style={{ margin: '.5rem 0 0', fontSize: '.875rem', color: '#64748b' }}>
              O protocolo foi atualizado com sucesso.
            </p>
          </div>
        ) : (
          <>
            <div style={{ padding: '1rem 1.5rem', background: '#fef9c3', borderBottom: '1px solid #fde68a' }}>
              <p style={{ margin: 0, fontSize: '.875rem', color: '#854d0e', fontWeight: 500 }}>
                Deseja publicar as alterações realizadas? Os campos abaixo serão atualizados no protocolo do paciente.
              </p>
            </div>

            <div style={{ flex: 1, overflow: 'auto', padding: '1rem 1.5rem' }}>
              {etapaEntries.length === 0 ? (
                <p style={{ color: '#64748b', fontSize: '.875rem', textAlign: 'center', padding: '2rem 0' }}>
                  Nenhuma alteração pendente.
                </p>
              ) : etapaEntries.map(([etapa, fields]) => (
                <div key={etapa} style={{ marginBottom: '1.25rem' }}>
                  <div style={{
                    fontSize: '.6875rem', fontWeight: 700, textTransform: 'uppercase',
                    letterSpacing: '.5px', color: '#64748b', marginBottom: '.5rem',
                    display: 'flex', alignItems: 'center', gap: 8,
                  }}>
                    {ETAPA_LABELS[etapa]}
                    <span style={{
                      background: '#f3f4f6', color: '#374151', fontSize: '.625rem',
                      padding: '1px 7px', borderRadius: 10, fontWeight: 600,
                    }}>
                      {Object.keys(fields).length}
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '.5rem' }}>
                    {Object.entries(fields).map(([fieldPath, change]) => (
                      <div
                        key={fieldPath}
                        style={{
                          padding: '.625rem .75rem',
                          border: '1px solid #e5e7eb', borderRadius: 8,
                          background: '#fafafa',
                        }}
                      >
                        <div style={{ fontSize: '.75rem', fontWeight: 600, color: '#374151', marginBottom: 4 }}>
                          {change.label}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: '.8125rem' }}>
                          <span style={{
                            color: '#94a3b8', textDecoration: 'line-through',
                            maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                          }}>
                            {change.oldValue || '(vazio)'}
                          </span>
                          <ArrowRight size={12} style={{ color: '#94a3b8', flexShrink: 0 }} />
                          <span style={{
                            color: '#15803d', fontWeight: 600,
                            maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                          }}>
                            {change.newValue || '(vazio)'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div style={{
              padding: '1rem 1.5rem', borderTop: '1px solid #e5e7eb',
              display: 'flex', gap: '.5rem', justifyContent: 'flex-end',
            }}>
              <button
                onClick={handleClose}
                disabled={publishing}
                style={{
                  padding: '.5rem 1rem', border: '1px solid #e5e7eb',
                  borderRadius: 8, background: '#fff', color: '#374151',
                  fontSize: '.875rem', fontWeight: 600, cursor: publishing ? 'default' : 'pointer',
                  opacity: publishing ? .5 : 1,
                }}
              >
                Cancelar
              </button>
              <button
                onClick={handlePublish}
                disabled={publishing || totalChangesCount === 0}
                style={{
                  padding: '.5rem 1.25rem', border: 'none',
                  borderRadius: 8, background: '#16a34a', color: '#fff',
                  fontSize: '.875rem', fontWeight: 600, cursor: publishing ? 'default' : 'pointer',
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  opacity: totalChangesCount === 0 ? .5 : 1,
                }}
              >
                {publishing ? (
                  <><Loader2 size={14} style={{ animation: 'c2-spin .8s linear infinite' }} /> Publicando...</>
                ) : (
                  <><CheckCircle size={14} /> Publicar</>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );

  if (typeof document === 'undefined') return content;
  return createPortal(content, document.body);
}
