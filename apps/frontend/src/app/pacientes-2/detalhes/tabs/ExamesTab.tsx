'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Plus, FlaskConical, FileDown, Edit, Trash2, X, ChevronDown, Eye, Save, FileText, ClipboardList } from 'lucide-react';

interface Exame {
  id: string;
  nome: string;
  tipo: 'resultado' | 'pedido';
  data_avaliacao: string;
  pdf_url: string | null;
  interpretacao: string;
  status?: string;
}

const MOCK_EXAMES: Exame[] = [
  { id: 'ex1', nome: 'Hemograma Completo', tipo: 'resultado', data_avaliacao: '2026-01-20', pdf_url: '#', interpretacao: 'Hemograma dentro dos padrões de normalidade. Hemoglobina 14.2 g/dL, Leucócitos 6.800/mm3, Plaquetas 245.000/mm3. Sem alterações relevantes.' },
  { id: 'ex2', nome: 'Perfil Lipídico', tipo: 'resultado', data_avaliacao: '2026-02-15', pdf_url: '#', interpretacao: 'Colesterol total 195mg/dL (desejável). LDL 120mg/dL (limítrofe). HDL 52mg/dL (desejável). Triglicerídeos 115mg/dL (desejável).' },
  { id: 'ex3', nome: 'Função Renal', tipo: 'resultado', data_avaliacao: '2026-03-10', pdf_url: '#', interpretacao: '' },
  { id: 'ex4', nome: 'Hemoglobina Glicada', tipo: 'pedido', data_avaliacao: '2026-03-25', pdf_url: null, interpretacao: '', status: 'Aguardando resultado' },
  { id: 'ex5', nome: 'TSH e T4 Livre', tipo: 'pedido', data_avaliacao: '2026-03-25', pdf_url: null, interpretacao: '', status: 'Aguardando resultado' },
  { id: 'ex6', nome: 'Vitamina D', tipo: 'pedido', data_avaliacao: '2026-03-20', pdf_url: null, interpretacao: '', status: 'Resultado disponível' },
];

export default function ExamesTab({ patientId }: { patientId: string }) {
  const [exames, setExames] = useState<Exame[]>(MOCK_EXAMES);
  const [viewing, setViewing] = useState<Exame | null>(null);
  const [editing, setEditing] = useState<Exame | null>(null);
  const [sectionsOpen, setSectionsOpen] = useState<Record<string, boolean>>({ resultados: true, pedidos: true });
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const anyModalOpen = !!(viewing || editing || confirmDelete);
  useEffect(() => {
    if (anyModalOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [anyModalOpen]);

  const fmtDate = (d: string) => { const dt = new Date(d + 'T00:00:00'); return `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()}`; };
  const toggleSection = (k: string) => setSectionsOpen(p => ({ ...p, [k]: !p[k] }));

  const resultados = exames.filter(e => e.tipo === 'resultado');
  const pedidos = exames.filter(e => e.tipo === 'pedido');

  const renderExameRow = (ex: Exame) => (
    <div key={ex.id} className="det-list-item">
      <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem', flex: 1, minWidth: 0 }}>
        <div className="antro-header-icon" style={{ width: 32, height: 32 }}>
          {ex.tipo === 'resultado' ? <FlaskConical size={14} /> : <FileText size={14} />}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: '.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>{ex.nome}</div>
          <div style={{ display: 'flex', gap: '.5rem', marginTop: '3px', alignItems: 'center' }}>
            <span style={{ fontSize: '.75rem', color: 'var(--text-secondary)' }}>{fmtDate(ex.data_avaliacao)}</span>
            {ex.status && (
              <span className={`det-badge ${ex.status === 'Resultado disponível' ? 'success' : 'warning'}`} style={{ fontSize: '.625rem' }}>{ex.status}</span>
            )}
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: '.375rem', flexShrink: 0 }}>
        <button className="det-btn det-btn-primary det-btn-sm" onClick={() => setViewing(ex)}><Eye size={13} /> Visualizar</button>
        {ex.pdf_url && <button className="det-btn det-btn-secondary det-btn-sm"><Eye size={13} /> PDF</button>}
        <button className="det-btn det-btn-secondary det-btn-sm" onClick={() => setEditing(ex)}><Edit size={13} /> Editar</button>
        <button className="det-btn det-btn-sm" style={{ background: 'transparent', border: '1px solid var(--border-color)', color: '#ef4444' }} onClick={() => setConfirmDelete(ex.id)}><Trash2 size={13} /></button>
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Header */}
      <div className="det-section-header">
        <h2 className="det-section-title">Exames Laboratoriais</h2>
        <div style={{ display: 'flex', gap: '.5rem' }}>
          <button className="det-btn det-btn-secondary" onClick={() => { const n: Exame = { id: `ex${Date.now()}`, nome: '', tipo: 'pedido', data_avaliacao: new Date().toISOString().split('T')[0], pdf_url: null, interpretacao: '', status: 'Aguardando resultado' }; setEditing(n); }}>
            <ClipboardList size={16} /> Pedir exame
          </button>
          <button className="det-btn det-btn-primary" onClick={() => { const n: Exame = { id: `ex${Date.now()}`, nome: '', tipo: 'resultado', data_avaliacao: new Date().toISOString().split('T')[0], pdf_url: null, interpretacao: '' }; setEditing(n); }}>
            <Plus size={16} /> Anexar resultado
          </button>
        </div>
      </div>

      {/* Resultados */}
      <div className="det-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="det-collapsible-header" onClick={() => toggleSection('resultados')} style={{ border: 'none', borderRadius: sectionsOpen.resultados ? '.75rem .75rem 0 0' : '.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
            <FlaskConical size={15} className="anamnese-section-icon" />
            <span className="det-collapsible-title">Resultados anexados</span>
            <span style={{ fontSize: '.6875rem', color: 'var(--text-secondary)' }}>({resultados.length})</span>
          </div>
          <ChevronDown size={16} className={`det-collapsible-chevron ${sectionsOpen.resultados ? 'open' : ''}`} />
        </div>
        <div className={`det-collapsible-body ${sectionsOpen.resultados ? 'open' : ''}`}>
          {resultados.length === 0 ? (
            <div className="det-empty"><div className="det-empty-icon"><FlaskConical size={24} /></div><h4>Nenhum resultado anexado</h4><p>Anexe o primeiro resultado de exame deste paciente.</p></div>
          ) : resultados.map(renderExameRow)}
        </div>
      </div>

      {/* Pedidos */}
      <div className="det-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="det-collapsible-header" onClick={() => toggleSection('pedidos')} style={{ border: 'none', borderRadius: sectionsOpen.pedidos ? '.75rem .75rem 0 0' : '.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
            <ClipboardList size={15} className="anamnese-section-icon" />
            <span className="det-collapsible-title">Pedidos de exames</span>
            <span style={{ fontSize: '.6875rem', color: 'var(--text-secondary)' }}>({pedidos.length})</span>
          </div>
          <ChevronDown size={16} className={`det-collapsible-chevron ${sectionsOpen.pedidos ? 'open' : ''}`} />
        </div>
        <div className={`det-collapsible-body ${sectionsOpen.pedidos ? 'open' : ''}`}>
          {pedidos.length === 0 ? (
            <div className="det-empty"><div className="det-empty-icon"><ClipboardList size={24} /></div><h4>Nenhum pedido de exame</h4><p>Solicite o primeiro exame para este paciente.</p></div>
          ) : pedidos.map(renderExameRow)}
        </div>
      </div>

      {/* Modal: View */}
      {viewing && createPortal(
        <div className="portal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setViewing(null); }}>
          <div className="portal-modal" style={{ maxWidth: 640 }}>
            <div className="det-modal-header">
              <h3 className="det-modal-title">{viewing.nome || 'Exame laboratorial'}</h3>
              <button className="det-modal-close" onClick={() => setViewing(null)}><X size={18} /></button>
            </div>
            <div className="det-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', gap: '1.5rem' }}>
                <div>
                  <div style={{ fontSize: '.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.5px', color: 'var(--text-secondary)', marginBottom: '3px' }}>Data</div>
                  <div style={{ fontSize: '.875rem', fontWeight: 500, color: 'var(--text-primary)' }}>{fmtDate(viewing.data_avaliacao)}</div>
                </div>
                <div>
                  <div style={{ fontSize: '.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.5px', color: 'var(--text-secondary)', marginBottom: '3px' }}>Tipo</div>
                  <span className={`det-badge ${viewing.tipo === 'resultado' ? 'info' : 'warning'}`}>{viewing.tipo === 'resultado' ? 'Resultado' : 'Pedido'}</span>
                </div>
                {viewing.status && (
                  <div>
                    <div style={{ fontSize: '.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.5px', color: 'var(--text-secondary)', marginBottom: '3px' }}>Status</div>
                    <span className={`det-badge ${viewing.status === 'Resultado disponível' ? 'success' : 'warning'}`}>{viewing.status}</span>
                  </div>
                )}
              </div>
              {viewing.pdf_url && (
                <div>
                  <div style={{ fontSize: '.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.5px', color: 'var(--text-secondary)', marginBottom: '6px' }}>Documento</div>
                  <button className="det-btn det-btn-secondary det-btn-sm"><Eye size={13} /> Abrir PDF</button>
                </div>
              )}
              <div>
                <div style={{ fontSize: '.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.5px', color: 'var(--text-secondary)', marginBottom: '6px' }}>Interpretação</div>
                {viewing.interpretacao ? (
                  <div style={{ fontSize: '.875rem', lineHeight: 1.6, color: 'var(--text-primary)', whiteSpace: 'pre-wrap', padding: '1rem', background: 'var(--bg-primary)', borderRadius: '.5rem', border: '1px solid var(--border-color)' }}>{viewing.interpretacao}</div>
                ) : (
                  <p style={{ fontSize: '.875rem', color: 'var(--text-secondary)', fontStyle: 'italic', margin: 0 }}>Nenhuma interpretação registrada.</p>
                )}
              </div>
            </div>
          </div>
        </div>,
      document.body)}

      {/* Modal: Edit */}
      {editing && createPortal(
        <div className="portal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setEditing(null); }}>
          <div className="portal-modal" style={{ maxWidth: 640 }}>
            <div className="det-modal-header">
              <h3 className="det-modal-title">{editing.tipo === 'pedido' ? 'Pedido de exame' : 'Resultado de exame'}</h3>
              <button className="det-modal-close" onClick={() => setEditing(null)}><X size={18} /></button>
            </div>
            <div className="det-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '.8125rem', fontWeight: 500, color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>Nome do exame</label>
                <input type="text" value={editing.nome} onChange={e => setEditing({ ...editing, nome: e.target.value })} placeholder="Ex: Hemograma Completo" style={{ width: '100%', padding: '.625rem .875rem', border: '1px solid var(--border-color)', borderRadius: '.5rem', background: 'var(--input-bg, var(--bg-primary))', color: 'var(--text-primary)', fontSize: '.875rem', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ fontSize: '.8125rem', fontWeight: 500, color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>Data</label>
                <input type="date" value={editing.data_avaliacao} onChange={e => setEditing({ ...editing, data_avaliacao: e.target.value })} style={{ width: '100%', padding: '.625rem .875rem', border: '1px solid var(--border-color)', borderRadius: '.5rem', background: 'var(--input-bg, var(--bg-primary))', color: 'var(--text-primary)', fontSize: '.875rem', boxSizing: 'border-box' }} />
              </div>
              {editing.tipo === 'resultado' && (
                <div>
                  <label style={{ fontSize: '.8125rem', fontWeight: 500, color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>Interpretação do exame</label>
                  <textarea value={editing.interpretacao} onChange={e => setEditing({ ...editing, interpretacao: e.target.value })} placeholder="Interpretação do exame..." rows={6} style={{ width: '100%', padding: '.75rem', border: '1px solid var(--border-color)', borderRadius: '.5rem', background: 'var(--input-bg, var(--bg-primary))', color: 'var(--text-primary)', fontSize: '.875rem', resize: 'vertical', boxSizing: 'border-box' }} />
                </div>
              )}
            </div>
            <div className="det-modal-footer">
              <button className="det-btn det-btn-secondary" onClick={() => setEditing(null)}>Cancelar</button>
              <button className="det-btn det-btn-primary" onClick={() => { if (editing.nome) { setExames(prev => prev.some(e => e.id === editing.id) ? prev.map(e => e.id === editing.id ? editing : e) : [editing, ...prev]); setEditing(null); } }}><Save size={14} /> Salvar</button>
            </div>
          </div>
        </div>,
      document.body)}

      {/* Modal: Delete */}
      {confirmDelete && createPortal(
        <div className="portal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setConfirmDelete(null); }}>
          <div className="portal-modal" style={{ maxWidth: 400 }}>
            <div className="det-modal-body" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
              <h3 style={{ fontSize: '1.0625rem', fontWeight: 600, margin: '0 0 .5rem' }}>Excluir exame?</h3>
              <p style={{ fontSize: '.875rem', color: 'var(--text-secondary)', margin: '0 0 1.25rem' }}>Esta ação não pode ser desfeita.</p>
              <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'center' }}>
                <button className="det-btn det-btn-secondary" onClick={() => setConfirmDelete(null)}>Cancelar</button>
                <button className="det-btn" style={{ background: '#ef4444', color: '#fff' }} onClick={() => { setExames(prev => prev.filter(e => e.id !== confirmDelete)); setConfirmDelete(null); }}><Trash2 size={14} /> Excluir</button>
              </div>
            </div>
          </div>
        </div>,
      document.body)}
    </div>
  );
}
