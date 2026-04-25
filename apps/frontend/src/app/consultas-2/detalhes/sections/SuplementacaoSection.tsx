'use client';

import { useState, useEffect } from 'react';
import { gatewayClient } from '@/lib/gatewayClient';
import { Pill, Plus, Trash2, FlaskConical, Flower2, Droplets, Edit, X } from 'lucide-react';
import CollapsibleSection from '../../components/CollapsibleSection';
import DataField from '../../components/DataField';
import { useFieldEditor } from '../../hooks/useFieldEditor';
import type { SolutionType } from '../../types';

const CATEGORIES = [
  { key: 'suplementos', label: 'Suplementos', icon: <Pill size={15} />, color: '#3b82f6' },
  { key: 'fitoterapicos', label: 'Fitoterápicos', icon: <FlaskConical size={15} />, color: '#16a34a' },
  { key: 'homeopatia', label: 'Homeopatia', icon: <Droplets size={15} />, color: '#a855f7' },
  { key: 'florais_bach', label: 'Florais de Bach', icon: <Flower2 size={15} />, color: '#ec4899' },
];

interface Props {
  consultaId: string;
  onNavigate: (s: SolutionType) => void;
  onBackToSelector: () => void;
  controlledEditing?: boolean;
  onToggleEdit?: () => void;
}

const MOCK_SUPLEMENTACAO = {
  suplementos: [
    { nome: 'Vitamina D3', objetivo: 'Correção de deficiência e suporte imunológico', dosagem: '10.000 UI/dia por 8 semanas, depois 4.000 UI/dia manutenção', horario: 'Após o almoço (com gordura)', inicio: '13/04/2026', termino: 'Uso contínuo com reavaliação semestral' },
    { nome: 'Magnésio Quelato (Bisglicinato)', objetivo: 'Melhora da qualidade do sono, redução de tensão muscular e ansiedade', dosagem: '400mg/dia', horario: 'Antes de dormir (21h-22h)', inicio: '13/04/2026', termino: '3 meses com reavaliação' },
    { nome: 'Ômega-3 (EPA/DHA)', objetivo: 'Anti-inflamatório, suporte cognitivo e cardiovascular', dosagem: '2g/dia (1200mg EPA + 800mg DHA)', horario: 'Após o almoço', inicio: '13/04/2026', termino: 'Uso contínuo' },
    { nome: 'Zinco Quelato', objetivo: 'Suporte imunológico e hormonal', dosagem: '30mg/dia', horario: 'Em jejum pela manhã ou antes de dormir', inicio: '13/04/2026', termino: '3 meses' },
    { nome: 'Complexo B Metilado', objetivo: 'Suporte ao metabolismo energético e sistema nervoso', dosagem: '1 cápsula/dia', horario: 'Pela manhã com o café da manhã', inicio: '13/04/2026', termino: 'Uso contínuo' },
  ],
  fitoterapicos: [
    { nome: 'Ashwagandha (Withania somnifera)', objetivo: 'Redução do cortisol, adaptógeno para estresse crônico', dosagem: '600mg/dia (extrato padronizado KSM-66)', horario: 'Pela manhã e antes de dormir (300mg + 300mg)', inicio: '13/04/2026', termino: '3 meses com pausa de 1 mês' },
    { nome: 'Rhodiola Rosea', objetivo: 'Melhora de fadiga mental e performance cognitiva', dosagem: '400mg/dia (extrato padronizado 3% rosavinas)', horario: 'Pela manhã em jejum', inicio: '13/04/2026', termino: '2 meses com reavaliação' },
    { nome: 'Valeriana + Passiflora', objetivo: 'Auxílio ao sono e redução da latência', dosagem: '500mg Valeriana + 300mg Passiflora', horario: '30 minutos antes de dormir', inicio: '13/04/2026', termino: '2 meses' },
  ],
  homeopatia: [
    { nome: 'Nux Vomica 30CH', objetivo: 'Irritabilidade, sobrecarga mental e dificuldades digestivas por estresse', dosagem: '5 glóbulos sublinguais, 2x/dia', horario: 'Manhã (em jejum) e noite (antes de dormir)', inicio: '13/04/2026', termino: 'Reavaliação em 30 dias' },
    { nome: 'Ignatia Amara 200CH', objetivo: 'Somatização emocional, nó na garganta, ansiedade', dosagem: '5 glóbulos sublinguais, 1x/semana', horario: 'Aos domingos pela manhã', inicio: '13/04/2026', termino: 'Reavaliação em 45 dias' },
  ],
  florais_bach: [
    { nome: 'White Chestnut', objetivo: 'Pensamentos repetitivos e ruminação mental', dosagem: '4 gotas, 4x/dia', horario: 'Ao acordar, antes do almoço, no meio da tarde e antes de dormir', inicio: '13/04/2026', termino: '1 mês com reavaliação' },
    { nome: 'Elm', objetivo: 'Sobrecarga por excesso de responsabilidades', dosagem: '4 gotas, 4x/dia', horario: 'Ao acordar, antes do almoço, no meio da tarde e antes de dormir', inicio: '13/04/2026', termino: '1 mês com reavaliação' },
    { nome: 'Oak', objetivo: 'Autocobrança excessiva, dificuldade de parar mesmo esgotado', dosagem: '4 gotas, 4x/dia', horario: 'Ao acordar, antes do almoço, no meio da tarde e antes de dormir', inicio: '13/04/2026', termino: '1 mês com reavaliação' },
  ],
};

export default function SuplementacaoSection({ consultaId, onNavigate, onBackToSelector, controlledEditing, onToggleEdit }: Props) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('suplementos');
  const [internalEditing, setInternalEditing] = useState(false);
  const isControlled = typeof onToggleEdit === 'function';
  const isEditing = isControlled ? !!controlledEditing : internalEditing;
  const setIsEditing = (v: boolean) => { if (!isControlled) setInternalEditing(v); };
  const { saveSuplementacaoField } = useFieldEditor();

  const handleSave = async (fieldPath: string, newValue: string) => {
    setData((prev: any) => {
      const updated = { ...prev };
      const parts = fieldPath.split('.');
      if (parts.length === 3) {
        const [cat, idx, field] = parts;
        const items = [...(updated[cat] || [])];
        items[Number(idx)] = { ...items[Number(idx)], [field]: newValue };
        updated[cat] = items;
      }
      return updated;
    });
    try { await saveSuplementacaoField(fieldPath, newValue, consultaId); } catch {}
  };

  const deleteItem = (category: string, idx: number) => {
    setData((prev: any) => {
      const updated = { ...prev };
      updated[category] = (updated[category] || []).filter((_: any, i: number) => i !== idx);
      return updated;
    });
  };

  const addItem = (category: string) => {
    setData((prev: any) => {
      const updated = { ...prev };
      updated[category] = [...(updated[category] || []), { nome: 'Novo item', objetivo: '', dosagem: '', horario: '', inicio: '', termino: '' }];
      return updated;
    });
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await gatewayClient.get(`/solucao-suplementacao/${consultaId}`);
        if (res.success && res.suplementacao_data) {
          setData(res.suplementacao_data);
        } else {
          setData(MOCK_SUPLEMENTACAO);
        }
      } catch {
        setData(MOCK_SUPLEMENTACAO);
      }
      setLoading(false);
    })();
  }, [consultaId]);

  if (loading) return <div className="c2-loading" style={{ padding: '3rem' }}><div className="c2-spinner" /></div>;

  const items = data[activeCategory] || [];
  const cat = CATEGORIES.find(c => c.key === activeCategory)!;

  return (
    <div>
      {/* Edit toggle (oculto quando controlado por componente pai) */}
      {!isControlled && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '.75rem' }}>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className={`c2-btn c2-btn-sm ${isEditing ? 'c2-btn-primary' : 'c2-btn-secondary'}`}
          >
            {isEditing ? <><X size={13} /> Fechar edição</> : <><Edit size={13} /> Editar</>}
          </button>
        </div>
      )}

      {/* Category tabs */}
      <div style={{ display: 'flex', gap: '.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        {CATEGORIES.map(c => (
          <button
            key={c.key}
            onClick={() => setActiveCategory(c.key)}
            className={`c2-btn c2-btn-sm ${activeCategory === c.key ? 'c2-btn-primary' : 'c2-btn-secondary'}`}
          >
            {c.icon} {c.label} ({(data[c.key] || []).length})
          </button>
        ))}
      </div>

      {/* Items */}
      {items.length === 0 ? (
        <div className="c2-empty" style={{ padding: '2rem' }}>
          <h4>Nenhum item em {cat.label}</h4>
          {isEditing && <button className="c2-btn c2-btn-primary c2-btn-sm" onClick={() => addItem(activeCategory)}><Plus size={13} /> Adicionar</button>}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '.5rem' }}>
          {items.map((item: any, i: number) => (
            <CollapsibleSection key={i} title={item.nome || `Item ${i + 1}`} icon={cat.icon} defaultOpen={i === 0} badge={
              isEditing ? (
                <button onClick={e => { e.stopPropagation(); deleteItem(activeCategory, i); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', padding: '2px', display: 'flex', marginLeft: '.5rem' }}>
                  <Trash2 size={13} />
                </button>
              ) : undefined
            }>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '.25rem' }}>
                <DataField label="Nome" value={item.nome} fieldPath={`${activeCategory}.${i}.nome`} consultaId={consultaId} onSave={(fp, v) => handleSave(fp, v)} forceEdit={isEditing} etapa="suplementacao" />
                <DataField label="Objetivo" value={item.objetivo} fieldPath={`${activeCategory}.${i}.objetivo`} consultaId={consultaId} onSave={(fp, v) => handleSave(fp, v)} forceEdit={isEditing} etapa="suplementacao" />
                <DataField label="Dosagem" value={item.dosagem} fieldPath={`${activeCategory}.${i}.dosagem`} consultaId={consultaId} onSave={(fp, v) => handleSave(fp, v)} forceEdit={isEditing} etapa="suplementacao" />
                <DataField label="Horário" value={item.horario} fieldPath={`${activeCategory}.${i}.horario`} consultaId={consultaId} onSave={(fp, v) => handleSave(fp, v)} forceEdit={isEditing} etapa="suplementacao" />
                <DataField label="Início" value={item.inicio || ''} fieldPath={`${activeCategory}.${i}.inicio`} consultaId={consultaId} onSave={(fp, v) => handleSave(fp, v)} forceEdit={isEditing} etapa="suplementacao" />
                <DataField label="Término" value={item.termino || ''} fieldPath={`${activeCategory}.${i}.termino`} consultaId={consultaId} onSave={(fp, v) => handleSave(fp, v)} forceEdit={isEditing} etapa="suplementacao" />
              </div>
            </CollapsibleSection>
          ))}
          {isEditing && (
            <button className="c2-btn c2-btn-secondary c2-btn-sm" style={{ alignSelf: 'flex-start', marginTop: '.5rem' }} onClick={() => addItem(activeCategory)}>
              <Plus size={13} /> Adicionar {cat.label.toLowerCase()}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
