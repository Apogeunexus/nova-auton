'use client';

import { useState, useRef, useImperativeHandle, forwardRef, useCallback } from 'react';
import { Upload, Download, FileText, Trash2, X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useNotifications } from '@/components/shared/NotificationSystem';

interface Props {
  consultaId: string;
  patientName?: string;
}

interface Arquivo {
  id: string;
  nome: string;
  data: string;
  tamanho: string;
}

export interface ExamesSectionHandle {
  triggerUpload: () => void;
  triggerPedido: () => void;
}

const MOCK_INICIAL: Arquivo[] = [
  { id: '1', nome: 'Hemograma_Completo.pdf', data: '10/04/2026', tamanho: '1.2 MB' },
  { id: '2', nome: 'Perfil_Lipidico.pdf', data: '10/04/2026', tamanho: '845 KB' },
  { id: '3', nome: 'Funcao_Tireoidiana.pdf', data: '08/04/2026', tamanho: '1.1 MB' },
  { id: '4', nome: 'Vitaminas_Minerais.pdf', data: '08/04/2026', tamanho: '920 KB' },
  { id: '5', nome: 'Glicemia_Metabolismo.pdf', data: '05/04/2026', tamanho: '780 KB' },
];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function todayFormatted(): string {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

const ExamesSection = forwardRef<ExamesSectionHandle, Props>(function ExamesSection({ consultaId, patientName }, ref) {
  const { showSuccess, showError } = useNotifications();
  const [arquivos, setArquivos] = useState<Arquivo[]>(MOCK_INICIAL);
  const [showPedido, setShowPedido] = useState(false);
  const [pedidoText, setPedidoText] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const triggerUpload = useCallback(() => fileInputRef.current?.click(), []);
  const triggerPedido = useCallback(() => setShowPedido(true), []);

  useImperativeHandle(ref, () => ({ triggerUpload, triggerPedido }), [triggerUpload, triggerPedido]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const novos: Arquivo[] = Array.from(files).map((f, i) => ({
      id: `upload-${Date.now()}-${i}`,
      nome: f.name,
      data: todayFormatted(),
      tamanho: formatFileSize(f.size),
    }));
    setArquivos(prev => [...novos, ...prev]);
    showSuccess(`${novos.length} arquivo${novos.length > 1 ? 's' : ''} anexado${novos.length > 1 ? 's' : ''}!`);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const files = e.dataTransfer.files;
    if (!files.length) return;
    const novos: Arquivo[] = Array.from(files).map((f, i) => ({
      id: `drop-${Date.now()}-${i}`,
      nome: f.name,
      data: todayFormatted(),
      tamanho: formatFileSize(f.size),
    }));
    setArquivos(prev => [...novos, ...prev]);
    showSuccess(`${novos.length} arquivo${novos.length > 1 ? 's' : ''} anexado${novos.length > 1 ? 's' : ''}!`);
  };

  const handleDelete = (id: string) => {
    setArquivos(prev => prev.filter(a => a.id !== id));
    setDeleteConfirm(null);
    showSuccess('Arquivo removido.');
  };

  const handleDownload = (arq: Arquivo) => {
    showSuccess(`Download de "${arq.nome}" iniciado.`);
  };

  const handlePedidoSubmit = () => {
    if (!pedidoText.trim()) { showError('Descreva os exames solicitados.'); return; }
    showSuccess('Pedido de exame registrado!');
    setPedidoText('');
    setShowPedido(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf,.jpg,.jpeg,.png"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      {/* Lista */}
      <div className="c2-table">
        <div className="c2-table-head" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr' }}>
          <div className="c2-th">Arquivo</div>
          <div className="c2-th">Data</div>
          <div className="c2-th">Tamanho</div>
          <div className="c2-th">Ações</div>
        </div>

        {arquivos.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--c2-text-muted)', fontSize: '.875rem' }}>
            Nenhum exame anexado.
          </div>
        ) : arquivos.map(arq => (
          <div key={arq.id} className="c2-row" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr' }}>
            <div className="c2-td">
              <div className="c2-patient-cell">
                <div className="c2-avatar" style={{ width: 32, height: 32 }}>
                  <div className="c2-avatar-placeholder" style={{ fontSize: '.625rem' }}>
                    <FileText size={14} />
                  </div>
                </div>
                <span className="c2-patient-name">{arq.nome}</span>
              </div>
            </div>
            <div className="c2-td" style={{ fontSize: '.8125rem', color: 'var(--c2-text-muted)' }}>
              {arq.data}
            </div>
            <div className="c2-td" style={{ fontSize: '.8125rem', color: 'var(--c2-text-muted)' }}>
              {arq.tamanho}
            </div>
            <div className="c2-td c2-actions-cell" style={{ gap: '.25rem' }}>
              <button className="c2-btn c2-btn-sm c2-btn-secondary" title="Baixar" onClick={() => handleDownload(arq)}>
                <Download size={13} />
              </button>
              <button className="c2-btn c2-btn-sm c2-btn-secondary" title="Excluir" style={{ color: '#ef4444' }} onClick={() => setDeleteConfirm(arq.id)}>
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Drop zone */}
      <div
        className="c2d-exam-dropzone"
        onClick={triggerUpload}
        onDragOver={e => { e.preventDefault(); e.currentTarget.style.borderColor = 'var(--c2-primary)'; e.currentTarget.style.background = 'rgba(30,58,95,.03)'; }}
        onDragLeave={e => { e.currentTarget.style.borderColor = 'var(--c2-border)'; e.currentTarget.style.background = 'transparent'; }}
        onDrop={e => { handleDrop(e); e.currentTarget.style.borderColor = 'var(--c2-border)'; e.currentTarget.style.background = 'transparent'; }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--c2-primary)'; e.currentTarget.style.background = 'rgba(30,58,95,.03)'; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--c2-border)'; e.currentTarget.style.background = 'transparent'; }}
      >
        <Upload size={20} />
        <span>Clique ou arraste arquivos aqui</span>
      </div>

      {/* Modal: Confirmar exclusão */}
      {deleteConfirm && createPortal(
        <div className="portal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setDeleteConfirm(null); }}>
          <div className="portal-modal" style={{ maxWidth: 400 }}>
            <div style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'rgba(239,68,68,.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto .75rem', color: '#ef4444' }}>
                <Trash2 size={24} />
              </div>
              <h3 style={{ fontSize: '1.0625rem', fontWeight: 600, margin: '0 0 .5rem' }}>Excluir exame?</h3>
              <p style={{ fontSize: '.875rem', color: 'var(--c2-text-muted)', margin: '0 0 1.25rem' }}>Esta ação não pode ser desfeita.</p>
              <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'center' }}>
                <button className="c2-btn c2-btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancelar</button>
                <button className="c2-btn" style={{ background: '#ef4444', color: '#fff' }} onClick={() => handleDelete(deleteConfirm)}>
                  <Trash2 size={14} /> Excluir
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Modal: Pedir Exame */}
      {showPedido && createPortal(
        <div className="portal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowPedido(false); }}>
          <div className="portal-modal" style={{ maxWidth: 500 }}>
            <div style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '1.0625rem', fontWeight: 600, margin: 0 }}>Pedir Exame</h3>
                <button onClick={() => setShowPedido(false)} style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--c2-text-muted)', padding: 4 }}>
                  <X size={18} />
                </button>
              </div>
              <label style={{ display: 'block', fontSize: '.75rem', fontWeight: 600, color: 'var(--c2-text-muted)', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: '.5rem' }}>
                Exames solicitados
              </label>
              <textarea
                value={pedidoText}
                onChange={e => setPedidoText(e.target.value)}
                placeholder="Ex: Hemograma completo, Perfil lipídico, TSH, T4 livre, Vitamina D..."
                rows={5}
                style={{
                  width: '100%', padding: '.75rem', border: '1px solid var(--c2-border)',
                  borderRadius: 'var(--c2-radius)', background: 'var(--c2-input, var(--c2-surface))',
                  color: 'var(--c2-text)', fontSize: '.875rem', resize: 'vertical',
                  fontFamily: 'inherit', boxSizing: 'border-box',
                }}
              />
              <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button className="c2-btn c2-btn-secondary" onClick={() => setShowPedido(false)}>Cancelar</button>
                <button className="c2-btn c2-btn-primary" onClick={handlePedidoSubmit}>
                  <FileText size={14} /> Gerar Pedido
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
});

export default ExamesSection;
