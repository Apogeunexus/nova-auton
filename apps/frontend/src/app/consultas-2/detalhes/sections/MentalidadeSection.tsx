'use client';

import { useState, useEffect } from 'react';
import { gatewayClient } from '@/lib/gatewayClient';
import { BookOpen, Moon, Brain, Edit, X } from 'lucide-react';
import CollapsibleSection from '../../components/CollapsibleSection';
import DataField from '../../components/DataField';
import { useFieldEditor } from '../../hooks/useFieldEditor';
import { cleanText } from '../../utils/formatters';
import type { SolutionType } from '../../types';

interface Props {
  consultaId: string;
  onNavigate: (solution: SolutionType) => void;
  onBackToSelector: () => void;
  controlledEditing?: boolean;
  onToggleEdit?: () => void;
}

const MOCK_MENTALIDADE = {
  resumo_executivo: `O paciente apresenta um perfil psicoemocional marcado por padrões de autocobrança excessiva, dificuldade em estabelecer limites interpessoais e tendência à ruminação mental, especialmente em períodos de maior demanda profissional. Observa-se um ciclo de estresse crônico que impacta diretamente a qualidade do sono, a regulação do apetite e a disposição geral. Os padrões identificados sugerem uma estrutura de funcionamento mental que prioriza o controle e a previsibilidade, gerando desgaste quando confrontado com situações de incerteza. A abordagem terapêutica recomendada foca em reestruturação cognitiva, práticas de mindfulness e fortalecimento da inteligência emocional, com ênfase na construção de resiliência adaptativa.`,

  higiene_sono: {
    duracao_media: '5h30min',
    horario_dormir: '00:30 - 01:15',
    horario_acordar: '06:00 - 06:30',
    qualidade_subjetiva: 'Regular a Ruim',
    latencia_sono: '35-50 minutos',
    despertares_noturnos: '2-3 vezes por noite',
    uso_telas_antes_dormir: 'Sim, 45min a 1h',
    cafeina_apos_14h: 'Sim, 1-2 xícaras',
    meta_duracao: '7h-8h',
    meta_horario_dormir: '22:30 - 23:00',
    ambiente_sono: 'Quarto com luz residual e temperatura elevada',
    recomendacao_ambiente: 'Blackout, temperatura 18-21°C, ruído branco opcional',
  },

  padrao_01: {
    padrao: 'Autocobrança Perfeccionista',
    categorias: ['Cognitivo', 'Comportamental'],
    prioridade: 'Alta',
    areas_impacto: ['Trabalho', 'Autoestima', 'Relacionamentos', 'Sono'],
    origem_estimada: {
      periodo: 'Infância (6-12 anos)',
      contexto_provavel: 'Ambiente familiar com altas expectativas acadêmicas e profissionais. Reforço positivo condicionado exclusivamente a resultados e desempenho, gerando uma associação entre valor pessoal e produtividade.',
    },
    manifestacoes_atuais: [
      'Dificuldade em delegar tarefas',
      'Procrastinação por medo de erro',
      'Autocrítica desproporcional',
      'Insônia por pensamentos recorrentes',
      'Tensão muscular cervical crônica',
    ],
    orientacoes_transformacao: [
      { passo: 1, nome: 'Reconhecimento do Padrão', o_que_fazer: 'Identificar os momentos em que a autocobrança ultrapassa o limite saudável.', como_fazer: 'Registrar em um diário de pensamentos automáticos, anotando situação, pensamento e emoção associada, ao menos 1x por dia.', porque_funciona: 'A consciência do padrão é o primeiro passo para interromper o ciclo automático. Sem reconhecimento, não há escolha.' },
      { passo: 2, nome: 'Reestruturação Cognitiva', o_que_fazer: 'Questionar a validade e utilidade dos pensamentos perfeccionistas.', como_fazer: 'Usar a técnica das 3 colunas: pensamento automático → evidência a favor e contra → pensamento alternativo equilibrado.', porque_funciona: 'Reduz a intensidade emocional associada ao pensamento distorcido, permitindo respostas mais adaptativas.' },
      { passo: 3, nome: 'Exposição Gradual à Imperfeição', o_que_fazer: 'Deliberadamente realizar tarefas de baixo risco de forma "suficientemente boa" em vez de perfeita.', como_fazer: 'Escolher 1 tarefa diária de baixa importância e completá-la sem revisar ou refazer. Registrar o resultado real vs. o catastrofizado.', porque_funciona: 'Dessensibiliza a resposta de ansiedade ao erro, provando experiencialmente que resultados imperfeitos raramente geram as consequências temidas.' },
    ],
  },

  padrao_02: {
    padrao: 'Dificuldade em Estabelecer Limites',
    categorias: ['Interpessoal', 'Emocional'],
    prioridade: 'Alta',
    areas_impacto: ['Relacionamentos', 'Energia Vital', 'Trabalho', 'Saúde Mental'],
    origem_estimada: {
      periodo: 'Adolescência (13-17 anos)',
      contexto_provavel: 'Papel de mediador em conflitos familiares, desenvolvendo um senso de responsabilidade excessiva pelo bem-estar alheio. Aprendizado de que dizer "não" equivale a rejeição ou abandono.',
    },
    manifestacoes_atuais: [
      'Sobrecarga de compromissos profissionais e sociais',
      'Dificuldade em recusar pedidos',
      'Ressentimento acumulado não verbalizado',
      'Fadiga crônica emocional',
      'Episódios de irritabilidade desproporcional',
    ],
    orientacoes_transformacao: [
      { passo: 1, nome: 'Mapeamento de Limites', o_que_fazer: 'Identificar as áreas da vida onde os limites estão mais comprometidos.', como_fazer: 'Listar as situações da última semana em que disse "sim" quando gostaria de ter dito "não". Classificar por grau de desconforto (1-10).', porque_funciona: 'Cria um mapa claro das vulnerabilidades, permitindo intervenção direcionada nas áreas de maior impacto.' },
      { passo: 2, nome: 'Comunicação Assertiva', o_que_fazer: 'Praticar formas respeitosas e firmes de comunicar necessidades e limites.', como_fazer: 'Usar a fórmula: "Eu entendo que [validação], e preciso [necessidade] porque [motivo]." Praticar primeiro em situações de baixo risco.', porque_funciona: 'A assertividade reduz o conflito interno entre o desejo de agradar e a necessidade de autocuidado, diminuindo o ressentimento acumulado.' },
      { passo: 3, nome: 'Tolerância à Culpa Transitória', o_que_fazer: 'Aceitar que estabelecer limites pode gerar culpa temporária, e que isso é esperado e transitório.', como_fazer: 'Após dizer "não", registrar a intensidade da culpa (0-10) a cada hora. Observar como ela diminui naturalmente com o tempo.', porque_funciona: 'Demonstra experiencialmente que a culpa é uma emoção passageira, não uma evidência de que se fez algo errado.' },
    ],
  },

  padrao_03: {
    padrao: 'Ruminação e Ansiedade Antecipatória',
    categorias: ['Cognitivo', 'Emocional'],
    prioridade: 'Moderada',
    areas_impacto: ['Sono', 'Concentração', 'Bem-estar Geral'],
    origem_estimada: {
      periodo: 'Início da vida adulta (20-25 anos)',
      contexto_provavel: 'Primeiras experiências profissionais com alta pressão por resultados e medo de fracasso em transições importantes de vida.',
    },
    manifestacoes_atuais: [
      'Pensamentos repetitivos sobre cenários futuros negativos',
      'Dificuldade em "desligar" a mente no fim do dia',
      'Tensão muscular generalizada',
      'Queda na produtividade por excesso de planejamento',
    ],
    orientacoes_transformacao: [
      { passo: 1, nome: 'Janela de Preocupação', o_que_fazer: 'Delimitar um período fixo do dia para processar preocupações.', como_fazer: 'Reservar 15-20 minutos por dia (nunca antes de dormir). Anotar cada preocupação, classificar como "controlável" ou "incontrolável", e planejar ação apenas para as controláveis.', porque_funciona: 'Reduz a intrusão de pensamentos ao longo do dia, pois o cérebro "sabe" que há um momento reservado para processá-los.' },
      { passo: 2, nome: 'Ancoragem no Presente', o_que_fazer: 'Praticar técnicas de mindfulness para interromper ciclos de ruminação.', como_fazer: 'Técnica 5-4-3-2-1: nomear 5 coisas que vê, 4 que toca, 3 que ouve, 2 que cheira, 1 que saboreia. Usar quando perceber ruminação.', porque_funciona: 'Ativa o córtex pré-frontal e reduz a atividade da amígdala, interrompendo o circuito neural da ansiedade antecipatória.' },
    ],
  },
};

export default function MentalidadeSection({ consultaId, onNavigate, onBackToSelector, controlledEditing, onToggleEdit }: Props) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [internalEditing, setInternalEditing] = useState(false);
  const isControlled = typeof onToggleEdit === 'function';
  const isEditing = isControlled ? !!controlledEditing : internalEditing;
  const setIsEditing = (v: boolean) => { if (!isControlled) setInternalEditing(v); };
  const { saveMentalidadeField } = useFieldEditor();

  const handleSave = async (fieldPath: string, newValue: string) => {
    setData((prev: any) => {
      const updated = { ...prev };
      const parts = fieldPath.split('.');
      let obj: any = updated;
      for (let i = 0; i < parts.length - 1; i++) {
        obj[parts[i]] = { ...obj[parts[i]] };
        obj = obj[parts[i]];
      }
      obj[parts[parts.length - 1]] = newValue;
      return updated;
    });
    try { await saveMentalidadeField(fieldPath, newValue, consultaId); } catch {}
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await gatewayClient.get(`/solucao-mentalidade/${consultaId}`);
        if (res.success && res.mentalidade_data) {
          setData(res.mentalidade_data);
        } else {
          setData(MOCK_MENTALIDADE);
        }
      } catch {
        setData(MOCK_MENTALIDADE);
      }
      setLoading(false);
    })();
  }, [consultaId]);

  if (loading) return <div className="c2-loading" style={{ padding: '3rem' }}><div className="c2-spinner" /></div>;

  if (!data) return (
    <div>
      <div className="c2-empty"><h4>Nenhum dado de mentalidade disponível</h4></div>
    </div>
  );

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

      <div style={{ display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
        {/* Resumo Executivo */}
        <CollapsibleSection title="Resumo Executivo" icon={<BookOpen size={15} />} defaultOpen>
          <DataField label="Resumo" value={data.resumo_executivo} fieldPath="resumo_executivo" consultaId={consultaId} onSave={(fp, v) => handleSave(fp, v)} forceEdit={isEditing} etapa="mentalidade" />
        </CollapsibleSection>

        {/* Higiene do Sono */}
        {data.higiene_sono && (
          <CollapsibleSection title="Higiene do Sono" icon={<Moon size={15} />} defaultOpen>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '.25rem' }}>
              {Object.entries(data.higiene_sono).filter(([_, v]) => v !== null && v !== undefined && v !== '').map(([key, value]) => (
                <DataField
                  key={key}
                  label={key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  value={Array.isArray(value) ? (value as string[]).join(', ') : String(value)}
                  fieldPath={`higiene_sono.${key}`}
                  consultaId={consultaId}
                  onSave={(fp, v) => handleSave(fp, v)}
                  forceEdit={isEditing}
                  etapa="mentalidade"
                />
              ))}
            </div>
          </CollapsibleSection>
        )}

        {/* Padrões */}
        {Array.from({ length: 10 }, (_, i) => i + 1).map(num => {
          const key = `padrao_${String(num).padStart(2, '0')}`;
          const padrao = data[key];
          if (!padrao) return null;

          return (
            <CollapsibleSection
              key={key}
              title={`Padrão ${num}: ${padrao.padrao || padrao.titulo || `Padrão ${num}`}`}
              icon={<Brain size={15} />}
              defaultOpen={num <= 2}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {/* Info básica */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '.25rem' }}>
                  <DataField label="Categorias" value={Array.isArray(padrao.categorias) ? padrao.categorias.join(', ') : padrao.categorias} fieldPath={`${key}.categorias`} consultaId={consultaId} onSave={(fp, v) => handleSave(fp, v)} forceEdit={isEditing} etapa="mentalidade" />
                  <DataField label="Prioridade" value={padrao.prioridade} fieldPath={`${key}.prioridade`} consultaId={consultaId} onSave={(fp, v) => handleSave(fp, v)} forceEdit={isEditing} etapa="mentalidade" />
                  <DataField label="Áreas de Impacto" value={Array.isArray(padrao.areas_impacto) ? padrao.areas_impacto.join(', ') : padrao.areas_impacto} fieldPath={`${key}.areas_impacto`} consultaId={consultaId} onSave={(fp, v) => handleSave(fp, v)} forceEdit={isEditing} etapa="mentalidade" />
                </div>

                {/* Origem */}
                {padrao.origem_estimada && (
                  <div style={{ padding: '.75rem', background: 'var(--c2-surface, #fff)', borderRadius: 'var(--c2-radius-sm)', border: '1px solid var(--c2-border)' }}>
                    <div style={{ fontSize: '.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.5px', color: 'var(--c2-text-muted)', marginBottom: '.5rem' }}>Origem Estimada</div>
                    <DataField label="Período" value={padrao.origem_estimada.periodo} fieldPath={`${key}.origem_estimada.periodo`} consultaId={consultaId} onSave={(fp, v) => handleSave(fp, v)} forceEdit={isEditing} etapa="mentalidade" />
                    <DataField label="Contexto Provável" value={padrao.origem_estimada.contexto_provavel} fieldPath={`${key}.origem_estimada.contexto_provavel`} consultaId={consultaId} onSave={(fp, v) => handleSave(fp, v)} forceEdit={isEditing} etapa="mentalidade" />
                  </div>
                )}

                {/* Manifestações */}
                {padrao.manifestacoes_atuais && (
                  <DataField label="Manifestações Atuais" value={Array.isArray(padrao.manifestacoes_atuais) ? padrao.manifestacoes_atuais.join(', ') : padrao.manifestacoes_atuais} fieldPath={`${key}.manifestacoes_atuais`} consultaId={consultaId} onSave={(fp, v) => handleSave(fp, v)} forceEdit={isEditing} etapa="mentalidade" />
                )}

                {/* Orientações */}
                {padrao.orientacoes_transformacao && Array.isArray(padrao.orientacoes_transformacao) && padrao.orientacoes_transformacao.length > 0 && (
                  <div>
                    <div style={{ fontSize: '.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.5px', color: 'var(--c2-text-muted)', marginBottom: '.75rem' }}>Orientações de Transformação</div>
                    {padrao.orientacoes_transformacao.map((o: any, i: number) => (
                      <div key={i} style={{ padding: '.75rem 1rem', marginBottom: '.5rem', background: 'var(--c2-surface, #fff)', border: '1px solid var(--c2-border)', borderLeftWidth: '3px', borderLeftColor: 'var(--c2-primary)', borderRadius: '0 var(--c2-radius-sm) var(--c2-radius-sm) 0' }}>
                        <DataField label={`Passo ${o.passo} — Nome`} value={o.nome} fieldPath={`${key}.orientacoes_transformacao.${i}.nome`} consultaId={consultaId} onSave={(fp, v) => handleSave(fp, v)} forceEdit={isEditing} etapa="mentalidade" />
                        <DataField label="O que fazer" value={o.o_que_fazer} fieldPath={`${key}.orientacoes_transformacao.${i}.o_que_fazer`} consultaId={consultaId} onSave={(fp, v) => handleSave(fp, v)} forceEdit={isEditing} etapa="mentalidade" />
                        <DataField label="Como fazer" value={o.como_fazer} fieldPath={`${key}.orientacoes_transformacao.${i}.como_fazer`} consultaId={consultaId} onSave={(fp, v) => handleSave(fp, v)} forceEdit={isEditing} etapa="mentalidade" />
                        <DataField label="Por que funciona" value={o.porque_funciona} fieldPath={`${key}.orientacoes_transformacao.${i}.porque_funciona`} consultaId={consultaId} onSave={(fp, v) => handleSave(fp, v)} forceEdit={isEditing} etapa="mentalidade" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CollapsibleSection>
          );
        })}
      </div>
    </div>
  );
}
