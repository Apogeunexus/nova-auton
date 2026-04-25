'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Plus, Pill, FileDown, Edit, Copy, Trash2, X, Search, DollarSign, Save } from 'lucide-react';

interface Prescricao {
  id: string;
  nome: string;
  created_at: string;
  ativo: boolean;
  conteudo: string;
}

const MOCK_PRESCRICOES: Prescricao[] = [
  { id: 'pr1', nome: 'Formulação Anti-hipertensiva', created_at: '2026-02-10', ativo: true, conteudo: 'Losartana potássica 50mg\nHidroclorotiazida 12,5mg\nExcipiente qsp 1 cápsula\n\nTomar 1 cápsula ao dia, pela manhã.' },
  { id: 'pr2', nome: 'Desparasitação Adulto', created_at: '2026-03-05', ativo: true, conteudo: 'Albendazol 400mg\n\nTomar dose única.' },
  { id: 'pr3', nome: 'Suplementação Vitamínica (cópia)', created_at: '2026-03-20', ativo: false, conteudo: 'Vitamina D3 2000UI\nMagnésio quelado 400mg\nZinco quelado 30mg\nExcipiente qsp 1 cápsula\n\nTomar 1 cápsula ao dia após almoço.' },
];

const MOCK_BIBLIOTECA = [
  { id: 'bib1', nome: 'Anti-hipertensivo padrão', conteudo: 'Losartana potássica 50mg\nHidroclorotiazida 12,5mg\nExcipiente qsp 1 cápsula' },
  { id: 'bib2', nome: 'Suplemento Multivitamínico', conteudo: 'Vitamina D3 2000UI\nVitamina C 500mg\nZinco 30mg\nExcipiente qsp 1 cápsula' },
  { id: 'bib3', nome: 'Probiótico intestinal', conteudo: 'Lactobacillus acidophilus 2 bilhões UFC\nBifidobacterium lactis 2 bilhões UFC\nExcipiente qsp 1 cápsula' },
  { id: 'bib4', nome: 'Fitoterápico calmante', conteudo: 'Valeriana officinalis 300mg\nPassiflora incarnata 200mg\nExcipiente qsp 1 cápsula' },
];

export default function PrescricaoTab({ patientId }: { patientId: string }) {
  const [prescricoes, setPrescricoes] = useState<Prescricao[]>(MOCK_PRESCRICOES);
  const [editing, setEditing] = useState<Prescricao | null>(null);
  const [searchBib, setSearchBib] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const anyModalOpen = !!(editing || confirmDelete);

  useEffect(() => {
    if (anyModalOpen) { document.body.style.overflow = 'hidden'; } else { document.body.style.overflow = ''; }
    return () => { document.body.style.overflow = ''; };
  }, [anyModalOpen]);

  const formatDate = (d: string) => { const dt = new Date(d + 'T00:00:00'); return `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()}`; };
  const filteredBib = MOCK_BIBLIOTECA.filter(b => b.nome.toLowerCase().includes(searchBib.toLowerCase()));

  const toggleAtivo = (id: string) => {
    setPrescricoes(prev => prev.map(p => p.id === id ? { ...p, ativo: !p.ativo } : p));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="det-section-header">
        <h2 className="det-section-title">Prescrição de Manipulados</h2>
        <div style={{ display: 'flex', gap: '.5rem' }}>
          <button className="det-btn det-btn-secondary det-btn-sm"><DollarSign size={13} /> Solicitar orçamento</button>
          <button className="det-btn det-btn-secondary det-btn-sm"><FileDown size={13} /> PDF global</button>
          <button className="det-btn det-btn-primary" onClick={() => { const n: Prescricao = { id: `pr${Date.now()}`, nome: 'Nova Fórmula', created_at: new Date().toISOString().split('T')[0], ativo: true, conteudo: '' }; setPrescricoes(prev => [n, ...prev]); setEditing(n); }}>
            <Plus size={16} /> Nova fórmula manipulada
          </button>
        </div>
      </div>

      {prescricoes.length === 0 ? (
        <div className="det-card"><div className="det-empty"><div className="det-empty-icon"><Pill size={24} /></div><h4>Nenhuma prescrição registrada</h4><p>Crie a primeira fórmula manipulada deste paciente.</p></div></div>
      ) : (
        <div className="det-card" style={{ padding: 0, overflow: 'hidden' }}>
          {prescricoes.map(p => (
            <div key={p.id} className="det-list-item">
              <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem', flex: 1, minWidth: 0 }}>
                <button className={`det-toggle ${p.ativo ? 'active' : ''}`} onClick={() => toggleAtivo(p.id)} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '.9375rem', fontWeight: 600, color: p.ativo ? 'var(--text-primary)' : 'var(--text-secondary)', opacity: p.ativo ? 1 : .6 }}>{p.nome}</div>
                  <div style={{ fontSize: '.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Prescrito em {formatDate(p.created_at)}</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '.375rem', flexShrink: 0 }}>
                <button className="det-btn det-btn-secondary det-btn-sm"><FileDown size={13} /> PDF</button>
                <button className="det-btn det-btn-secondary det-btn-sm" onClick={() => setEditing(p)}><Edit size={13} /> Editar</button>
                <button className="det-btn det-btn-secondary det-btn-sm" onClick={() => { const c = { ...p, id: `pr${Date.now()}`, nome: `${p.nome} (cópia)` }; setPrescricoes(prev => [c, ...prev]); }}><Copy size={13} /></button>
                <button className="det-btn det-btn-sm" style={{ background: 'transparent', border: '1px solid var(--border-color)', color: '#ef4444' }} onClick={() => setConfirmDelete(p.id)}><Trash2 size={13} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Edit */}
      {editing && createPortal(
        <div className="portal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setEditing(null); }}>
          <div className="portal-modal" style={{ maxWidth: 820, maxHeight: '85vh' }}>
            <div className="det-modal-header">
              <h3 className="det-modal-title">Manipulados farmacêuticos</h3>
              <button className="det-modal-close" onClick={() => setEditing(null)}><X size={18} /></button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', minHeight: '400px' }}>
              {/* Left: Biblioteca */}
              <div style={{ borderRight: '1px solid var(--border-color)', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
                <div style={{ fontSize: '.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)' }}>Biblioteca de fórmulas</div>
                <div style={{ position: 'relative' }}>
                  <Search size={14} style={{ position: 'absolute', left: '.625rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                  <input type="text" value={searchBib} onChange={e => setSearchBib(e.target.value)} placeholder="Buscar fórmula..." style={{ width: '100%', padding: '.5rem .5rem .5rem 2rem', border: '1px solid var(--border-color)', borderRadius: '.5rem', background: 'var(--input-bg, var(--bg-primary))', color: 'var(--text-primary)', fontSize: '.8125rem', boxSizing: 'border-box' }} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', overflow: 'auto', flex: 1 }}>
                  {filteredBib.map(b => (
                    <button key={b.id} onClick={() => setEditing({ ...editing, conteudo: b.conteudo })} style={{ padding: '.5rem .625rem', border: 'none', borderRadius: '.375rem', background: 'transparent', textAlign: 'left', cursor: 'pointer', fontSize: '.8125rem', color: 'var(--text-primary)', transition: 'background .15s' }} onMouseEnter={e => (e.currentTarget.style.background = 'var(--hover-bg)')} onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                      {b.nome}
                    </button>
                  ))}
                </div>
              </div>
              {/* Right: Editor */}
              <div style={{ padding: '1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
                <input type="text" value={editing.nome} onChange={e => setEditing({ ...editing, nome: e.target.value })} placeholder="Nome da fórmula" style={{ width: '100%', padding: '.625rem .875rem', border: '1px solid var(--border-color)', borderRadius: '.5rem', background: 'var(--input-bg, var(--bg-primary))', color: 'var(--text-primary)', fontSize: '.875rem', fontWeight: 600, boxSizing: 'border-box' }} />
                <textarea value={editing.conteudo} onChange={e => setEditing({ ...editing, conteudo: e.target.value })} placeholder="Conteúdo da prescrição..." rows={12} style={{ width: '100%', padding: '.75rem', border: '1px solid var(--border-color)', borderRadius: '.5rem', background: 'var(--input-bg, var(--bg-primary))', color: 'var(--text-primary)', fontSize: '.875rem', resize: 'vertical', flex: 1, boxSizing: 'border-box' }} />
                <button className="det-btn det-btn-primary det-btn-sm" style={{ alignSelf: 'flex-end' }}><Save size={13} /> Salvar alterações</button>
              </div>
            </div>
          </div>
        </div>,
      document.body)}

      {confirmDelete && createPortal(
        <div className="portal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setConfirmDelete(null); }}>
          <div className="portal-modal" style={{ maxWidth: 400 }}>
            <div className="det-modal-body" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
              <h3 style={{ fontSize: '1.0625rem', fontWeight: 600, margin: '0 0 .5rem' }}>Excluir prescrição?</h3>
              <p style={{ fontSize: '.875rem', color: 'var(--text-secondary)', margin: '0 0 1.25rem' }}>Esta ação não pode ser desfeita.</p>
              <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'center' }}>
                <button className="det-btn det-btn-secondary" onClick={() => setConfirmDelete(null)}>Cancelar</button>
                <button className="det-btn" style={{ background: '#ef4444', color: '#fff' }} onClick={() => { setPrescricoes(prev => prev.filter(p => p.id !== confirmDelete)); setConfirmDelete(null); }}><Trash2 size={14} /> Excluir</button>
              </div>
            </div>
          </div>
        </div>,
      document.body)}
    </div>
  );
}
