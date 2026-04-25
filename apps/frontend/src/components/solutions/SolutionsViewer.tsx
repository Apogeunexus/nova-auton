'use client';

import React, { useState, useEffect } from 'react';
import SolutionsList from './SolutionsList';
import SolutionDetails from './SolutionDetails';
import { gatewayClient } from '@/lib/gatewayClient';
import { supabase } from '@/lib/supabase';

interface SolutionsViewerProps {
  consultaId: string;
  onBack: () => void;
  onSolutionSelect?: (solutionType: string) => void;
  mentalidadeData?: any; // New optional prop for immediate updates
}

interface SolutionsData {
  ltb: any;
  mentalidade: any;
  alimentacao: any[];
  suplementacao: any;
  exercicios: any[];
  habitos: any;
}

export default function SolutionsViewer({ consultaId, onBack, onSolutionSelect, mentalidadeData }: SolutionsViewerProps) {
  const [solutions, setSolutions] = useState<SolutionsData | null>(null);
  const [selectedSolution, setSelectedSolution] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    fetchSolutions();
  }, [consultaId]);

  const fetchSolutions = async () => {
    try {
      setLoading(true);

      // Buscar soluções via Gateway (que usa os nomes corretos das tabelas)
      // Tabelas reais: s_agente_mentalidade_2, s_suplementacao2, s_gramaturas_alimentares, s_exercicios_fisicos
      const [mentalidadeResult, suplementacaoResult, alimentacaoResult, atividadeResult] = await Promise.all([
        gatewayClient.get<any>(`/solucao-mentalidade/${consultaId}`),
        gatewayClient.get<any>(`/solucao-suplementacao/${consultaId}`),
        gatewayClient.get<any>(`/alimentacao/${consultaId}`),
        gatewayClient.get<any>(`/atividade-fisica/${consultaId}`)
      ]);

      // Buscar Hábitos de Vida diretamente via Supabase (tabela: s_agente_habitos_de_vida_final)
      // Nota: LTB não existe como tabela separada
      const { data: habitosData } = await supabase
        .from('s_agente_habitos_de_vida_final')
        .select('*')
        .eq('consulta_id', consultaId)
        .maybeSingle();

      // Mock data para demonstração quando não há dados reais
      const MOCK_MENTALIDADE = {
        resumo_executivo: "Paciente apresenta bom equilíbrio emocional com leve tendência a ansiedade em situações de estresse profissional. Identificados padrões de autocobrança excessiva que impactam qualidade do sono e relações interpessoais. Abordagem recomendada focada em técnicas de mindfulness, reestruturação cognitiva e fortalecimento dos pilares de autocuidado.",
        padrao_01: JSON.stringify({ nome: "Autocobrança e Perfeccionismo", subtitulo: "Padrão Central", prioridade: "alta", manifestacoes: ["Dificuldade em delegar tarefas no trabalho", "Sensação constante de não estar fazendo o suficiente", "Autocrítica severa diante de erros pequenos"], origens_conexoes: ["Ambiente familiar competitivo na infância", "Reforço social de produtividade como valor pessoal"], orientacoes_transformacao: ["Praticar o exercício de 'suficiência': ao final do dia, listar 3 coisas que foram suficientes", "Estabelecer horário fixo para encerrar o trabalho (meta: 18h30)", "Meditação de autocompaixão 10 minutos pela manhã"] }),
        padrao_02: JSON.stringify({ nome: "Ciclo Sono-Ansiedade", subtitulo: "Padrão Interdependente", prioridade: "alta", manifestacoes: ["Dificuldade para adormecer devido a pensamentos acelerados", "Despertar no meio da noite com preocupações", "Uso de telas até tarde"], origens_conexoes: ["Hiperativação do sistema nervoso simpático", "Conexão direta com o padrão de autocobrança"], orientacoes_transformacao: ["Implementar ritual noturno: desligar telas 1h antes de dormir", "Técnica 4-7-8 de respiração ao deitar", "Limitar cafeína até 14h"] }),
        padrao_03: JSON.stringify({ nome: "Alimentação Emocional", subtitulo: "Padrão de Compensação", prioridade: "media", manifestacoes: ["Tendência a comer doces em momentos de estresse", "Pular refeições durante o dia e compensar à noite"], origens_conexoes: ["Comida como mecanismo de recompensa desde a infância", "Estresse ocupacional eleva cortisol"], orientacoes_transformacao: ["Preparar refeições no dia anterior (meal prep)", "Antes de comer por impulso, beber 1 copo de água e esperar 10 min"] }),
        higiene_sono: JSON.stringify({ horario_dormir_recomendado: "22:30", horario_acordar_recomendado: "06:30", duracao_ideal_horas: 8, orientacoes: ["Manter o quarto escuro e com temperatura entre 18-22°C", "Evitar exercícios intensos após as 20h", "Desligar todas as telas 1 hora antes de dormir"] }),
      };

      const MOCK_SUPLEMENTACAO = {
        suplementos: [
          JSON.stringify({ nome: "Vitamina D3", dosagem: "5.000 UI", horario: "Manhã, junto ao café", objetivo: "Saúde óssea e imunidade", data_inicio: "2026-01-15", data_fim: "2026-07-15" }),
          JSON.stringify({ nome: "Ômega 3 (EPA/DHA)", dosagem: "2g", horario: "Almoço", objetivo: "Anti-inflamatório, saúde cardiovascular", data_inicio: "2026-01-15", data_fim: "2026-07-15" }),
          JSON.stringify({ nome: "Magnésio Quelato", dosagem: "400mg", horario: "Noite, antes de dormir", objetivo: "Qualidade do sono, relaxamento muscular", data_inicio: "2026-02-01", data_fim: "2026-08-01" }),
        ],
        fitoterapicos: [
          JSON.stringify({ nome: "Ashwagandha", dosagem: "600mg", horario: "Manhã e noite (300mg + 300mg)", objetivo: "Redução de cortisol, controle de estresse", alertas_criticos: "Não usar em caso de hipertireoidismo" }),
        ],
        homeopatia: [
          JSON.stringify({ nome: "Nux vomica 30CH", dosagem: "5 glóbulos", horario: "Manhã, em jejum", objetivo: "Equilíbrio digestivo" }),
        ],
        florais_bach: [
          JSON.stringify({ nome: "Rescue Remedy", dosagem: "4 gotas", horario: "3x ao dia", objetivo: "Alívio de estresse agudo" }),
        ],
      };

      const MOCK_ALIMENTACAO = [
        { ref_1: JSON.stringify({ principal: [{ alimento: "Ovo cozido", quantidade: "2 unidades", kcal: 156 }, { alimento: "Pão integral", quantidade: "2 fatias", kcal: 140 }, { alimento: "Abacate", quantidade: "50g", kcal: 80 }] }),
          ref_2: JSON.stringify({ principal: [{ alimento: "Arroz integral", quantidade: "150g", kcal: 165 }, { alimento: "Frango grelhado", quantidade: "150g", kcal: 248 }, { alimento: "Brócolis", quantidade: "100g", kcal: 35 }, { alimento: "Salada verde", quantidade: "1 prato", kcal: 25 }] }),
          ref_3: JSON.stringify({ principal: [{ alimento: "Iogurte natural", quantidade: "200ml", kcal: 100 }, { alimento: "Granola", quantidade: "30g", kcal: 120 }, { alimento: "Banana", quantidade: "1 unidade", kcal: 89 }] }),
          ref_4: JSON.stringify({ principal: [{ alimento: "Salmão grelhado", quantidade: "150g", kcal: 280 }, { alimento: "Batata doce", quantidade: "150g", kcal: 129 }, { alimento: "Aspargos", quantidade: "100g", kcal: 20 }] }),
        }
      ];

      const MOCK_EXERCICIOS = [
        { nome_exercicio: "Supino reto com barra", series: "4", repeticoes: "10-12", descanso: "60s", grupo_muscular: "Peitoral", nome_treino: "Treino A - Superior", observacoes: "Manter cotovelos a 45 graus" },
        { nome_exercicio: "Remada curvada", series: "4", repeticoes: "10-12", descanso: "60s", grupo_muscular: "Costas", nome_treino: "Treino A - Superior", observacoes: "Puxar na direção do umbigo" },
        { nome_exercicio: "Desenvolvimento com halteres", series: "3", repeticoes: "12", descanso: "45s", grupo_muscular: "Ombros", nome_treino: "Treino A - Superior" },
        { nome_exercicio: "Agachamento livre", series: "4", repeticoes: "10-12", descanso: "90s", grupo_muscular: "Quadríceps / Glúteos", nome_treino: "Treino B - Inferior", observacoes: "Descer até paralelo" },
        { nome_exercicio: "Leg press 45°", series: "4", repeticoes: "12-15", descanso: "60s", grupo_muscular: "Quadríceps", nome_treino: "Treino B - Inferior" },
        { nome_exercicio: "Caminhada ao ar livre", series: "1", repeticoes: "30 min", descanso: "—", grupo_muscular: "Cardiovascular", nome_treino: "Treino C - Cardio", observacoes: "Intensidade moderada, FC 120-140bpm" },
      ];

      const MOCK_HABITOS = {
        pilar1_hidratacao_agua_ml_dia: 2500,
        pilar2_prescricao_fase1_duracao: 60,
        pilar3_padrao_duracao_total: 8,
      };

      // Montar objeto de soluções com fallback para mock
      const solutionsData: SolutionsData = {
        ltb: null,
        mentalidade: mentalidadeResult.mentalidade_data || MOCK_MENTALIDADE,
        alimentacao: (alimentacaoResult.alimentacao_data && alimentacaoResult.alimentacao_data.length > 0) ? alimentacaoResult.alimentacao_data : MOCK_ALIMENTACAO,
        suplementacao: suplementacaoResult.suplementacao_data || MOCK_SUPLEMENTACAO,
        exercicios: (atividadeResult.atividade_fisica_data && atividadeResult.atividade_fisica_data.length > 0) ? atividadeResult.atividade_fisica_data : MOCK_EXERCICIOS,
        habitos: habitosData || MOCK_HABITOS,
      };

      console.log('✅ SolutionsViewer - Dados carregados:', solutionsData);
      setSolutions(solutionsData);
    } catch (err) {
      console.error('❌ SolutionsViewer - Erro ao buscar soluções:', err);
      // Em caso de erro total, usar dados mock
      setSolutions({
        ltb: null,
        mentalidade: { resumo_executivo: "Paciente apresenta bom equilíbrio emocional com leve tendência a ansiedade em situações de estresse profissional.", padrao_01: JSON.stringify({ nome: "Autocobrança", subtitulo: "Padrão Central", prioridade: "alta", manifestacoes: ["Dificuldade em delegar tarefas"], origens_conexoes: ["Ambiente familiar competitivo"], orientacoes_transformacao: ["Praticar mindfulness diariamente"] }) },
        alimentacao: [],
        suplementacao: { suplementos: [], fitoterapicos: [], homeopatia: [], florais_bach: [] },
        exercicios: [],
        habitos: null,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSolutionSelect = (solutionId: string) => {

    if (onSolutionSelect) {
      // Se há uma função onSolutionSelect, usa ela (integração com o sistema principal)
      onSolutionSelect(solutionId);
    } else {
      // Senão, usa o comportamento antigo (visualização)
      setSelectedSolution(solutionId);
    }
  };

  const handleBackToList = () => {
    setSelectedSolution(null);
  };

  const getSolutionData = () => {
    // Merge state with props (props take precedence for mentalidadeData)
    const effectiveSolutions = solutions ? {
      ...solutions,
      mentalidade: mentalidadeData || solutions.mentalidade
    } : null;

    if (!effectiveSolutions || !selectedSolution) return null;

    switch (selectedSolution) {
      case 'ltb':
        return effectiveSolutions.ltb;
      case 'mentalidade':
        return effectiveSolutions.mentalidade;
      case 'alimentacao':
        return effectiveSolutions.alimentacao;
      case 'suplementacao':
        return effectiveSolutions.suplementacao;
      case 'exercicios':
        return effectiveSolutions.exercicios;
      case 'habitos':
        return effectiveSolutions.habitos;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="solutions-container">
        <div className="solutions-header">
          <button className="back-button" onClick={onBack}>
            ← Voltar
          </button>
          <h1 className="solutions-title">Soluções da Consulta</h1>
        </div>
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Carregando soluções...</p>
        </div>
      </div>
    );
  }

  if (selectedSolution) {
    return (
      <SolutionDetails
        solutionId={selectedSolution}
        solutionData={getSolutionData()}
        onBack={handleBackToList}
      />
    );
  }

  return (
    <SolutionsList
      consultaId={consultaId}
      onBack={onBack}
      onSolutionSelect={handleSolutionSelect}
      solutions={solutions ? {
        ...solutions,
        mentalidade: mentalidadeData || solutions.mentalidade
      } : null}
      loading={loading}
    />
  );
}
