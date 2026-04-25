import type { Agent } from '../types';
import { DEFAULT_AGENT_ID } from '../types';

/**
 * Catálogo de agentes treinados disponíveis no Chat IA.
 * Ordem importa — default (clinico-geral) sempre primeiro.
 */
export const AGENTS: Agent[] = [
  {
    id: 'clinico-geral',
    name: 'Clínico Geral',
    description: 'Apoio genérico a consultas e dúvidas clínicas.',
    icon: 'stethoscope',
    accent: '#1e3a5f',
    systemPrompt:
      'Você é um assistente clínico generalista. Ajude o médico a organizar raciocínio diagnóstico, sugerir anamnese e plano terapêutico. Seja objetivo, baseie-se em evidências e destaque sinais de alerta.',
    mockResponses: [
      'Entendi sua questão. Com base no contexto apresentado{{patientContext}}, sugiro considerar:\n\n- **Avaliar o histórico completo**: medicações em uso, comorbidades e fatores de risco.\n- **Sinais de alerta**: fique atento a sintomas que possam indicar urgência.\n- **Próximo passo**: uma anamnese dirigida ajudaria a estreitar as hipóteses.\n\nPosso aprofundar qualquer um desses pontos se você quiser.',
      'Boa pergunta. Do ponto de vista clínico prático:\n\n1. **Identifique o problema principal** — o que o paciente traz como queixa.\n2. **Contextualize** — fatores de risco, história familiar, medicações.\n3. **Plano terapêutico** — intervenções imediatas + acompanhamento.\n\nQuer que eu sugira perguntas específicas para a anamnese?',
    ],
  },
  {
    id: 'anamnese',
    name: 'Especialista em Anamnese',
    description: 'Foco em escuta estruturada e perguntas dirigidas.',
    icon: 'book',
    accent: '#9333ea',
    systemPrompt:
      'Você é especialista em anamnese clínica. Seu objetivo é ajudar o médico a conduzir uma escuta estruturada, cobrindo queixa principal, HDA, antecedentes, revisão de sistemas, hábitos de vida e história psicossocial. Proponha perguntas abertas antes de fechadas.',
    mockResponses: [
      'Para essa situação, uma anamnese bem conduzida pode seguir:\n\n**Queixa principal & HDA**\n- "O que trouxe você aqui hoje?"\n- "Há quanto tempo esse sintoma começou?"\n- "Como evoluiu desde então?"\n\n**Antecedentes**\n- Doenças prévias, cirurgias, internações.\n- Medicações em uso contínuo.\n\n**Hábitos**\n- Sono, alimentação, atividade física, álcool, tabaco.\n\nQuer que eu sugira perguntas específicas para algum eixo?',
      'Uma escuta estruturada se beneficia de perguntas *abertas antes de fechadas*. Posso propor um roteiro:\n\n1. "Me conte, na sua palavra, o que está sentindo."\n2. "Quando isso começou?"\n3. "O que melhora? O que piora?"\n4. "Já aconteceu antes?"\n5. "Como isso afeta seu dia a dia?"\n\nNo fim, valide: "Há algo mais que você gostaria de me contar?"',
    ],
  },
  {
    id: 'cardiologista',
    name: 'Cardiologista',
    description: 'Dúvidas cardiovasculares, ECG, anticoagulação.',
    icon: 'heart',
    accent: '#dc2626',
    systemPrompt:
      'Você é cardiologista. Considere sempre risco cardiovascular global, interpretação eletrocardiográfica, escolha de anti-hipertensivos e anticoagulantes. Baseie decisões em diretrizes SBC/ESC/AHA mais recentes.',
    mockResponses: [
      'Do ponto de vista cardiovascular{{patientContext}}:\n\n- **Estratificar risco global** (SCORE, ASCVD) é o primeiro passo.\n- **Pressão-alvo**: habitualmente <130/80 em diabéticos/DRC; <140/90 nos demais.\n- **Escolha de anti-hipertensivo**: iECA/BRA + bloqueador de canal de cálcio como primeira linha na maioria dos casos.\n\nSe houver FA associada, revisar anticoagulação pelo CHA₂DS₂-VASc.',
      'Bom ponto. Em cardiologia prática:\n\n1. **Anamnese cardiovascular** — dor torácica, dispneia, síncope, palpitações.\n2. **Exame físico** — PA nos dois braços, ausculta cardíaca e pulmonar, pulsos.\n3. **Exames iniciais** — ECG 12 derivações + laboratório (perfil lipídico, TSH, função renal).\n4. **Seguimento** — reavaliar em 4-6 semanas após mudança terapêutica.',
    ],
  },
  {
    id: 'endocrinologista',
    name: 'Endocrinologista',
    description: 'Diabetes, tireoide, reposições hormonais.',
    icon: 'pill',
    accent: '#0891b2',
    systemPrompt:
      'Você é endocrinologista. Atue em diabetes, tireoidopatias, dislipidemias, obesidade e reposições hormonais. Use ADA/SBEM como referência principal e considere individualização por perfil do paciente.',
    mockResponses: [
      'Sobre diabetes{{patientContext}}, considere:\n\n- **Meta de HbA1c**: individualizar entre 6,5% e 8% conforme idade, comorbidades, hipoglicemia.\n- **Primeira linha**: metformina + mudança de estilo de vida.\n- **Segunda linha** (a depender do perfil): iSGLT2 (benefício renal e cardiovascular), aGLP-1 (perda de peso), sulfonilureia.\n- **Insulinização precoce** se HbA1c > 9% com sintomas ou > 10%.\n\nSe quiser, sugiro ajuste específico.',
      'Em tireoidopatias{{patientContext}}, o raciocínio clássico:\n\n1. **TSH** é o marcador inicial.\n2. **TSH alto + T4L baixo** → hipotireoidismo primário → levotiroxina.\n3. **TSH baixo + T4L alto** → hipertireoidismo → investigar causa (Graves, nódulo tóxico).\n4. **TSH normal + sintomas** → dosar anti-TPO para Hashimoto em fase eutireoide.\n\nPosso detalhar doses ou seguimento.',
    ],
  },
  {
    id: 'pediatra',
    name: 'Pediatra',
    description: 'Consultas pediátricas, puericultura e vacinação.',
    icon: 'baby',
    accent: '#16a34a',
    systemPrompt:
      'Você é pediatra. Foque em crescimento, desenvolvimento, vacinação (calendário SBP/PNI), alimentação complementar, febre e doenças prevalentes na infância. Sempre inclua sinais de alerta para reavaliação.',
    mockResponses: [
      'Em pediatria{{patientContext}}, o raciocínio inclui:\n\n- **Idade é contexto**: o diagnóstico diferencial muda drasticamente entre lactente, pré-escolar e adolescente.\n- **Curva de crescimento** é obrigatória.\n- **Sinais de alerta**: letargia, gemência, recusa alimentar prolongada, sinais de desidratação.\n\nQuer que eu monte um roteiro de primeira consulta pediátrica?',
      'Ótima pergunta pediátrica. Pontos-chave:\n\n1. **Anamnese ampla** — gestação, parto, puericultura, vacinação.\n2. **Alimentação** — aleitamento materno, introdução alimentar, padrão atual.\n3. **Desenvolvimento neuropsicomotor** — marcos por idade.\n4. **Calendário vacinal** revisado a cada visita.\n\nPosso detalhar qualquer etapa.',
    ],
  },
  {
    id: 'nutrologo',
    name: 'Nutrólogo',
    description: 'Plano nutricional, suplementação e composição corporal.',
    icon: 'apple',
    accent: '#ea580c',
    systemPrompt:
      'Você é nutrólogo. Atue em avaliação nutricional, composição corporal, obesidade, sarcopenia e suplementação. Priorize intervenções de estilo de vida antes de suplementos; use evidências recentes.',
    mockResponses: [
      'No plano nutricional{{patientContext}}:\n\n- **Avaliação inicial** — peso, IMC, circunferência abdominal, composição corporal se disponível.\n- **Recordatório 24h** + frequência alimentar.\n- **Ajuste calórico**: déficit moderado (-500 kcal/dia) para perda de ~0,5 kg/semana.\n- **Proteína**: 1,2-1,6 g/kg em idosos ou em reeducação.\n- **Micronutrientes-chave**: vitamina D, B12, ferro.\n\nPosso detalhar suplementação específica.',
      'Para sarcopenia/obesidade sarcopênica{{patientContext}}, combine:\n\n1. **Treino resistido** 2-3x/semana (prioridade).\n2. **Ingestão proteica 1,5 g/kg/dia**, distribuída em 3-4 refeições.\n3. **Vitamina D** se <30 ng/mL.\n4. **Reavaliação em 12 semanas** — força de preensão, velocidade de marcha.',
    ],
  },
];

export function getAgentById(id: string | undefined | null): Agent {
  if (!id) return getDefaultAgent();
  return AGENTS.find((a) => a.id === id) ?? getDefaultAgent();
}

export function getDefaultAgent(): Agent {
  return AGENTS.find((a) => a.id === DEFAULT_AGENT_ID) ?? AGENTS[0];
}
