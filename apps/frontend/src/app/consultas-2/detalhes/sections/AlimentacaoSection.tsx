'use client';

import { useState, useEffect } from 'react';
import { gatewayClient } from '@/lib/gatewayClient';
import { Utensils, Plus, Trash2, GripVertical, Coffee, Sun, Moon, Apple, Clock, Edit, X, Save, Loader2 } from 'lucide-react';
import CollapsibleSection from '../../components/CollapsibleSection';
import { useFieldEditor } from '../../hooks/useFieldEditor';

import type { SolutionType } from '../../types';

const MEAL_ICONS: Record<string, React.ReactNode> = {
  'Cafe da Manha': <Coffee size={15} />, 'Lanche da Manha': <Apple size={15} />,
  'Almoco': <Sun size={15} />, 'Lanche da Tarde': <Apple size={15} />, 'Jantar': <Moon size={15} />,
};

interface Props {
  consultaId: string;
  onNavigate: (s: SolutionType) => void;
  onBackToSelector: () => void;
  controlledEditing?: boolean;
  onToggleEdit?: () => void;
}

const MOCK_ALIMENTACAO = [
  {
    id: 'mock-1', nome: 'Cafe da Manha', ordem: 1,
    data: { principal: [
      { alimento: 'Ovos mexidos (2 unidades)', gramas: '120g', observacao: 'Preparar com azeite extra virgem' },
      { alimento: 'Pao integral', gramas: '50g', observacao: 'Preferir fermentacao natural' },
      { alimento: 'Abacate', gramas: '80g', observacao: '' },
      { alimento: 'Cafe sem acucar', gramas: '200ml', observacao: 'Limitar a 1 xicara pela manha' },
    ]},
  },
  {
    id: 'mock-2', nome: 'Lanche da Manha', ordem: 2,
    data: { principal: [
      { alimento: 'Castanhas mistas', gramas: '30g', observacao: 'Castanha-do-para, nozes e amendoas' },
      { alimento: 'Maca com casca', gramas: '150g', observacao: '' },
    ]},
  },
  {
    id: 'mock-3', nome: 'Almoco', ordem: 3,
    data: { principal: [
      { alimento: 'Arroz integral', gramas: '150g', observacao: '' },
      { alimento: 'Feijao carioca', gramas: '100g', observacao: '' },
      { alimento: 'Peito de frango grelhado', gramas: '150g', observacao: 'Temperar com ervas naturais' },
      { alimento: 'Salada de folhas verdes', gramas: '100g', observacao: 'Rucula, alface e agriao' },
      { alimento: 'Brocolis cozido no vapor', gramas: '80g', observacao: 'Nao cozinhar em excesso' },
      { alimento: 'Azeite extra virgem', gramas: '10ml', observacao: 'Adicionar cru na salada' },
    ]},
  },
  {
    id: 'mock-4', nome: 'Lanche da Tarde', ordem: 4,
    data: { principal: [
      { alimento: 'Iogurte natural integral', gramas: '170g', observacao: 'Sem acucar adicionado' },
      { alimento: 'Granola sem acucar', gramas: '30g', observacao: '' },
      { alimento: 'Banana', gramas: '100g', observacao: '' },
    ]},
  },
  {
    id: 'mock-5', nome: 'Jantar', ordem: 5,
    data: { principal: [
      { alimento: 'Salmao grelhado', gramas: '150g', observacao: 'Rico em omega-3' },
      { alimento: 'Batata doce assada', gramas: '120g', observacao: '' },
      { alimento: 'Salada de tomate e pepino', gramas: '100g', observacao: 'Temperar com limao e azeite' },
      { alimento: 'Cha de camomila', gramas: '200ml', observacao: 'Consumir 30min antes de dormir' },
    ]},
  },
];

export default function AlimentacaoSection({ consultaId, onNavigate, onBackToSelector, controlledEditing, onToggleEdit }: Props) {
  const [meals, setMeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [internalEditing, setInternalEditing] = useState(false);
  const isControlled = typeof onToggleEdit === 'function';
  const isEditing = isControlled ? !!controlledEditing : internalEditing;
  const [editingFood, setEditingFood] = useState<{ mealId: string; foodIdx: number } | null>(null);
  const [editValues, setEditValues] = useState<{ alimento: string; gramas: string; observacao: string }>({ alimento: '', gramas: '', observacao: '' });

  const startEditFood = (mealId: string, foodIdx: number, food: any) => {
    setEditingFood({ mealId, foodIdx });
    setEditValues({ alimento: food.alimento || '', gramas: food.gramas || food.quantidade || '', observacao: food.observacao || '' });
  };

  const saveEditFood = () => {
    if (!editingFood) return;
    setMeals(prev => prev.map(m => {
      if (m.id !== editingFood.mealId) return m;
      const foods = [...(m.data?.principal || [])];
      foods[editingFood.foodIdx] = { ...foods[editingFood.foodIdx], ...editValues };
      return { ...m, data: { ...m.data, principal: foods } };
    }));
    setEditingFood(null);
  };

  const deleteFood = (mealId: string, foodIdx: number) => {
    setMeals(prev => prev.map(m => {
      if (m.id !== mealId) return m;
      const foods = (m.data?.principal || []).filter((_: any, i: number) => i !== foodIdx);
      return { ...m, data: { ...m.data, principal: foods } };
    }));
  };

  const addFood = (mealId: string) => {
    setMeals(prev => prev.map(m => {
      if (m.id !== mealId) return m;
      const foods = [...(m.data?.principal || []), { alimento: 'Novo alimento', gramas: '0g', observacao: '' }];
      return { ...m, data: { ...m.data, principal: foods } };
    }));
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await gatewayClient.get(`/alimentacao/${consultaId}`);
        if (res.success && res.alimentacao_data) {
          const data = Array.isArray(res.alimentacao_data) ? res.alimentacao_data : [];
          const parsed = data.map((m: any) => {
            let p = m.data;
            if (typeof p === 'string') { try { p = JSON.parse(p); } catch { p = { principal: [] }; } }
            return { ...m, data: p };
          });
          setMeals(parsed.length > 0 ? parsed : MOCK_ALIMENTACAO);
        } else {
          setMeals(MOCK_ALIMENTACAO);
        }
      } catch {
        setMeals(MOCK_ALIMENTACAO);
      }
      setLoading(false);
    })();
  }, [consultaId]);

  useEffect(() => {
    if (!isEditing) setEditingFood(null);
  }, [isEditing]);

  if (loading) return <div className="c2-loading" style={{ padding: '3rem' }}><div className="c2-spinner" /></div>;

  return (
    <div>
      {/* Edit toggle (oculto quando controlado por componente pai) */}
      {!isControlled && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '.75rem' }}>
          <button
            onClick={() => { setInternalEditing(v => !v); setEditingFood(null); }}
            className={`c2-btn c2-btn-sm ${isEditing ? 'c2-btn-primary' : 'c2-btn-secondary'}`}
          >
            {isEditing ? <><X size={13} /> Fechar edição</> : <><Edit size={13} /> Editar</>}
          </button>
        </div>
      )}

      {meals.length === 0 ? (
        <div className="c2-empty"><h4>Nenhum dado de alimentação</h4><p>Adicione refeições ao protocolo.</p></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
          {meals.sort((a, b) => (a.ordem || 0) - (b.ordem || 0)).map((meal) => {
            const foods = meal.data?.principal || [];
            return (
              <div key={meal.id} style={{ border: '1px solid var(--c2-border)', borderRadius: 'var(--c2-radius)', overflow: 'hidden', background: 'var(--c2-surface)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '.75rem 1rem', background: 'var(--c2-surface, #fff)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                    <div style={{ color: 'var(--c2-primary)', opacity: .6 }}>{MEAL_ICONS[meal.nome] || <Utensils size={15} />}</div>
                    <span style={{ fontSize: '.875rem', fontWeight: 600, color: 'var(--c2-text)' }}>{meal.nome}</span>
                  </div>
                  <span style={{ fontSize: '.75rem', fontWeight: 600, color: 'var(--c2-primary)' }}>{foods.length} itens</span>
                </div>
                {foods.length > 0 && foods.map((food: any, fi: number) => {
                  const isEditingThis = editingFood?.mealId === meal.id && editingFood?.foodIdx === fi;

                  if (isEditingThis) {
                    return (
                      <div key={fi} style={{ padding: '.75rem 1rem', borderTop: '1px solid var(--c2-border)', fontSize: '.8125rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 100px 1fr', gap: '.5rem', marginBottom: '.5rem' }}>
                          <div>
                            <div style={{ fontSize: '.6875rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--c2-text-muted)', marginBottom: '3px' }}>Alimento</div>
                            <input value={editValues.alimento} onChange={e => setEditValues(v => ({ ...v, alimento: e.target.value }))} style={{ width: '100%', padding: '.375rem .5rem', border: '1px solid var(--c2-primary)', borderRadius: 'var(--c2-radius-sm)', fontSize: '.8125rem', outline: 'none', boxSizing: 'border-box' }} />
                          </div>
                          <div>
                            <div style={{ fontSize: '.6875rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--c2-text-muted)', marginBottom: '3px' }}>Gramatura</div>
                            <input value={editValues.gramas} onChange={e => setEditValues(v => ({ ...v, gramas: e.target.value }))} style={{ width: '100%', padding: '.375rem .5rem', border: '1px solid var(--c2-primary)', borderRadius: 'var(--c2-radius-sm)', fontSize: '.8125rem', outline: 'none', boxSizing: 'border-box' }} />
                          </div>
                          <div>
                            <div style={{ fontSize: '.6875rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--c2-text-muted)', marginBottom: '3px' }}>Observação</div>
                            <input value={editValues.observacao} onChange={e => setEditValues(v => ({ ...v, observacao: e.target.value }))} style={{ width: '100%', padding: '.375rem .5rem', border: '1px solid var(--c2-primary)', borderRadius: 'var(--c2-radius-sm)', fontSize: '.8125rem', outline: 'none', boxSizing: 'border-box' }} />
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '.375rem', justifyContent: 'flex-end' }}>
                          <button className="c2-btn c2-btn-sm c2-btn-secondary" onClick={() => setEditingFood(null)}><X size={12} /> Cancelar</button>
                          <button className="c2-btn c2-btn-sm c2-btn-primary" onClick={saveEditFood}><Save size={12} /> Salvar</button>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={fi}
                      onClick={isEditing ? () => startEditFood(meal.id, fi, food) : undefined}
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '.5rem 1rem', borderTop: '1px solid var(--c2-border)', fontSize: '.8125rem', cursor: isEditing ? 'pointer' : 'default', transition: 'background .15s' }}
                      onMouseEnter={e => { if (isEditing) e.currentTarget.style.background = 'rgba(30,58,95,.03)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                        <GripVertical size={12} style={{ color: 'var(--c2-border)', cursor: 'grab' }} />
                        <span style={{ fontWeight: 500, color: 'var(--c2-text)' }}>{food.alimento}</span>
                        <span style={{ color: 'var(--c2-text-muted)' }}>— {food.gramas || food.quantidade}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                        {food.observacao && <span style={{ fontSize: '.6875rem', color: 'var(--c2-text-muted)', fontStyle: 'italic' }}>{food.observacao}</span>}
                        {isEditing && (
                          <button onClick={e => { e.stopPropagation(); deleteFood(meal.id, fi); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', padding: '2px', display: 'flex' }}>
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
                {isEditing && (
                  <div style={{ padding: '.5rem 1rem', borderTop: '1px solid var(--c2-border)' }}>
                    <button className="c2-btn c2-btn-sm c2-btn-secondary" onClick={() => addFood(meal.id)}>
                      <Plus size={13} /> Adicionar item
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
