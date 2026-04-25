import type { Chat, ChatStoreState, Folder, Message } from '../types';

/**
 * Dados iniciais carregados quando o usuário abre a tela de Chat IA
 * pela primeira vez (localStorage vazio). Usa IDs fixos para estabilidade
 * em desenvolvimento/testes; timestamps relativos ao "agora" do first-boot.
 */

const now = Date.now();
const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

function msg(id: string, role: Message['role'], content: string, ago: number): Message {
  return {
    id,
    role,
    content,
    createdAt: now - ago,
    status: 'done',
  };
}

const FOLDERS: Folder[] = [
  { id: 'seed-f-cardio', name: 'Cardiologia', expanded: true, createdAt: now - 7 * DAY },
  { id: 'seed-f-endocrino', name: 'Endocrinologia', expanded: false, createdAt: now - 6 * DAY },
  { id: 'seed-f-pesquisa', name: 'Pesquisa Clínica', expanded: false, createdAt: now - 4 * DAY },
];

const CHATS: Chat[] = [
  // ─── Pastas: Cardiologia ──────────────────────────
  {
    id: 'seed-c-hipertensao',
    title: 'Hipertensão resistente — tripla terapia',
    folderId: 'seed-f-cardio',
    patientId: 'pac-003',
    patientName: 'Carlos Alberto Menezes',
    agentId: 'cardiologista',
    createdAt: now - 6 * DAY,
    updatedAt: now - 2 * HOUR,
    messages: [
      msg(
        'seed-c-hipertensao-m1',
        'user',
        'Paciente 58 anos, já em tripla terapia (losartana + anlodipino + HCTZ) sem controle. PA média 158/96. Próximos passos?',
        6 * DAY,
      ),
      msg(
        'seed-c-hipertensao-m2',
        'assistant',
        'Boa pergunta — esse quadro já configura **hipertensão resistente** pela definição atual. Alguns caminhos possíveis:\n\n- **Adicionar espironolactona 25mg**: é o 4º agente mais bem estudado nesse cenário (ensaio PATHWAY-2).\n- **Investigar causas secundárias**: renografia, metanefrinas plasmáticas, aldosterona/renina ratio.\n- **Confirmar adesão** (MAPA de 24h ajuda) e descartar efeito do jaleco branco.\n\nSe quiser, posso detalhar o protocolo de investigação secundária.',
        6 * DAY,
      ),
      msg(
        'seed-c-hipertensao-m3',
        'user',
        'Vou seguir com a espironolactona. Obrigado.',
        2 * HOUR,
      ),
    ],
  },
  {
    id: 'seed-c-fa',
    title: 'Fibrilação atrial — anticoagulação',
    folderId: 'seed-f-cardio',
    patientId: 'pac-006',
    patientName: 'Larissa Ferreira Dias',
    consultationId: 'seed-consulta-fa',
    consultationLabel: '10/04/2026 · Presencial',
    agentId: 'cardiologista',
    createdAt: now - 3 * DAY,
    updatedAt: now - 3 * DAY,
    messages: [
      msg(
        'seed-c-fa-m1',
        'user',
        'Mulher 72 anos, FA paroxística recém-diagnosticada, HAS e DM. CHA₂DS₂-VASc de 4. Qual anticoagulante preferir?',
        3 * DAY,
      ),
      msg(
        'seed-c-fa-m2',
        'assistant',
        'Com score 4, anticoagulação é formal. Prefira um **DOAC** em vez de varfarina (menos sangramento intracraniano, menos interações). Escolhas principais:\n\n- **Apixabana 5mg 2x/dia** — melhor perfil de sangramento em idosos.\n- **Rivaroxabana 20mg 1x/dia** — ótima adesão (dose única).\n- **Dabigatrana** — evitar se ClCr < 30 ou risco digestivo.\n\nConfira função renal antes de iniciar (HAS-BLED também vale avaliar, mas não contraindica).',
        3 * DAY,
      ),
    ],
  },

  // ─── Pastas: Endocrinologia ───────────────────────
  {
    id: 'seed-c-dm2',
    title: 'Diabetes tipo 2 — quando insulinizar',
    folderId: 'seed-f-endocrino',
    patientId: 'pac-002',
    patientName: 'Maria Eduarda Santos',
    agentId: 'endocrinologista',
    createdAt: now - 5 * DAY,
    updatedAt: now - 1 * DAY,
    messages: [
      msg(
        'seed-c-dm2-m1',
        'user',
        'Paciente DM2, HbA1c 9,8%, em metformina máxima + dapagliflozina há 6 meses. Quando considerar insulina basal?',
        5 * DAY,
      ),
      msg(
        'seed-c-dm2-m2',
        'assistant',
        'HbA1c > 9% com sintomas ou > 10% sem sintomas já indica **insulinização precoce**, segundo a ADA 2024. Antes disso, considere:\n\n1. **Agonista de GLP-1** (semaglutida, liraglutida) — perda de peso + redução cardiovascular.\n2. Se não disponível ou intolerância: **insulina basal** (glargina ou degludeca), dose inicial 10 U ou 0,1–0,2 U/kg à noite, ajuste pela glicemia de jejum.\n\nMantenha metformina e iSGLT2 mesmo após iniciar insulina.',
        5 * DAY,
      ),
      msg(
        'seed-c-dm2-m3',
        'user',
        'Perfeito. Vou iniciar semaglutida antes da insulina.',
        1 * DAY,
      ),
    ],
  },
  {
    id: 'seed-c-hashimoto',
    title: 'Tireoidite de Hashimoto — dose de levotiroxina',
    folderId: 'seed-f-endocrino',
    patientId: 'pac-008',
    patientName: 'Gabriela Moura Pinto',
    agentId: 'endocrinologista',
    createdAt: now - 12 * HOUR,
    updatedAt: now - 12 * HOUR,
    messages: [],
  },

  // ─── Pastas: Pesquisa Clínica ─────────────────────
  {
    id: 'seed-c-glp1',
    title: 'Revisão: GLP-1 em obesidade',
    folderId: 'seed-f-pesquisa',
    patientId: 'pac-010',
    patientName: 'Camila Rodrigues Souza',
    agentId: 'clinico-geral',
    createdAt: now - 4 * DAY,
    updatedAt: now - 3 * DAY,
    messages: [
      msg(
        'seed-c-glp1-m1',
        'user',
        'Me ajude a estruturar uma mini revisão sobre eficácia de semaglutida 2,4mg em obesidade.',
        4 * DAY,
      ),
      msg(
        'seed-c-glp1-m2',
        'assistant',
        'Estrutura sugerida:\n\n1. **Contexto epidemiológico** — prevalência de obesidade e fracasso de abordagens comportamentais isoladas.\n2. **Mecanismo de ação** — agonismo de GLP-1, efeitos centrais (saciedade) e periféricos.\n3. **Evidências pivô** — STEP-1 (perda ~15% do peso em 68 semanas), STEP-2 (DM2), STEP-4 (manutenção).\n4. **Segurança** — eventos GI, pancreatite (raro), contraindicação em história de MEN-2/CMT.\n5. **Gap de evidência** — durabilidade pós-suspensão, custo-efetividade no SUS.\n\nPosso expandir qualquer seção ou sugerir referências específicas.',
        4 * DAY,
      ),
    ],
  },

  // ─── Raiz (sem pasta) ─────────────────────────────
  {
    id: 'seed-c-primeira-consulta',
    title: 'Protocolo de primeira consulta',
    folderId: null,
    patientId: 'pac-004',
    patientName: 'Ana Beatriz Costa',
    agentId: 'anamnese',
    createdAt: now - 10 * DAY,
    updatedAt: now - 30 * MIN,
    messages: [
      msg(
        'seed-c-primeira-consulta-m1',
        'user',
        'Liste pontos essenciais para uma primeira consulta bem conduzida.',
        10 * DAY,
      ),
      msg(
        'seed-c-primeira-consulta-m2',
        'assistant',
        'Uma primeira consulta robusta cobre:\n\n- **Acolhimento e contrato terapêutico** (5 min) — explicar tempo, expectativas, escuta.\n- **Queixa principal + HDA** — sempre com pergunta aberta primeiro.\n- **Antecedentes**: pessoais, familiares, gineco-obstétricos quando aplicável.\n- **Hábitos de vida**: sono, alimentação, atividade física, álcool, tabaco, drogas.\n- **Revisão de sistemas** — breve, dirigida.\n- **Exame físico completo** na primeira vez.\n- **Hipóteses diagnósticas** + plano inicial + exames priorizados.\n- **Fechamento** — resumo, orientações escritas, retorno.\n\nSe quiser, monto um template em PDF para download.',
        10 * DAY,
      ),
    ],
  },
  {
    id: 'seed-c-vit-d',
    title: 'Dúvidas sobre reposição de vitamina D',
    folderId: null,
    patientId: 'pac-001',
    patientName: 'João Pedro Alves',
    agentId: 'clinico-geral',
    createdAt: now - 2 * DAY,
    updatedAt: now - 2 * DAY,
    messages: [
      msg(
        'seed-c-vit-d-m1',
        'user',
        'Qual a dose de ataque e manutenção de vitamina D para adulto com 25(OH)D = 12 ng/mL?',
        2 * DAY,
      ),
      msg(
        'seed-c-vit-d-m2',
        'assistant',
        'Com nível < 20 ng/mL (deficiência), o esquema comum é:\n\n- **Ataque**: 50.000 UI/semana por 6–8 semanas (ou 7.000 UI/dia).\n- **Reavaliar** 25(OH)D ao fim do ataque.\n- **Manutenção**: 1.000–2.000 UI/dia indefinidamente, individualizando pela exposição solar e IMC.\n\nEm obesidade, síndrome de má absorção ou uso de anticonvulsivantes, considere dose 2–3x maior.',
        2 * DAY,
      ),
    ],
  },
  {
    id: 'seed-c-nutri',
    title: 'Plano nutricional — sarcopenia em idoso',
    folderId: null,
    patientId: 'pac-009',
    patientName: 'Fernando Gomes Ribeiro',
    agentId: 'nutrologo',
    createdAt: now - 1 * DAY,
    updatedAt: now - 8 * HOUR,
    messages: [],
  },
  {
    id: 'seed-c-rascunho',
    title: 'Nova conversa',
    folderId: null,
    patientId: 'pac-005',
    patientName: 'Pedro Henrique Lima',
    agentId: 'clinico-geral',
    createdAt: now - 20 * MIN,
    updatedAt: now - 20 * MIN,
    messages: [],
  },
];

export const SEED_STATE: ChatStoreState = {
  folders: FOLDERS,
  chats: CHATS,
  activeChatId: 'seed-c-hipertensao',
};
