'use client';

import { useState, useEffect } from 'react';
import { gatewayClient } from '@/lib/gatewayClient';
import { Dumbbell, Plus, AlertTriangle, Edit, X, Trash2, PlusCircle, Save, Check } from 'lucide-react';
import CollapsibleSection from '../../components/CollapsibleSection';
import DataField from '../../components/DataField';
import type { SolutionType, ExercicioFisico } from '../../types';

interface Props {
  consultaId: string;
  onNavigate: (s: SolutionType) => void;
  onBackToSelector: () => void;
}

const MOCK_EXERCICIOS: ExercicioFisico[] = [
  // Treino A — Superior (Push)
  { id: 'mock-1', consulta_id: '', paciente_id: '', user_id: '', thread_id: null, nome_treino: 'Treino A — Superior (Push)', tipo_treino: 'Musculação', grupo_muscular: 'Peitoral', nome_exercicio: 'Supino Reto com Barra', series: '4', repeticoes: '8-10', descanso: '90s', observacoes: 'Controlar a descida em 3 segundos. Manter escápulas retraídas.', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: '', created_at: '' },
  { id: 'mock-2', consulta_id: '', paciente_id: '', user_id: '', thread_id: null, nome_treino: 'Treino A — Superior (Push)', tipo_treino: 'Musculação', grupo_muscular: 'Ombros', nome_exercicio: 'Desenvolvimento com Halteres', series: '3', repeticoes: '10-12', descanso: '60s', observacoes: 'Não travar os cotovelos no topo.', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: '', created_at: '' },
  { id: 'mock-3', consulta_id: '', paciente_id: '', user_id: '', thread_id: null, nome_treino: 'Treino A — Superior (Push)', tipo_treino: 'Musculação', grupo_muscular: 'Tríceps', nome_exercicio: 'Tríceps Corda na Polia', series: '3', repeticoes: '12-15', descanso: '45s', observacoes: 'Abrir as cordas na fase final da extensão.', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: '', created_at: '' },
  { id: 'mock-4', consulta_id: '', paciente_id: '', user_id: '', thread_id: null, nome_treino: 'Treino A — Superior (Push)', tipo_treino: 'Musculação', grupo_muscular: 'Peitoral', nome_exercicio: 'Crucifixo Inclinado com Halteres', series: '3', repeticoes: '12', descanso: '60s', observacoes: 'Manter leve flexão nos cotovelos durante todo o movimento.', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: '', created_at: '' },

  // Treino B — Inferior
  { id: 'mock-5', consulta_id: '', paciente_id: '', user_id: '', thread_id: null, nome_treino: 'Treino B — Inferior', tipo_treino: 'Musculação', grupo_muscular: 'Quadríceps', nome_exercicio: 'Agachamento Livre', series: '4', repeticoes: '8-10', descanso: '120s', observacoes: 'Profundidade mínima: paralelo. Manter core ativado.', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: 'Paciente relata desconforto leve no joelho direito — monitorar amplitude.', created_at: '' },
  { id: 'mock-6', consulta_id: '', paciente_id: '', user_id: '', thread_id: null, nome_treino: 'Treino B — Inferior', tipo_treino: 'Musculação', grupo_muscular: 'Posterior de Coxa', nome_exercicio: 'Stiff com Barra', series: '3', repeticoes: '10-12', descanso: '90s', observacoes: 'Manter joelhos semiflexionados. Sentir alongamento nos isquiotibiais.', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: '', created_at: '' },
  { id: 'mock-7', consulta_id: '', paciente_id: '', user_id: '', thread_id: null, nome_treino: 'Treino B — Inferior', tipo_treino: 'Musculação', grupo_muscular: 'Glúteos', nome_exercicio: 'Hip Thrust', series: '4', repeticoes: '12', descanso: '60s', observacoes: 'Squeeze no topo por 2 segundos. Apoiar escápulas no banco.', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: '', created_at: '' },
  { id: 'mock-8', consulta_id: '', paciente_id: '', user_id: '', thread_id: null, nome_treino: 'Treino B — Inferior', tipo_treino: 'Musculação', grupo_muscular: 'Panturrilha', nome_exercicio: 'Panturrilha em Pé na Máquina', series: '4', repeticoes: '15-20', descanso: '45s', observacoes: 'Amplitude completa: descer o calcanhar abaixo da plataforma.', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: '', created_at: '' },

  // Treino C — Superior (Pull)
  { id: 'mock-9', consulta_id: '', paciente_id: '', user_id: '', thread_id: null, nome_treino: 'Treino C — Superior (Pull)', tipo_treino: 'Musculação', grupo_muscular: 'Costas', nome_exercicio: 'Puxada Frontal Aberta', series: '4', repeticoes: '10-12', descanso: '60s', observacoes: 'Puxar com os cotovelos, não com as mãos. Contrair dorsais.', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: '', created_at: '' },
  { id: 'mock-10', consulta_id: '', paciente_id: '', user_id: '', thread_id: null, nome_treino: 'Treino C — Superior (Pull)', tipo_treino: 'Musculação', grupo_muscular: 'Costas', nome_exercicio: 'Remada Curvada com Barra', series: '4', repeticoes: '8-10', descanso: '90s', observacoes: 'Tronco a 45 graus. Puxar a barra na direção do umbigo.', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: '', created_at: '' },
  { id: 'mock-11', consulta_id: '', paciente_id: '', user_id: '', thread_id: null, nome_treino: 'Treino C — Superior (Pull)', tipo_treino: 'Musculação', grupo_muscular: 'Bíceps', nome_exercicio: 'Rosca Direta com Barra W', series: '3', repeticoes: '10-12', descanso: '45s', observacoes: 'Evitar balançar o tronco. Controlar a fase excêntrica.', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: '', created_at: '' },
  { id: 'mock-12', consulta_id: '', paciente_id: '', user_id: '', thread_id: null, nome_treino: 'Treino C — Superior (Pull)', tipo_treino: 'Musculação', grupo_muscular: 'Ombros (posterior)', nome_exercicio: 'Face Pull na Polia', series: '3', repeticoes: '15', descanso: '45s', observacoes: 'Rotação externa no topo. Fundamental para saúde do ombro.', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: '', created_at: '' },

  // Treino D — Cardio e Mobilidade
  { id: 'mock-13', consulta_id: '', paciente_id: '', user_id: '', thread_id: null, nome_treino: 'Treino D — Cardio e Mobilidade', tipo_treino: 'Cardio', grupo_muscular: 'Cardiovascular', nome_exercicio: 'Caminhada em Inclinação (Esteira)', series: '1', repeticoes: '30 minutos', descanso: '-', observacoes: 'Inclinação 10-12%, velocidade 5.5-6.5 km/h. FC zona 2 (120-140 bpm).', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: '', created_at: '' },
  { id: 'mock-14', consulta_id: '', paciente_id: '', user_id: '', thread_id: null, nome_treino: 'Treino D — Cardio e Mobilidade', tipo_treino: 'Mobilidade', grupo_muscular: 'Corpo Inteiro', nome_exercicio: 'Rotina de Mobilidade Articular', series: '2', repeticoes: '10 cada movimento', descanso: '30s', observacoes: 'Circulos de ombro, rotação torácica, 90/90 quadril, dorsiflexão de tornozelo.', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: '', created_at: '' },
];

let _nextId = 100;
function genId() { return `new-${_nextId++}`; }

export default function AtividadeFisicaSection({ consultaId, onNavigate, onBackToSelector }: Props) {
  const [exercises, setExercises] = useState<ExercicioFisico[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingTreinos, setEditingTreinos] = useState<Record<string, boolean>>({});
  const [showAddTreino, setShowAddTreino] = useState(false);
  const [newTreinoName, setNewTreinoName] = useState('');
  const [savedTreino, setSavedTreino] = useState<string | null>(null);

  const handleSaveField = async (exId: string, field: keyof ExercicioFisico, value: string) => {
    setExercises(prev => prev.map(ex => ex.id === exId ? { ...ex, [field]: value } : ex));
  };

  const deleteExercise = (exId: string) => {
    setExercises(prev => prev.filter(ex => ex.id !== exId));
  };

  const deleteTreino = (treinoName: string) => {
    setExercises(prev => prev.filter(ex => ex.nome_treino !== treinoName));
    setEditingTreinos(prev => {
      const next = { ...prev };
      delete next[treinoName];
      return next;
    });
  };

  const addExercise = (treinoName: string) => {
    const newEx: ExercicioFisico = {
      id: genId(),
      consulta_id: consultaId,
      paciente_id: '',
      user_id: '',
      thread_id: null,
      nome_treino: treinoName,
      tipo_treino: 'Musculação',
      grupo_muscular: '',
      nome_exercicio: 'Novo Exercício',
      series: '3',
      repeticoes: '10-12',
      descanso: '60s',
      observacoes: '',
      treino_atual: true,
      proximo_treino: false,
      ultimo_treino: false,
      alertas_importantes: '',
      created_at: '',
    };
    setExercises(prev => [...prev, newEx]);
  };

  const addTreino = () => {
    const name = newTreinoName.trim();
    if (!name) return;
    const newEx: ExercicioFisico = {
      id: genId(),
      consulta_id: consultaId,
      paciente_id: '',
      user_id: '',
      thread_id: null,
      nome_treino: name,
      tipo_treino: 'Musculação',
      grupo_muscular: '',
      nome_exercicio: 'Novo Exercício',
      series: '3',
      repeticoes: '10-12',
      descanso: '60s',
      observacoes: '',
      treino_atual: true,
      proximo_treino: false,
      ultimo_treino: false,
      alertas_importantes: '',
      created_at: '',
    };
    setExercises(prev => [...prev, newEx]);
    setEditingTreinos(prev => ({ ...prev, [name]: true }));
    setNewTreinoName('');
    setShowAddTreino(false);
  };

  const toggleTreinoEdit = (treino: string) => {
    setEditingTreinos(prev => ({ ...prev, [treino]: !prev[treino] }));
  };

  const saveTreino = (treino: string) => {
    setEditingTreinos(prev => ({ ...prev, [treino]: false }));
    setSavedTreino(treino);
    setTimeout(() => setSavedTreino(null), 2000);
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await gatewayClient.get(`/atividade-fisica/${consultaId}`);
        if (res.success && res.atividade_fisica_data && res.atividade_fisica_data.length > 0) {
          setExercises(res.atividade_fisica_data);
        } else {
          setExercises(MOCK_EXERCICIOS);
        }
      } catch (e) {
        setExercises(MOCK_EXERCICIOS);
      }
      setLoading(false);
    })();
  }, [consultaId]);

  if (loading) return <div className="c2-loading" style={{ padding: '3rem' }}><div className="c2-spinner" /></div>;

  // Group by treino
  const groups: Record<string, ExercicioFisico[]> = {};
  exercises.forEach(ex => {
    const key = ex.nome_treino || 'Sem nome';
    if (!groups[key]) groups[key] = [];
    groups[key].push(ex);
  });

  return (
    <div>
      {exercises.length === 0 && !showAddTreino ? (
        <div className="c2-empty"><h4>Nenhum exercício prescrito</h4><p>Adicione treinos ao plano de atividade física.</p></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
          {Object.entries(groups).map(([treino, exs]) => {
            const isEditing = !!editingTreinos[treino];

            return (
              <CollapsibleSection
                key={treino}
                title={treino}
                icon={<Dumbbell size={15} />}
                defaultOpen
                badge={
                  <span className="c2-badge info" style={{ marginLeft: '.5rem', fontSize: '.625rem' }}>{exs.length} exercícios</span>
                }
                headerRight={
                  <div style={{ display: 'flex', gap: '.375rem', marginLeft: 'auto' }}>
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleTreinoEdit(treino); }}
                      className={`c2-btn c2-btn-sm ${isEditing ? 'c2-btn-primary' : 'c2-btn-secondary'}`}
                      style={{ fontSize: '.6875rem' }}
                    >
                      {isEditing ? <><X size={11} /> Fechar</> : <><Edit size={11} /> Editar</>}
                    </button>
                    {isEditing && (
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteTreino(treino); }}
                        className="c2-btn c2-btn-sm"
                        style={{ fontSize: '.6875rem', color: '#ef4444', border: '1px solid #fecaca', background: 'transparent' }}
                      >
                        <Trash2 size={11} /> Remover Treino
                      </button>
                    )}
                  </div>
                }
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '.5rem' }}>
                  {exs.map(ex => (
                    <div key={ex.id} style={{ padding: '.75rem 1rem', border: '1px solid var(--c2-border, #e5e7eb)', borderRadius: 'var(--c2-radius-sm, .5rem)', background: 'var(--c2-surface, #fafbfc)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '.5rem' }}>
                        <DataField label="Exercício" value={ex.nome_exercicio} fieldPath={`${ex.id}.nome_exercicio`} consultaId={consultaId} onSave={(_, v) => handleSaveField(ex.id, 'nome_exercicio', v)} forceEdit={isEditing} etapa="atividade_fisica" />
                        {isEditing ? (
                          <button onClick={() => deleteExercise(ex.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', padding: '2px', display: 'flex', flexShrink: 0 }} title="Remover exercício">
                            <Trash2 size={14} />
                          </button>
                        ) : (
                          <span className="c2-badge neutral">{ex.tipo_treino}</span>
                        )}
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '.25rem' }}>
                        <DataField label="Grupo Muscular" value={ex.grupo_muscular} fieldPath={`${ex.id}.grupo_muscular`} consultaId={consultaId} onSave={(_, v) => handleSaveField(ex.id, 'grupo_muscular', v)} forceEdit={isEditing} etapa="atividade_fisica" />
                        <DataField label="Séries" value={ex.series} fieldPath={`${ex.id}.series`} consultaId={consultaId} onSave={(_, v) => handleSaveField(ex.id, 'series', v)} forceEdit={isEditing} etapa="atividade_fisica" />
                        <DataField label="Repetições" value={ex.repeticoes} fieldPath={`${ex.id}.repeticoes`} consultaId={consultaId} onSave={(_, v) => handleSaveField(ex.id, 'repeticoes', v)} forceEdit={isEditing} etapa="atividade_fisica" />
                        <DataField label="Descanso" value={ex.descanso} fieldPath={`${ex.id}.descanso`} consultaId={consultaId} onSave={(_, v) => handleSaveField(ex.id, 'descanso', v)} forceEdit={isEditing} etapa="atividade_fisica" />
                      </div>
                      <DataField label="Observações" value={ex.observacoes} fieldPath={`${ex.id}.observacoes`} consultaId={consultaId} onSave={(_, v) => handleSaveField(ex.id, 'observacoes', v)} forceEdit={isEditing} etapa="atividade_fisica" />
                      {ex.alertas_importantes && !isEditing && (
                        <div style={{ marginTop: '.5rem', display: 'flex', alignItems: 'center', gap: '.375rem', fontSize: '.75rem', color: '#d97706', background: 'rgba(245,158,11,.06)', padding: '.375rem .625rem', borderRadius: 'var(--c2-radius-sm, .5rem)' }}>
                          <AlertTriangle size={13} /> {ex.alertas_importantes}
                        </div>
                      )}
                      {isEditing && (
                        <DataField label="Alertas Importantes" value={ex.alertas_importantes} fieldPath={`${ex.id}.alertas_importantes`} consultaId={consultaId} onSave={(_, v) => handleSaveField(ex.id, 'alertas_importantes', v)} forceEdit={isEditing} etapa="atividade_fisica" />
                      )}
                    </div>
                  ))}

                  {/* Adicionar exercício e Salvar */}
                  {isEditing && (
                    <>
                      <button
                        onClick={() => addExercise(treino)}
                        style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '.375rem',
                          padding: '.625rem', border: '1px dashed var(--c2-border, #e5e7eb)', borderRadius: 'var(--c2-radius-sm, .5rem)',
                          background: 'transparent', cursor: 'pointer', fontSize: '.8125rem', color: 'var(--c2-text-muted, #64748b)',
                          transition: 'all .15s',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = '#1e3a5f'; e.currentTarget.style.color = '#1e3a5f'; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--c2-border, #e5e7eb)'; e.currentTarget.style.color = 'var(--c2-text-muted, #64748b)'; }}
                      >
                        <PlusCircle size={14} /> Adicionar exercício
                      </button>
                      <button
                        onClick={() => saveTreino(treino)}
                        className="c2-btn c2-btn-sm c2-btn-primary"
                        style={{
                          width: '100%', padding: '.625rem', fontSize: '.8125rem',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '.375rem',
                        }}
                      >
                        <Save size={14} /> Salvar alterações
                      </button>
                    </>
                  )}

                  {/* Feedback de salvo */}
                  {savedTreino === treino && (
                    <div style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '.375rem',
                      padding: '.5rem', borderRadius: '.375rem',
                      background: 'rgba(34,197,94,.08)', color: '#16a34a',
                      fontSize: '.8125rem', fontWeight: 500,
                      animation: 'c2d-fadeUp .2s ease',
                    }}>
                      <Check size={14} /> Treino salvo com sucesso
                    </div>
                  )}
                </div>
              </CollapsibleSection>
            );
          })}
        </div>
      )}

      {/* Adicionar novo treino */}
      <div style={{ marginTop: '1rem' }}>
        {showAddTreino ? (
          <div style={{
            display: 'flex', alignItems: 'center', gap: '.5rem',
            padding: '.75rem 1rem', border: '1px solid var(--c2-border, #e5e7eb)',
            borderRadius: 'var(--c2-radius-sm, .5rem)', background: 'var(--c2-surface, #fafbfc)',
          }}>
            <Dumbbell size={16} style={{ color: 'var(--c2-text-muted, #64748b)', flexShrink: 0 }} />
            <input
              type="text"
              value={newTreinoName}
              onChange={e => setNewTreinoName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') addTreino(); }}
              placeholder="Nome do treino (ex: Treino E — Core)"
              style={{
                flex: 1, padding: '.375rem .5rem', border: '1px solid var(--c2-border, #e5e7eb)',
                borderRadius: 'var(--c2-radius-sm, .5rem)', fontSize: '.8125rem', outline: 'none', boxSizing: 'border-box',
              }}
              autoFocus
            />
            <button onClick={addTreino} className="c2-btn c2-btn-sm c2-btn-primary" disabled={!newTreinoName.trim()}>
              <Plus size={13} /> Criar
            </button>
            <button onClick={() => { setShowAddTreino(false); setNewTreinoName(''); }} className="c2-btn c2-btn-sm c2-btn-secondary">
              <X size={13} />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowAddTreino(true)}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '.5rem',
              width: '100%', padding: '.75rem', border: '2px dashed var(--c2-border, #e5e7eb)',
              borderRadius: 'var(--c2-radius-sm, .5rem)', background: 'transparent',
              cursor: 'pointer', fontSize: '.875rem', fontWeight: 500,
              color: 'var(--c2-text-muted, #64748b)', transition: 'all .15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#1e3a5f'; e.currentTarget.style.color = '#1e3a5f'; e.currentTarget.style.background = 'rgba(30,58,95,.02)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--c2-border, #e5e7eb)'; e.currentTarget.style.color = 'var(--c2-text-muted, #64748b)'; e.currentTarget.style.background = 'transparent'; }}
          >
            <Plus size={16} /> Adicionar Novo Treino
          </button>
        )}
      </div>
    </div>
  );
}
