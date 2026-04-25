'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Plus, Utensils, FileDown, CalendarClock, Edit, Star, Copy, Trash2, Eye,
  ArrowUpDown, ChevronRight, X, Flame, Search, Save, Coffee, Sun, Moon,
  Apple, GripVertical, Clock
} from 'lucide-react';

interface Refeicao {
  id: string;
  nome: string;
  horario: string;
  alimentos: { nome: string; quantidade: string; kcal: number }[];
}

interface PlanoAlimentar {
  id: string;
  nome: string;
  metodo: string;
  calorias: number;
  proteinas: number;
  lipidios: number;
  carboidratos: number;
  created_at: string;
  ativo: boolean;
  favorito: boolean;
  refeicoes: Refeicao[];
}

const MOCK_REFEICOES: Refeicao[] = [
  { id: 'r1', nome: 'Café da manhã', horario: '07:00', alimentos: [
    { nome: 'Ovos mexidos', quantidade: '2 unidades', kcal: 180 },
    { nome: 'Pão integral', quantidade: '2 fatias', kcal: 140 },
    { nome: 'Café sem açúcar', quantidade: '1 xícara', kcal: 5 },
  ]},
  { id: 'r2', nome: 'Lanche da manhã', horario: '10:00', alimentos: [
    { nome: 'Banana', quantidade: '1 unidade', kcal: 89 },
    { nome: 'Castanhas', quantidade: '30g', kcal: 185 },
  ]},
  { id: 'r3', nome: 'Almoço', horario: '12:30', alimentos: [
    { nome: 'Arroz integral', quantidade: '4 colheres', kcal: 260 },
    { nome: 'Feijão', quantidade: '2 conchas', kcal: 180 },
    { nome: 'Frango grelhado', quantidade: '150g', kcal: 248 },
    { nome: 'Salada verde', quantidade: 'à vontade', kcal: 25 },
  ]},
  { id: 'r4', nome: 'Lanche da tarde', horario: '16:00', alimentos: [
    { nome: 'Iogurte natural', quantidade: '200ml', kcal: 120 },
    { nome: 'Granola', quantidade: '30g', kcal: 130 },
  ]},
  { id: 'r5', nome: 'Jantar', horario: '19:30', alimentos: [
    { nome: 'Sopa de legumes', quantidade: '1 prato', kcal: 150 },
    { nome: 'Peixe grelhado', quantidade: '120g', kcal: 180 },
  ]},
];

const MOCK_PLANOS: PlanoAlimentar[] = [
  { id: 'pa1', nome: 'Plano Alimentar Principal', metodo: 'Alimentos', calorias: 2200, proteinas: 165, lipidios: 73, carboidratos: 248, created_at: '2026-02-01', ativo: true, favorito: true, refeicoes: MOCK_REFEICOES },
  { id: 'pa2', nome: 'Dieta Low Carb', metodo: 'Alimentos', calorias: 1800, proteinas: 180, lipidios: 90, carboidratos: 90, created_at: '2026-03-10', ativo: true, favorito: false, refeicoes: MOCK_REFEICOES.slice(0, 3) },
  { id: 'pa3', nome: 'Plano Detox (7 dias)', metodo: 'Alimentos', calorias: 1500, proteinas: 100, lipidios: 50, carboidratos: 175, created_at: '2026-03-25', ativo: false, favorito: false, refeicoes: [] },
  { id: 'pa4', nome: 'Plano Hiperproteico', metodo: 'Alimentos', calorias: 2800, proteinas: 280, lipidios: 78, carboidratos: 280, created_at: '2026-01-15', ativo: true, favorito: false, refeicoes: MOCK_REFEICOES },
];

const MEAL_ICONS: Record<string, React.ReactNode> = {
  'Café da manhã': <Coffee size={15} />,
  'Lanche da manhã': <Apple size={15} />,
  'Almoço': <Sun size={15} />,
  'Lanche da tarde': <Apple size={15} />,
  'Jantar': <Moon size={15} />,
};

export default function ProtocoloAlimentarTab({ patientId }: { patientId: string }) {
  const [planos, setPlanos] = useState<PlanoAlimentar[]>(MOCK_PLANOS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewingPlano, setViewingPlano] = useState<PlanoAlimentar | null>(null);
  const [editingPlano, setEditingPlano] = useState<PlanoAlimentar | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const [sortOrder, setSortOrder] = useState<'date' | 'name' | 'kcal'>('date');

  const fmtDate = (d: string) => { const dt = new Date(d + 'T00:00:00'); return `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()}`; };
  const toggleAtivo = (id: string) => setPlanos(prev => prev.map(p => p.id === id ? { ...p, ativo: !p.ativo } : p));
  const toggleFav = (id: string) => setPlanos(prev => prev.map(p => p.id === id ? { ...p, favorito: !p.favorito } : p));
  const duplicate = (p: PlanoAlimentar) => setPlanos(prev => [{ ...p, id: `pa${Date.now()}`, nome: `${p.nome} (cópia)`, favorito: false }, ...prev]);
  const criarNovoPlano = () => {
    const novo: PlanoAlimentar = { id: `pa${Date.now()}`, nome: 'Novo Plano Alimentar', metodo: 'Alimentos', calorias: 0, proteinas: 0, lipidios: 0, carboidratos: 0, created_at: new Date().toISOString().split('T')[0], ativo: true, favorito: false, refeicoes: [] };
    setPlanos(prev => [novo, ...prev]);
    setEditingPlano(novo);
  };
  const ordenar = () => {
    const next = sortOrder === 'date' ? 'name' : sortOrder === 'name' ? 'kcal' : 'date';
    setSortOrder(next);
  };

  const filtered = planos
    .filter(p => p.nome.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => sortOrder === 'name' ? a.nome.localeCompare(b.nome) : sortOrder === 'kcal' ? b.calorias - a.calorias : new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const activeCount = planos.filter(p => p.ativo).length;

  // Lock body scroll when modal is open
  useEffect(() => {
    if (viewingPlano || editingPlano || confirmDelete) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [viewingPlano, editingPlano, confirmDelete]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

      {/* Header */}
      <div style={{ background: 'var(--primary-color)', borderRadius: '1rem', padding: '1.5rem 1.75rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -20, right: -20, width: 80, height: 80, borderRadius: '50%', border: '1px solid rgba(255,255,255,.08)' }} />
        <div style={{ position: 'absolute', bottom: -15, right: 40, width: 50, height: 50, borderRadius: '50%', border: '1px solid rgba(255,255,255,.06)' }} />
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: 44, height: 44, borderRadius: '.75rem', background: 'rgba(255,255,255,.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Utensils size={22} style={{ color: '#fff' }} /></div>
            <div>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#fff', margin: 0 }}>Planejamento Alimentar</h2>
              <p style={{ fontSize: '.75rem', color: 'rgba(255,255,255,.6)', margin: '2px 0 0' }}>{planos.length} planos &middot; {activeCount} ativos</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '.5rem' }}>
            <button className="det-btn det-btn-sm" style={{ background: 'rgba(255,255,255,.12)', color: '#fff', border: 'none' }} onClick={ordenar}>
              <ArrowUpDown size={13} /> {sortOrder === 'date' ? 'Data' : sortOrder === 'name' ? 'Nome' : 'Kcal'}
            </button>
            <button className="det-btn" style={{ background: '#fff', color: 'var(--primary-color)', border: 'none', fontWeight: 700 }} onClick={criarNovoPlano}><Plus size={15} /> Nova prescrição</button>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="det-card" style={{ padding: '.75rem 1rem', display: 'flex', alignItems: 'center', gap: '.5rem' }}>
        <Search size={16} style={{ color: 'var(--text-secondary)', flexShrink: 0 }} />
        <input type="text" placeholder="Buscar plano alimentar..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
          style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', fontSize: '.875rem', color: 'var(--text-primary)' }} />
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="det-card"><div className="det-empty"><div className="det-empty-icon"><Utensils size={24} /></div><h4>Nenhum plano encontrado</h4><p>Crie o primeiro plano alimentar.</p></div></div>
      ) : (
        <div className="det-card" style={{ padding: 0, overflow: 'hidden' }}>
          {filtered.map((p, idx) => {
            const isSelected = selectedId === p.id;
            return (
              <div key={p.id}>
                <div
                  onClick={() => setSelectedId(isSelected ? null : p.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '.75rem', padding: '1rem 1.25rem', cursor: 'pointer',
                    borderBottom: (idx < filtered.length - 1 && !isSelected) ? '1px solid var(--border-color)' : 'none',
                    borderLeft: isSelected ? '3px solid var(--primary-color)' : '3px solid transparent',
                    background: isSelected ? 'rgba(30,58,95,.03)' : 'transparent', transition: 'all .2s ease',
                  }}
                  onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'var(--hover-bg, rgba(0,0,0,.02))'; }}
                  onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
                >
                  <button className={`det-toggle ${p.ativo ? 'active' : ''}`} onClick={(e) => { e.stopPropagation(); toggleAtivo(p.id); }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                      <span style={{ fontSize: '.9375rem', fontWeight: 600, color: p.ativo ? 'var(--text-primary)' : 'var(--text-secondary)', opacity: p.ativo ? 1 : .6 }}>{p.nome}</span>
                      {p.favorito && <Star size={14} style={{ color: '#eab308', fill: '#eab308' }} />}
                    </div>
                    <div style={{ display: 'flex', gap: '1rem', marginTop: '4px', fontSize: '.75rem', color: 'var(--text-secondary)', alignItems: 'center' }}>
                      <span>{p.metodo}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}><Flame size={11} /> {p.calorias} Kcal</span>
                      <span>Criado em {fmtDate(p.created_at)}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '.75rem', flexShrink: 0 }}>
                    {[{ l: 'P', v: p.proteinas, c: '#ef4444' }, { l: 'L', v: p.lipidios, c: '#eab308' }, { l: 'C', v: p.carboidratos, c: '#3b82f6' }].map(m => (
                      <div key={m.l} style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '.5625rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '.5px' }}>{m.l}</div>
                        <div style={{ fontSize: '.8125rem', fontWeight: 700, color: m.c }}>{m.v}g</div>
                      </div>
                    ))}
                  </div>
                  <ChevronRight size={16} style={{ color: 'var(--text-secondary)', opacity: .4, transition: 'transform .2s ease', transform: isSelected ? 'rotate(90deg)' : 'none' }} />
                </div>

                {isSelected && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', padding: '.75rem 1.25rem', background: 'var(--bg-primary)', borderBottom: idx < filtered.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                    <button className="det-btn det-btn-primary det-btn-sm" onClick={() => setViewingPlano(p)}><Eye size={13} /> Visualizar</button>
                    <button className="det-btn det-btn-secondary det-btn-sm" onClick={() => setEditingPlano(p)}><Edit size={13} /> Editar</button>
                    <button className="det-btn det-btn-secondary det-btn-sm"><FileDown size={13} /> PDF</button>
                    <button className="det-btn det-btn-secondary det-btn-sm"><CalendarClock size={13} /> Periodização</button>
                    <button className="det-btn det-btn-secondary det-btn-sm" onClick={() => toggleFav(p.id)} style={p.favorito ? { borderColor: '#eab308', color: '#eab308' } : {}}>
                      <Star size={13} style={p.favorito ? { fill: '#eab308' } : {}} /> {p.favorito ? 'Favorito' : 'Favoritar'}
                    </button>
                    <button className="det-btn det-btn-secondary det-btn-sm" onClick={() => duplicate(p)}><Copy size={13} /> Duplicar</button>
                    <div style={{ flex: 1 }} />
                    <button className="det-btn det-btn-sm" style={{ background: 'rgba(239,68,68,.06)', border: '1px solid rgba(239,68,68,.2)', color: '#ef4444' }} onClick={() => setConfirmDelete(p.id)}><Trash2 size={13} /> Excluir</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ── View Modal (read-only) ── */}
      {viewingPlano && createPortal(
        <div className="portal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setViewingPlano(null); }}>
          <div className="portal-modal" style={{ maxWidth: 720 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-color)', flexShrink: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
                <div className="antro-header-icon" style={{ width: 36, height: 36 }}><Utensils size={18} /></div>
                <div>
                  <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{viewingPlano.nome}</h3>
                  <div style={{ fontSize: '.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    {viewingPlano.refeicoes.reduce((s, r) => s + r.alimentos.reduce((a, f) => a + f.kcal, 0), 0)} Kcal &middot; {viewingPlano.refeicoes.length} refeições &middot; Criado em {fmtDate(viewingPlano.created_at)}
                  </div>
                </div>
              </div>
              <button className="det-modal-close" onClick={() => setViewingPlano(null)}><X size={18} /></button>
            </div>

            {/* Macros */}
            <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid var(--border-color)', flexShrink: 0 }}>
              {[
                { label: 'Calorias', value: `${viewingPlano.calorias}`, unit: 'Kcal', color: '#1e3a5f', icon: <Flame size={14} /> },
                { label: 'Proteínas', value: `${viewingPlano.proteinas}g`, color: '#ef4444', icon: <span style={{ width: 8, height: 8, borderRadius: 2, background: '#ef4444', display: 'inline-block' }} /> },
                { label: 'Lipídios', value: `${viewingPlano.lipidios}g`, color: '#eab308', icon: <span style={{ width: 8, height: 8, borderRadius: 2, background: '#eab308', display: 'inline-block' }} /> },
                { label: 'Carboidratos', value: `${viewingPlano.carboidratos}g`, color: '#3b82f6', icon: <span style={{ width: 8, height: 8, borderRadius: 2, background: '#3b82f6', display: 'inline-block' }} /> },
              ].map((m, i) => (
                <div key={i} style={{ flex: 1, padding: '.75rem 1rem', display: 'flex', alignItems: 'center', gap: '.5rem', borderRight: i < 3 ? '1px solid var(--border-color)' : 'none' }}>
                  {m.icon}
                  <div>
                    <div style={{ fontSize: '.5625rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.8px', color: 'var(--text-secondary)' }}>{m.label}</div>
                    <div className={m.color === '#1e3a5f' ? 'proto-accent' : ''} style={{ fontSize: '.9375rem', fontWeight: 800, color: m.color }}>{m.value}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Meals read-only */}
            <div style={{ flex: 1, overflow: 'auto', padding: '1rem 1.5rem' }}>
              {viewingPlano.refeicoes.map((ref) => {
                const totalKcal = ref.alimentos.reduce((s, a) => s + a.kcal, 0);
                return (
                  <div key={ref.id} style={{ border: '1px solid var(--border-color)', borderRadius: '.75rem', overflow: 'hidden', marginBottom: '.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '.75rem 1rem', background: 'var(--bg-primary)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                        <div className="proto-accent" style={{ opacity: .6 }}>{MEAL_ICONS[ref.nome] || <Utensils size={15} />}</div>
                        <span style={{ fontSize: '.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>{ref.nome}</span>
                        <span style={{ fontSize: '.6875rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '3px' }}><Clock size={11} /> {ref.horario}</span>
                      </div>
                      <span className="proto-accent" style={{ fontSize: '.75rem', fontWeight: 700 }}>{totalKcal} Kcal</span>
                    </div>
                    {ref.alimentos.map((al, ai) => (
                      <div key={ai} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '.5rem 1rem', borderTop: '1px solid var(--border-color)', fontSize: '.8125rem' }}>
                        <div><span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{al.nome}</span> <span style={{ color: 'var(--text-secondary)' }}>— {al.quantidade}</span></div>
                        <span style={{ color: 'var(--text-secondary)', fontSize: '.75rem' }}>{al.kcal} kcal</span>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>,
      document.body)}

      {/* ── Edit Modal (portal to body) ── */}
      {editingPlano && createPortal(
        <div className="portal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setEditingPlano(null); }}>
          <div className="portal-modal" style={{ maxWidth: 900 }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 1.5rem', borderBottom: '1px solid var(--border-color)', flexShrink: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
                <div className="antro-header-icon" style={{ width: 36, height: 36 }}><Utensils size={18} /></div>
                <div>
                  <input type="text" value={editingPlano.nome} onChange={e => setEditingPlano({ ...editingPlano, nome: e.target.value })}
                    style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', border: 'none', outline: 'none', background: 'transparent', width: '100%', padding: 0 }} />
                  <div style={{ fontSize: '.6875rem', color: 'var(--text-secondary)', marginTop: '1px' }}>
                    {editingPlano.refeicoes.reduce((s, r) => s + r.alimentos.reduce((a, f) => a + f.kcal, 0), 0)} Kcal &middot; {editingPlano.refeicoes.length} refeições
                  </div>
                </div>
              </div>
              <button className="det-modal-close" onClick={() => setEditingPlano(null)}><X size={18} /></button>
            </div>

            {/* Meals */}
            <div style={{ flex: 1, overflow: 'auto', padding: '1rem 1.5rem' }}>
              {editingPlano.refeicoes.map((ref, ri) => {
                const totalKcal = ref.alimentos.reduce((s, a) => s + a.kcal, 0);
                const updateMeal = (field: string, val: string) => {
                  const updated = { ...editingPlano, refeicoes: editingPlano.refeicoes.map((r, i) => i === ri ? { ...r, [field]: val } : r) };
                  setEditingPlano(updated);
                };
                const updateFood = (fi: number, field: string, val: string | number) => {
                  const updated = { ...editingPlano, refeicoes: editingPlano.refeicoes.map((r, i) => i === ri ? { ...r, alimentos: r.alimentos.map((a, j) => j === fi ? { ...a, [field]: val } : a) } : r) };
                  setEditingPlano(updated);
                };
                const removeFood = (fi: number) => {
                  const updated = { ...editingPlano, refeicoes: editingPlano.refeicoes.map((r, i) => i === ri ? { ...r, alimentos: r.alimentos.filter((_, j) => j !== fi) } : r) };
                  setEditingPlano(updated);
                };
                const addFood = () => {
                  const updated = { ...editingPlano, refeicoes: editingPlano.refeicoes.map((r, i) => i === ri ? { ...r, alimentos: [...r.alimentos, { nome: '', quantidade: '', kcal: 0 }] } : r) };
                  setEditingPlano(updated);
                };
                const removeMeal = () => {
                  setEditingPlano({ ...editingPlano, refeicoes: editingPlano.refeicoes.filter((_, i) => i !== ri) });
                };

                return (
                  <div key={ref.id} style={{ border: '1px solid var(--border-color)', borderRadius: '.75rem', overflow: 'hidden', marginBottom: '.75rem' }}>
                    {/* Meal header */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '.625rem 1rem', background: 'var(--bg-primary)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', flex: 1 }}>
                        <div className="proto-accent" style={{ opacity: .6 }}>{MEAL_ICONS[ref.nome] || <Utensils size={15} />}</div>
                        <input type="text" value={ref.nome} onChange={e => updateMeal('nome', e.target.value)}
                          style={{ fontSize: '.875rem', fontWeight: 600, color: 'var(--text-primary)', border: 'none', outline: 'none', background: 'transparent', flex: 1, padding: 0 }} />
                        <input type="text" value={ref.horario} onChange={e => updateMeal('horario', e.target.value)} placeholder="HH:MM"
                          style={{ fontSize: '.6875rem', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: '4px', padding: '2px 6px', width: '50px', textAlign: 'center', background: 'var(--card-bg, #fff)' }} />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                        <span className="proto-accent" style={{ fontSize: '.75rem', fontWeight: 700 }}>{totalKcal} Kcal</span>
                        <button onClick={removeMeal} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444', padding: '2px', display: 'flex' }}><Trash2 size={14} /></button>
                      </div>
                    </div>
                    {/* Food items */}
                    {ref.alimentos.map((al, ai) => (
                      <div key={ai} style={{ display: 'flex', alignItems: 'center', gap: '.5rem', padding: '.5rem 1rem', borderTop: '1px solid var(--border-color)', fontSize: '.8125rem' }}>
                        <GripVertical size={12} style={{ color: 'var(--border-color)', cursor: 'grab', flexShrink: 0 }} />
                        <input type="text" value={al.nome} onChange={e => updateFood(ai, 'nome', e.target.value)} placeholder="Nome do alimento"
                          style={{ flex: 2, border: '1px solid var(--border-color)', borderRadius: '4px', background: 'var(--card-bg, #fff)', color: 'var(--text-primary)', fontWeight: 500, fontSize: '.8125rem', padding: '4px 8px', outline: 'none' }} />
                        <input type="text" value={al.quantidade} onChange={e => updateFood(ai, 'quantidade', e.target.value)} placeholder="Quantidade"
                          style={{ flex: 1, border: '1px solid var(--border-color)', borderRadius: '4px', background: 'var(--card-bg, #fff)', color: 'var(--text-secondary)', fontSize: '.8125rem', padding: '4px 8px', outline: 'none' }} />
                        <input type="number" value={al.kcal || ''} onChange={e => updateFood(ai, 'kcal', parseInt(e.target.value) || 0)} placeholder="kcal"
                          style={{ width: '60px', border: '1px solid var(--border-color)', borderRadius: '4px', padding: '4px 6px', fontSize: '.8125rem', textAlign: 'right', color: 'var(--text-secondary)', background: 'var(--card-bg, #fff)', outline: 'none' }} />
                        <button onClick={() => removeFood(ai)} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444', padding: '2px', display: 'flex', flexShrink: 0 }}><X size={13} /></button>
                      </div>
                    ))}
                    {/* Add food */}
                    <div style={{ padding: '.5rem 1rem', borderTop: '1px solid var(--border-color)' }}>
                      <button className="proto-accent" onClick={addFood} style={{ display: 'flex', alignItems: 'center', gap: '4px', border: 'none', background: 'none', fontSize: '.75rem', fontWeight: 600, cursor: 'pointer', padding: '4px 0' }}>
                        <Plus size={13} /> Adicionar alimento
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Add meal */}
              <button onClick={() => setEditingPlano({ ...editingPlano, refeicoes: [...editingPlano.refeicoes, { id: `r${Date.now()}`, nome: 'Nova refeição', horario: '', alimentos: [] }] })}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', width: '100%', padding: '.75rem', border: '2px dashed var(--border-color)', borderRadius: '.75rem', background: 'transparent', color: 'var(--text-secondary)', fontSize: '.8125rem', fontWeight: 600, cursor: 'pointer', transition: 'all .2s ease' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary-color)'; e.currentTarget.style.color = 'var(--primary-color)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-color)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
              >
                <Plus size={15} /> Adicionar refeição
              </button>
            </div>

            {/* Footer */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 1.5rem', borderTop: '1px solid var(--border-color)', flexShrink: 0 }}>
              <button className="det-btn det-btn-secondary" onClick={() => setEditingPlano(null)}>Cancelar</button>
              <button className="det-btn det-btn-primary" onClick={() => {
                setPlanos(prev => prev.map(p => p.id === editingPlano.id ? editingPlano : p));
                setEditingPlano(null);
              }}><Save size={14} /> Salvar alterações</button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Delete Modal (portal to body) */}
      {confirmDelete && createPortal(
        <div className="portal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setConfirmDelete(null); }}>
          <div className="portal-modal" style={{ maxWidth: 400 }}>
            <div className="det-modal-body" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'rgba(239,68,68,.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto .75rem', color: '#ef4444' }}><Trash2 size={24} /></div>
              <h3 style={{ fontSize: '1.0625rem', fontWeight: 600, margin: '0 0 .5rem' }}>Excluir plano alimentar?</h3>
              <p style={{ fontSize: '.875rem', color: 'var(--text-secondary)', margin: '0 0 1.25rem' }}>Esta ação não pode ser desfeita.</p>
              <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'center' }}>
                <button className="det-btn det-btn-secondary" onClick={() => setConfirmDelete(null)}>Cancelar</button>
                <button className="det-btn" style={{ background: '#ef4444', color: '#fff' }} onClick={() => { setPlanos(prev => prev.filter(p => p.id !== confirmDelete)); setConfirmDelete(null); setSelectedId(null); }}><Trash2 size={14} /> Excluir</button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
