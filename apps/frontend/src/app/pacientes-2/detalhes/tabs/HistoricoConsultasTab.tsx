'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { gatewayClient } from '@/lib/gatewayClient';
import { ClipboardList, Eye, Trash2, X, Video, Building2 } from 'lucide-react';

interface Consultation {
  id: string;
  patient_id: string;
  patient_name: string;
  consultation_type: string;
  status: string;
  notes: string;
  diagnosis: string;
  treatment: string;
  prescription: string | null;
  created_at: string;
  duration: number;
}

export default function HistoricoConsultasTab({ patientId }: { patientId: string }) {
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewingObs, setViewingObs] = useState<Consultation | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const anyModalOpen = !!(viewingObs || confirmDelete);

  useEffect(() => {
    if (anyModalOpen) { document.body.style.overflow = 'hidden'; } else { document.body.style.overflow = ''; }
    return () => { document.body.style.overflow = ''; };
  }, [anyModalOpen]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await gatewayClient.get('/consultations');
        if (res.success && res.consultations) {
          setConsultations(res.consultations.filter((c: any) => c.patient_id === patientId));
        }
      } catch {}
      setLoading(false);
    })();
  }, [patientId]);

  const formatDate = (d: string) => {
    const dt = new Date(d);
    return `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()}`;
  };

  if (loading) {
    return <div className="det-loading" style={{ padding: '3rem' }}><div className="det-spinner" /></div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Header */}
      <div className="det-section-header">
        <h2 className="det-section-title">Histórico de Consultas</h2>
        <span style={{ fontSize: '.8125rem', color: 'var(--text-secondary)' }}>{consultations.length} consulta(s)</span>
      </div>

      {/* List */}
      {consultations.length === 0 ? (
        <div className="det-card">
          <div className="det-empty">
            <div className="det-empty-icon"><ClipboardList size={24} /></div>
            <h4>Nenhuma consulta registrada</h4>
            <p>Não há consultas registradas para este paciente.</p>
          </div>
        </div>
      ) : (
        <div className="det-card" style={{ padding: 0, overflow: 'hidden' }}>
          {consultations.map((c) => (
            <div key={c.id} className="det-list-item" style={{ cursor: 'pointer' }}
              onClick={(e) => {
                if ((e.target as HTMLElement).closest('button')) return;
                window.location.href = `/consulta-2/nova?type=instantanea&patientId=${c.id}`;
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem', flex: 1, minWidth: 0 }}>
                <div className="antro-header-icon" style={{ width: 36, height: 36 }}>
                  {c.consultation_type === 'TELEMEDICINA' ? <Video size={16} /> : <Building2 size={16} />}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '.9375rem', fontWeight: 600, color: 'var(--text-primary)' }}>Consulta registrada em {formatDate(c.created_at)}</div>
                  <div style={{ display: 'flex', gap: '.5rem', marginTop: '4px' }}>
                    <span className={`det-badge ${c.consultation_type === 'TELEMEDICINA' ? 'info' : 'success'}`}>
                      {c.consultation_type === 'TELEMEDICINA' ? 'Telemedicina' : 'Presencial'}
                    </span>
                    <span className={`det-badge ${c.status === 'COMPLETED' ? 'success' : c.status === 'CREATED' ? 'warning' : 'neutral'}`}>
                      {c.status === 'COMPLETED' ? 'Concluída' : c.status === 'CREATED' ? 'Criada' : c.status}
                    </span>
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '.5rem', flexShrink: 0 }}>
                <button className="det-btn det-btn-secondary det-btn-sm" onClick={() => setViewingObs(c)}>
                  <Eye size={14} />
                  Ver Observação
                </button>
                <button className="det-btn det-btn-sm" style={{ background: 'transparent', border: '1px solid var(--border-color)', color: '#ef4444' }} onClick={() => setConfirmDelete(c.id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: View Observation */}
      {viewingObs && createPortal(
        <div className="portal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setViewingObs(null); }}>
          <div className="portal-modal" style={{ maxWidth: 680 }}>
            <div className="det-modal-header">
              <h3 className="det-modal-title">Observações da Consulta</h3>
              <button className="det-modal-close" onClick={() => setViewingObs(null)}><X size={18} /></button>
            </div>
            <div className="det-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <div style={{ fontSize: '.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Notas</div>
                <p style={{ fontSize: '.875rem', color: 'var(--text-primary)', margin: 0, lineHeight: 1.5 }}>{viewingObs.notes || 'Sem notas registradas.'}</p>
              </div>
              <div>
                <div style={{ fontSize: '.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Diagnóstico</div>
                <p style={{ fontSize: '.875rem', color: 'var(--text-primary)', margin: 0, lineHeight: 1.5 }}>{viewingObs.diagnosis || 'Sem diagnóstico registrado.'}</p>
              </div>
              <div>
                <div style={{ fontSize: '.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Tratamento</div>
                <p style={{ fontSize: '.875rem', color: 'var(--text-primary)', margin: 0, lineHeight: 1.5 }}>{viewingObs.treatment || 'Sem tratamento registrado.'}</p>
              </div>
              {viewingObs.prescription && (
                <div>
                  <div style={{ fontSize: '.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Prescrição</div>
                  <p style={{ fontSize: '.875rem', color: 'var(--text-primary)', margin: 0, lineHeight: 1.5 }}>{viewingObs.prescription}</p>
                </div>
              )}
            </div>
          </div>
        </div>,
      document.body)}

      {/* Modal: Confirm Delete */}
      {confirmDelete && createPortal(
        <div className="portal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setConfirmDelete(null); }}>
          <div className="portal-modal" style={{ maxWidth: 400 }}>
            <div className="det-modal-body" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'rgba(239,68,68,.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto .75rem', color: '#ef4444' }}><Trash2 size={24} /></div>
              <h3 style={{ fontSize: '1.0625rem', fontWeight: 600, margin: '0 0 .5rem' }}>Excluir consulta?</h3>
              <p style={{ fontSize: '.875rem', color: 'var(--text-secondary)', margin: '0 0 1.25rem' }}>Esta ação não pode ser desfeita.</p>
              <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'center' }}>
                <button className="det-btn det-btn-secondary" onClick={() => setConfirmDelete(null)}>Cancelar</button>
                <button className="det-btn" style={{ background: '#ef4444', color: '#fff' }} onClick={() => { setConsultations(prev => prev.filter(c => c.id !== confirmDelete)); setConfirmDelete(null); }}>
                  <Trash2 size={14} /> Excluir
                </button>
              </div>
            </div>
          </div>
        </div>,
      document.body)}
    </div>
  );
}
