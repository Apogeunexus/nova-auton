// =====================================================
// DADOS MOCKADOS - REDE DE APOIO
// =====================================================

export interface Disponibilidade {
  id: string;
  dia_semana: number; // 0=Dom..6=Sab
  hora_inicio: string; // "09:00"
  hora_fim: string;    // "12:00"
}

export interface ProfissionalRedeApoio {
  id: string;
  nome: string;
  especialidade: string;
  crm: string;
  preco_consulta: number;
  descricao: string;
  avatar_url?: string;
  ativo: boolean;
  disponibilidade: Disponibilidade[];
  created_at: string;
}

export interface PacienteMock {
  id: string;
  nome: string;
  email: string;
  telefone: string;
}

export interface Encaminhamento {
  id: string;
  profissional: ProfissionalRedeApoio;
  paciente: PacienteMock;
  medico_origem: { id: string; nome: string };
  motivo: string;
  observacoes?: string;
  status: 'pendente' | 'aceito' | 'recusado' | 'concluido' | 'cancelado';
  created_at: string;
  consulta_id?: string;
  motivo_rejeicao?: string;
  motivo_rejeicao_detalhes?: string;
}

// =====================================================
// PROFISSIONAIS MOCKADOS
// =====================================================

export const MOCK_PROFISSIONAIS: ProfissionalRedeApoio[] = [
  {
    id: 'prof-001',
    nome: 'Dra. Mariana Costa Silva',
    especialidade: 'Psiquiatria',
    crm: 'CRM/SP 142587',
    preco_consulta: 350,
    descricao: 'Especialista em transtornos de ansiedade e depressão com 12 anos de experiência. Abordagem integrativa combinando farmacoterapia e psicoterapia breve. Atendimento humanizado com foco no bem-estar global do paciente.',
    ativo: true,
    disponibilidade: [
      { id: 'd-001-1', dia_semana: 1, hora_inicio: '08:00', hora_fim: '12:00' },
      { id: 'd-001-2', dia_semana: 1, hora_inicio: '14:00', hora_fim: '18:00' },
      { id: 'd-001-3', dia_semana: 3, hora_inicio: '08:00', hora_fim: '12:00' },
      { id: 'd-001-4', dia_semana: 5, hora_inicio: '09:00', hora_fim: '13:00' },
    ],
    created_at: '2025-01-15T10:00:00Z',
  },
  {
    id: 'prof-002',
    nome: 'Dr. Rafael Mendes Oliveira',
    especialidade: 'Cardiologia',
    crm: 'CRM/RJ 198432',
    preco_consulta: 450,
    descricao: 'Cardiologista com foco em prevenção cardiovascular e reabilitação cardíaca. Fellow pela Sociedade Brasileira de Cardiologia. Experiência em ecocardiografia e ergometria.',
    ativo: true,
    disponibilidade: [
      { id: 'd-002-1', dia_semana: 1, hora_inicio: '07:00', hora_fim: '12:00' },
      { id: 'd-002-2', dia_semana: 2, hora_inicio: '13:00', hora_fim: '18:00' },
      { id: 'd-002-3', dia_semana: 4, hora_inicio: '07:00', hora_fim: '12:00' },
    ],
    created_at: '2025-02-01T09:00:00Z',
  },
  {
    id: 'prof-003',
    nome: 'Dra. Camila Ferreira Santos',
    especialidade: 'Neurologia',
    crm: 'CRM/MG 167321',
    preco_consulta: 400,
    descricao: 'Neurologista especializada em cefaleia e dor crônica. Membro titular da Academia Brasileira de Neurologia. Atendimento com ênfase em qualidade de vida e tratamento multidisciplinar.',
    ativo: true,
    disponibilidade: [
      { id: 'd-003-1', dia_semana: 2, hora_inicio: '08:00', hora_fim: '12:00' },
      { id: 'd-003-2', dia_semana: 4, hora_inicio: '08:00', hora_fim: '12:00' },
      { id: 'd-003-3', dia_semana: 4, hora_inicio: '14:00', hora_fim: '17:00' },
    ],
    created_at: '2025-01-20T14:00:00Z',
  },
  {
    id: 'prof-004',
    nome: 'Dr. Lucas Almeida Rocha',
    especialidade: 'Ortopedia',
    crm: 'CRM/SP 203145',
    preco_consulta: 300,
    descricao: 'Ortopedista e traumatologista com subespecialização em cirurgia do joelho e medicina esportiva. Atende atletas profissionais e amadores.',
    ativo: true,
    disponibilidade: [
      { id: 'd-004-1', dia_semana: 1, hora_inicio: '09:00', hora_fim: '13:00' },
      { id: 'd-004-2', dia_semana: 3, hora_inicio: '09:00', hora_fim: '13:00' },
      { id: 'd-004-3', dia_semana: 5, hora_inicio: '09:00', hora_fim: '13:00' },
    ],
    created_at: '2025-03-05T11:00:00Z',
  },
  {
    id: 'prof-005',
    nome: 'Dra. Isabela Martins Duarte',
    especialidade: 'Dermatologia',
    crm: 'CRM/PR 178654',
    preco_consulta: 320,
    descricao: 'Dermatologista com expertise em dermatologia clínica e estética. Especialista em tratamento de acne, psoríase e dermatite atópica. Procedimentos minimamente invasivos.',
    ativo: true,
    disponibilidade: [
      { id: 'd-005-1', dia_semana: 1, hora_inicio: '10:00', hora_fim: '16:00' },
      { id: 'd-005-2', dia_semana: 3, hora_inicio: '10:00', hora_fim: '16:00' },
      { id: 'd-005-3', dia_semana: 5, hora_inicio: '10:00', hora_fim: '14:00' },
    ],
    created_at: '2025-02-10T08:00:00Z',
  },
  {
    id: 'prof-006',
    nome: 'Dr. André Souza Lima',
    especialidade: 'Endocrinologia',
    crm: 'CRM/BA 145890',
    preco_consulta: 380,
    descricao: 'Endocrinologista com foco em diabetes, tireoide e obesidade. Doutor em Endocrinologia pela USP. Abordagem baseada em evidências com acompanhamento nutricional integrado.',
    ativo: true,
    disponibilidade: [
      { id: 'd-006-1', dia_semana: 2, hora_inicio: '08:00', hora_fim: '12:00' },
      { id: 'd-006-2', dia_semana: 2, hora_inicio: '14:00', hora_fim: '17:00' },
      { id: 'd-006-3', dia_semana: 4, hora_inicio: '08:00', hora_fim: '12:00' },
      { id: 'd-006-4', dia_semana: 6, hora_inicio: '08:00', hora_fim: '12:00' },
    ],
    created_at: '2025-01-28T16:00:00Z',
  },
  {
    id: 'prof-007',
    nome: 'Dra. Fernanda Barbosa Teixeira',
    especialidade: 'Ginecologia',
    crm: 'CRM/RS 192345',
    preco_consulta: 280,
    descricao: 'Ginecologista e obstetra com experiência em saúde da mulher, planejamento familiar e acompanhamento pré-natal. Atendimento acolhedor e individualizado.',
    ativo: true,
    disponibilidade: [
      { id: 'd-007-1', dia_semana: 1, hora_inicio: '08:00', hora_fim: '14:00' },
      { id: 'd-007-2', dia_semana: 3, hora_inicio: '08:00', hora_fim: '14:00' },
      { id: 'd-007-3', dia_semana: 5, hora_inicio: '08:00', hora_fim: '12:00' },
    ],
    created_at: '2025-03-12T09:30:00Z',
  },
  {
    id: 'prof-008',
    nome: 'Dr. Thiago Nascimento Araújo',
    especialidade: 'Pediatria',
    crm: 'CRM/CE 134567',
    preco_consulta: 250,
    descricao: 'Pediatra com subespecialização em neonatologia. Atendimento de recém-nascidos a adolescentes. Foco em puericultura, vacinação e desenvolvimento infantil.',
    ativo: true,
    disponibilidade: [
      { id: 'd-008-1', dia_semana: 1, hora_inicio: '08:00', hora_fim: '12:00' },
      { id: 'd-008-2', dia_semana: 2, hora_inicio: '08:00', hora_fim: '12:00' },
      { id: 'd-008-3', dia_semana: 3, hora_inicio: '14:00', hora_fim: '18:00' },
      { id: 'd-008-4', dia_semana: 4, hora_inicio: '08:00', hora_fim: '12:00' },
      { id: 'd-008-5', dia_semana: 5, hora_inicio: '14:00', hora_fim: '18:00' },
    ],
    created_at: '2025-02-18T13:00:00Z',
  },
  {
    id: 'prof-009',
    nome: 'Dra. Juliana Pereira Gomes',
    especialidade: 'Psicologia',
    crm: 'CRP/SP 06/154321',
    preco_consulta: 200,
    descricao: 'Psicóloga clínica com abordagem cognitivo-comportamental (TCC). Experiência em ansiedade, depressão, fobias e terapia de casal. Atendimento presencial e online.',
    ativo: true,
    disponibilidade: [
      { id: 'd-009-1', dia_semana: 1, hora_inicio: '09:00', hora_fim: '18:00' },
      { id: 'd-009-2', dia_semana: 2, hora_inicio: '09:00', hora_fim: '18:00' },
      { id: 'd-009-3', dia_semana: 3, hora_inicio: '09:00', hora_fim: '18:00' },
      { id: 'd-009-4', dia_semana: 4, hora_inicio: '09:00', hora_fim: '18:00' },
      { id: 'd-009-5', dia_semana: 5, hora_inicio: '09:00', hora_fim: '14:00' },
    ],
    created_at: '2025-01-08T10:00:00Z',
  },
  {
    id: 'prof-010',
    nome: 'Dr. Gustavo Ribeiro Campos',
    especialidade: 'Clínica Geral',
    crm: 'CRM/GO 156789',
    preco_consulta: 180,
    descricao: 'Clínico geral com visão ampla da saúde. Especialista em medicina preventiva e check-ups. Primeiro ponto de contato ideal para avaliação inicial e encaminhamentos.',
    ativo: true,
    disponibilidade: [
      { id: 'd-010-1', dia_semana: 1, hora_inicio: '07:00', hora_fim: '13:00' },
      { id: 'd-010-2', dia_semana: 2, hora_inicio: '07:00', hora_fim: '13:00' },
      { id: 'd-010-3', dia_semana: 3, hora_inicio: '07:00', hora_fim: '13:00' },
      { id: 'd-010-4', dia_semana: 4, hora_inicio: '07:00', hora_fim: '13:00' },
      { id: 'd-010-5', dia_semana: 5, hora_inicio: '07:00', hora_fim: '13:00' },
    ],
    created_at: '2025-03-01T07:00:00Z',
  },
  {
    id: 'prof-011',
    nome: 'Dra. Patricia Lopes Cardoso',
    especialidade: 'Nutrição',
    crm: 'CRN/SP 45678',
    preco_consulta: 220,
    descricao: 'Nutricionista funcional com expertise em nutrição clínica, esportiva e comportamental. Planos alimentares individualizados com foco em saúde intestinal.',
    ativo: true,
    disponibilidade: [
      { id: 'd-011-1', dia_semana: 1, hora_inicio: '08:00', hora_fim: '17:00' },
      { id: 'd-011-2', dia_semana: 3, hora_inicio: '08:00', hora_fim: '17:00' },
      { id: 'd-011-3', dia_semana: 5, hora_inicio: '08:00', hora_fim: '12:00' },
    ],
    created_at: '2025-02-25T11:00:00Z',
  },
  {
    id: 'prof-012',
    nome: 'Dr. Roberto Carlos Vieira',
    especialidade: 'Urologia',
    crm: 'CRM/PE 187654',
    preco_consulta: 350,
    descricao: 'Urologista com foco em saúde masculina, urologia oncológica e cirurgia minimamente invasiva. Membro da Sociedade Brasileira de Urologia.',
    ativo: true,
    disponibilidade: [
      { id: 'd-012-1', dia_semana: 2, hora_inicio: '09:00', hora_fim: '13:00' },
      { id: 'd-012-2', dia_semana: 4, hora_inicio: '09:00', hora_fim: '13:00' },
      { id: 'd-012-3', dia_semana: 6, hora_inicio: '08:00', hora_fim: '12:00' },
    ],
    created_at: '2025-03-08T15:00:00Z',
  },
  {
    id: 'prof-013',
    nome: 'Dra. Ana Clara Monteiro',
    especialidade: 'Oftalmologia',
    crm: 'CRM/SC 165432',
    preco_consulta: 300,
    descricao: 'Oftalmologista com subespecialização em retina e glaucoma. Experiência em cirurgia refrativa e catarata. Equipamentos de última geração para diagnóstico.',
    ativo: true,
    disponibilidade: [
      { id: 'd-013-1', dia_semana: 1, hora_inicio: '08:00', hora_fim: '12:00' },
      { id: 'd-013-2', dia_semana: 3, hora_inicio: '08:00', hora_fim: '12:00' },
      { id: 'd-013-3', dia_semana: 3, hora_inicio: '14:00', hora_fim: '17:00' },
      { id: 'd-013-4', dia_semana: 5, hora_inicio: '08:00', hora_fim: '12:00' },
    ],
    created_at: '2025-01-30T08:30:00Z',
  },
  {
    id: 'prof-014',
    nome: 'Dr. Felipe Andrade Moreira',
    especialidade: 'Geriatria',
    crm: 'CRM/DF 143210',
    preco_consulta: 280,
    descricao: 'Geriatra dedicado ao cuidado integral do idoso. Foco em prevenção de quedas, manejo de polifarmácia e qualidade de vida na terceira idade. Atendimento domiciliar disponível.',
    ativo: true,
    disponibilidade: [
      { id: 'd-014-1', dia_semana: 1, hora_inicio: '09:00', hora_fim: '15:00' },
      { id: 'd-014-2', dia_semana: 4, hora_inicio: '09:00', hora_fim: '15:00' },
    ],
    created_at: '2025-02-14T10:00:00Z',
  },
  {
    id: 'prof-015',
    nome: 'Dra. Beatriz Cavalcanti Nunes',
    especialidade: 'Reumatologia',
    crm: 'CRM/AM 176543',
    preco_consulta: 380,
    descricao: 'Reumatologista com experiência em artrite reumatoide, lúpus e fibromialgia. Doutora em Reumatologia pela UNIFESP. Tratamentos biológicos e abordagem multidisciplinar.',
    ativo: true,
    disponibilidade: [
      { id: 'd-015-1', dia_semana: 2, hora_inicio: '08:00', hora_fim: '14:00' },
      { id: 'd-015-2', dia_semana: 5, hora_inicio: '08:00', hora_fim: '14:00' },
    ],
    created_at: '2025-03-18T12:00:00Z',
  },
  {
    id: 'prof-016',
    nome: 'Dr. Marcos Henrique Pinto',
    especialidade: 'Fisioterapia',
    crm: 'CREFITO/SP 234567',
    preco_consulta: 180,
    descricao: 'Fisioterapeuta especializado em reabilitação musculoesquelética e RPG. Experiência com pós-operatório ortopédico, dor lombar crônica e lesões esportivas.',
    ativo: true,
    disponibilidade: [
      { id: 'd-016-1', dia_semana: 1, hora_inicio: '07:00', hora_fim: '12:00' },
      { id: 'd-016-2', dia_semana: 2, hora_inicio: '07:00', hora_fim: '12:00' },
      { id: 'd-016-3', dia_semana: 3, hora_inicio: '07:00', hora_fim: '12:00' },
      { id: 'd-016-4', dia_semana: 4, hora_inicio: '07:00', hora_fim: '12:00' },
      { id: 'd-016-5', dia_semana: 5, hora_inicio: '07:00', hora_fim: '12:00' },
    ],
    created_at: '2025-02-05T06:30:00Z',
  },
  {
    id: 'prof-017',
    nome: 'Dra. Renata Figueiredo Dias',
    especialidade: 'Fonoaudiologia',
    crm: 'CRFa/RJ 12345',
    preco_consulta: 200,
    descricao: 'Fonoaudióloga com especialização em linguagem infantil e disfagia. Atendimento de crianças e adultos com distúrbios de fala, voz e deglutição.',
    ativo: true,
    disponibilidade: [
      { id: 'd-017-1', dia_semana: 1, hora_inicio: '13:00', hora_fim: '18:00' },
      { id: 'd-017-2', dia_semana: 3, hora_inicio: '13:00', hora_fim: '18:00' },
      { id: 'd-017-3', dia_semana: 5, hora_inicio: '09:00', hora_fim: '13:00' },
    ],
    created_at: '2025-03-22T14:00:00Z',
  },
  {
    id: 'prof-018',
    nome: 'Dr. Eduardo Santana Cruz',
    especialidade: 'Psiquiatria',
    crm: 'CRM/MG 201456',
    preco_consulta: 400,
    descricao: 'Psiquiatra com foco em TDAH, transtorno bipolar e dependência química. Mestre em Neurociências. Abordagem farmacológica atualizada com acompanhamento contínuo.',
    ativo: true,
    disponibilidade: [
      { id: 'd-018-1', dia_semana: 2, hora_inicio: '09:00', hora_fim: '13:00' },
      { id: 'd-018-2', dia_semana: 4, hora_inicio: '09:00', hora_fim: '13:00' },
      { id: 'd-018-3', dia_semana: 4, hora_inicio: '15:00', hora_fim: '19:00' },
    ],
    created_at: '2025-01-22T11:30:00Z',
  },
  // =====================================================
  // PROFISSIONAIS EXTRAS (completar 3 por especialidade)
  // =====================================================
  // Psiquiatria +1 (já tem 2)
  {
    id: 'prof-019',
    nome: 'Dra. Luísa Tavares Borges',
    especialidade: 'Psiquiatria',
    crm: 'CRM/RS 211987',
    preco_consulta: 320,
    descricao: 'Psiquiatra infantojuvenil com foco em autismo, TDAH e transtornos de comportamento. Abordagem empática com famílias.',
    ativo: true,
    disponibilidade: [
      { id: 'd-019-1', dia_semana: 1, hora_inicio: '13:00', hora_fim: '18:00' },
      { id: 'd-019-2', dia_semana: 3, hora_inicio: '13:00', hora_fim: '18:00' },
    ],
    created_at: '2025-03-25T10:00:00Z',
  },
  // Cardiologia +2
  {
    id: 'prof-020',
    nome: 'Dra. Lívia Nascimento Braga',
    especialidade: 'Cardiologia',
    crm: 'CRM/SP 176234',
    preco_consulta: 380,
    descricao: 'Cardiologista intervencionista com experiência em cateterismo e angioplastia. Fellow em hemodinâmica.',
    ativo: true,
    disponibilidade: [
      { id: 'd-020-1', dia_semana: 2, hora_inicio: '08:00', hora_fim: '14:00' },
      { id: 'd-020-2', dia_semana: 5, hora_inicio: '08:00', hora_fim: '14:00' },
    ],
    created_at: '2025-02-12T09:00:00Z',
  },
  {
    id: 'prof-021',
    nome: 'Dr. Henrique Castro Melo',
    especialidade: 'Cardiologia',
    crm: 'CRM/MG 189001',
    preco_consulta: 420,
    descricao: 'Especialista em arritmias e eletrofisiologia cardíaca. Implante de marca-passos e desfibriladores.',
    ativo: true,
    disponibilidade: [
      { id: 'd-021-1', dia_semana: 1, hora_inicio: '07:00', hora_fim: '12:00' },
      { id: 'd-021-2', dia_semana: 3, hora_inicio: '07:00', hora_fim: '12:00' },
      { id: 'd-021-3', dia_semana: 5, hora_inicio: '07:00', hora_fim: '12:00' },
    ],
    created_at: '2025-01-18T08:00:00Z',
  },
  // Neurologia +2
  {
    id: 'prof-022',
    nome: 'Dr. Rodrigo Pimentel Alves',
    especialidade: 'Neurologia',
    crm: 'CRM/BA 154876',
    preco_consulta: 380,
    descricao: 'Neurologista com foco em epilepsia e distúrbios do sono. Eletroencefalografia e polissonografia.',
    ativo: true,
    disponibilidade: [
      { id: 'd-022-1', dia_semana: 1, hora_inicio: '09:00', hora_fim: '13:00' },
      { id: 'd-022-2', dia_semana: 4, hora_inicio: '09:00', hora_fim: '13:00' },
    ],
    created_at: '2025-02-20T14:00:00Z',
  },
  {
    id: 'prof-023',
    nome: 'Dra. Daniela Freitas Costa',
    especialidade: 'Neurologia',
    crm: 'CRM/PR 163210',
    preco_consulta: 450,
    descricao: 'Especialista em doenças neurodegenerativas como Alzheimer e Parkinson. Pesquisadora com publicações internacionais.',
    ativo: true,
    disponibilidade: [
      { id: 'd-023-1', dia_semana: 3, hora_inicio: '08:00', hora_fim: '15:00' },
      { id: 'd-023-2', dia_semana: 5, hora_inicio: '08:00', hora_fim: '12:00' },
    ],
    created_at: '2025-03-02T11:00:00Z',
  },
  // Ortopedia +2
  {
    id: 'prof-024',
    nome: 'Dra. Vanessa Lira Campos',
    especialidade: 'Ortopedia',
    crm: 'CRM/CE 198432',
    preco_consulta: 280,
    descricao: 'Ortopedista com especialização em coluna vertebral. Tratamento conservador e cirúrgico de hérnias e escoliose.',
    ativo: true,
    disponibilidade: [
      { id: 'd-024-1', dia_semana: 2, hora_inicio: '08:00', hora_fim: '14:00' },
      { id: 'd-024-2', dia_semana: 4, hora_inicio: '08:00', hora_fim: '14:00' },
    ],
    created_at: '2025-02-28T10:00:00Z',
  },
  {
    id: 'prof-025',
    nome: 'Dr. Paulo Vieira Santana',
    especialidade: 'Ortopedia',
    crm: 'CRM/RJ 205678',
    preco_consulta: 350,
    descricao: 'Ortopedista e traumatologista com subespecialização em ombro e cotovelo. Cirurgia artroscópica.',
    ativo: true,
    disponibilidade: [
      { id: 'd-025-1', dia_semana: 1, hora_inicio: '07:00', hora_fim: '12:00' },
      { id: 'd-025-2', dia_semana: 3, hora_inicio: '13:00', hora_fim: '18:00' },
      { id: 'd-025-3', dia_semana: 5, hora_inicio: '07:00', hora_fim: '12:00' },
    ],
    created_at: '2025-01-10T07:00:00Z',
  },
  // Dermatologia +2
  {
    id: 'prof-026',
    nome: 'Dr. Caio Medeiros Dantas',
    especialidade: 'Dermatologia',
    crm: 'CRM/DF 187654',
    preco_consulta: 350,
    descricao: 'Dermatologista com foco em dermatologia oncológica e cirurgia de Mohs. Diagnóstico precoce de melanomas.',
    ativo: true,
    disponibilidade: [
      { id: 'd-026-1', dia_semana: 2, hora_inicio: '09:00', hora_fim: '16:00' },
      { id: 'd-026-2', dia_semana: 4, hora_inicio: '09:00', hora_fim: '16:00' },
    ],
    created_at: '2025-03-10T09:00:00Z',
  },
  {
    id: 'prof-027',
    nome: 'Dra. Tatiana Brito Souza',
    especialidade: 'Dermatologia',
    crm: 'CRM/GO 176543',
    preco_consulta: 290,
    descricao: 'Dermatologista com expertise em dermatologia pediátrica e alergia cutânea. Atendimento de recém-nascidos a adolescentes.',
    ativo: true,
    disponibilidade: [
      { id: 'd-027-1', dia_semana: 1, hora_inicio: '08:00', hora_fim: '12:00' },
      { id: 'd-027-2', dia_semana: 3, hora_inicio: '08:00', hora_fim: '12:00' },
      { id: 'd-027-3', dia_semana: 5, hora_inicio: '08:00', hora_fim: '12:00' },
    ],
    created_at: '2025-02-15T08:00:00Z',
  },
  // Endocrinologia +2
  {
    id: 'prof-028',
    nome: 'Dra. Raquel Duarte Pinto',
    especialidade: 'Endocrinologia',
    crm: 'CRM/SC 165890',
    preco_consulta: 350,
    descricao: 'Endocrinologista com foco em metabolismo ósseo e osteoporose. Densitometria e manejo de fraturas por fragilidade.',
    ativo: true,
    disponibilidade: [
      { id: 'd-028-1', dia_semana: 1, hora_inicio: '09:00', hora_fim: '15:00' },
      { id: 'd-028-2', dia_semana: 4, hora_inicio: '09:00', hora_fim: '15:00' },
    ],
    created_at: '2025-03-15T10:00:00Z',
  },
  {
    id: 'prof-029',
    nome: 'Dr. Otávio Gonçalves Lima',
    especialidade: 'Endocrinologia',
    crm: 'CRM/PE 143567',
    preco_consulta: 400,
    descricao: 'Endocrinologista com expertise em neuroendocrinologia e tumores hipofisários. Doutor pela UNICAMP.',
    ativo: true,
    disponibilidade: [
      { id: 'd-029-1', dia_semana: 3, hora_inicio: '08:00', hora_fim: '14:00' },
      { id: 'd-029-2', dia_semana: 5, hora_inicio: '08:00', hora_fim: '14:00' },
    ],
    created_at: '2025-01-25T11:00:00Z',
  },
  // Ginecologia +2
  {
    id: 'prof-030',
    nome: 'Dra. Aline Magalhães Rocha',
    especialidade: 'Ginecologia',
    crm: 'CRM/AM 189012',
    preco_consulta: 300,
    descricao: 'Ginecologista com foco em reprodução humana e fertilidade. Especialista em FIV e inseminação artificial.',
    ativo: true,
    disponibilidade: [
      { id: 'd-030-1', dia_semana: 2, hora_inicio: '08:00', hora_fim: '16:00' },
      { id: 'd-030-2', dia_semana: 4, hora_inicio: '08:00', hora_fim: '16:00' },
    ],
    created_at: '2025-02-08T09:00:00Z',
  },
  {
    id: 'prof-031',
    nome: 'Dr. Vitor Hugo Esteves',
    especialidade: 'Ginecologia',
    crm: 'CRM/SP 210876',
    preco_consulta: 320,
    descricao: 'Ginecologista e obstetra com foco em gestação de alto risco e medicina fetal. Ultrassonografia obstétrica avançada.',
    ativo: true,
    disponibilidade: [
      { id: 'd-031-1', dia_semana: 1, hora_inicio: '07:00', hora_fim: '13:00' },
      { id: 'd-031-2', dia_semana: 3, hora_inicio: '07:00', hora_fim: '13:00' },
      { id: 'd-031-3', dia_semana: 5, hora_inicio: '07:00', hora_fim: '13:00' },
    ],
    created_at: '2025-03-20T07:00:00Z',
  },
  // Pediatria +2
  {
    id: 'prof-032',
    nome: 'Dra. Cristina Barros Vieira',
    especialidade: 'Pediatria',
    crm: 'CRM/RJ 198765',
    preco_consulta: 280,
    descricao: 'Pediatra com subespecialização em alergia e imunologia pediátrica. Testes alérgicos e imunoterapia.',
    ativo: true,
    disponibilidade: [
      { id: 'd-032-1', dia_semana: 1, hora_inicio: '09:00', hora_fim: '15:00' },
      { id: 'd-032-2', dia_semana: 3, hora_inicio: '09:00', hora_fim: '15:00' },
    ],
    created_at: '2025-02-22T10:00:00Z',
  },
  {
    id: 'prof-033',
    nome: 'Dr. Diego Ramos Ferreira',
    especialidade: 'Pediatria',
    crm: 'CRM/MG 176890',
    preco_consulta: 230,
    descricao: 'Pediatra com foco em gastroenterologia infantil e nutrição pediátrica. Tratamento de intolerâncias e alergias alimentares.',
    ativo: true,
    disponibilidade: [
      { id: 'd-033-1', dia_semana: 2, hora_inicio: '08:00', hora_fim: '14:00' },
      { id: 'd-033-2', dia_semana: 4, hora_inicio: '08:00', hora_fim: '14:00' },
      { id: 'd-033-3', dia_semana: 6, hora_inicio: '08:00', hora_fim: '12:00' },
    ],
    created_at: '2025-01-12T08:00:00Z',
  },
  // Psicologia +2
  {
    id: 'prof-034',
    nome: 'Dr. Leandro Moreira Fonseca',
    especialidade: 'Psicologia',
    crm: 'CRP/RJ 05/187654',
    preco_consulta: 180,
    descricao: 'Psicólogo clínico com abordagem psicanalítica. Experiência em luto, transições de vida e crises existenciais.',
    ativo: true,
    disponibilidade: [
      { id: 'd-034-1', dia_semana: 1, hora_inicio: '10:00', hora_fim: '19:00' },
      { id: 'd-034-2', dia_semana: 3, hora_inicio: '10:00', hora_fim: '19:00' },
      { id: 'd-034-3', dia_semana: 5, hora_inicio: '10:00', hora_fim: '16:00' },
    ],
    created_at: '2025-03-08T10:00:00Z',
  },
  {
    id: 'prof-035',
    nome: 'Dra. Ingrid Souza Barbosa',
    especialidade: 'Psicologia',
    crm: 'CRP/MG 04/165432',
    preco_consulta: 220,
    descricao: 'Neuropsicóloga com foco em avaliação cognitiva e reabilitação neuropsicológica. Atendimento de crianças e adultos.',
    ativo: true,
    disponibilidade: [
      { id: 'd-035-1', dia_semana: 2, hora_inicio: '08:00', hora_fim: '17:00' },
      { id: 'd-035-2', dia_semana: 4, hora_inicio: '08:00', hora_fim: '17:00' },
    ],
    created_at: '2025-02-18T08:30:00Z',
  },
  // Clínica Geral +2
  {
    id: 'prof-036',
    nome: 'Dra. Helena Correia Dias',
    especialidade: 'Clínica Geral',
    crm: 'CRM/ES 154321',
    preco_consulta: 200,
    descricao: 'Clínica geral com formação em medicina de família. Atendimento integral e longitudinal de pacientes.',
    ativo: true,
    disponibilidade: [
      { id: 'd-036-1', dia_semana: 1, hora_inicio: '08:00', hora_fim: '16:00' },
      { id: 'd-036-2', dia_semana: 2, hora_inicio: '08:00', hora_fim: '16:00' },
      { id: 'd-036-3', dia_semana: 3, hora_inicio: '08:00', hora_fim: '16:00' },
    ],
    created_at: '2025-03-05T08:00:00Z',
  },
  {
    id: 'prof-037',
    nome: 'Dr. Fábio Augusto Martins',
    especialidade: 'Clínica Geral',
    crm: 'CRM/PA 143210',
    preco_consulta: 160,
    descricao: 'Clínico geral com experiência em urgência e emergência. Atendimento domiciliar e telemedicina.',
    ativo: true,
    disponibilidade: [
      { id: 'd-037-1', dia_semana: 1, hora_inicio: '07:00', hora_fim: '15:00' },
      { id: 'd-037-2', dia_semana: 4, hora_inicio: '07:00', hora_fim: '15:00' },
      { id: 'd-037-3', dia_semana: 5, hora_inicio: '07:00', hora_fim: '15:00' },
    ],
    created_at: '2025-01-30T07:00:00Z',
  },
  // Nutrição +2
  {
    id: 'prof-038',
    nome: 'Dr. Matheus Rezende Oliveira',
    especialidade: 'Nutrição',
    crm: 'CRN/RJ 56789',
    preco_consulta: 190,
    descricao: 'Nutricionista esportivo com foco em alta performance e composição corporal. Atendimento de atletas e praticantes de atividade física.',
    ativo: true,
    disponibilidade: [
      { id: 'd-038-1', dia_semana: 2, hora_inicio: '07:00', hora_fim: '14:00' },
      { id: 'd-038-2', dia_semana: 4, hora_inicio: '07:00', hora_fim: '14:00' },
      { id: 'd-038-3', dia_semana: 6, hora_inicio: '08:00', hora_fim: '12:00' },
    ],
    created_at: '2025-02-10T07:00:00Z',
  },
  {
    id: 'prof-039',
    nome: 'Dra. Simone Freitas Mello',
    especialidade: 'Nutrição',
    crm: 'CRN/SP 67890',
    preco_consulta: 250,
    descricao: 'Nutricionista com foco em nutrição materno-infantil e introdução alimentar. Consultoria para gestantes e famílias.',
    ativo: true,
    disponibilidade: [
      { id: 'd-039-1', dia_semana: 1, hora_inicio: '09:00', hora_fim: '17:00' },
      { id: 'd-039-2', dia_semana: 3, hora_inicio: '09:00', hora_fim: '17:00' },
    ],
    created_at: '2025-03-18T09:00:00Z',
  },
  // Urologia +2
  {
    id: 'prof-040',
    nome: 'Dr. Alexandre Teles Rocha',
    especialidade: 'Urologia',
    crm: 'CRM/SP 198765',
    preco_consulta: 320,
    descricao: 'Urologista com foco em urologia feminina e uroginecologia. Tratamento de incontinência urinária e prolapsos.',
    ativo: true,
    disponibilidade: [
      { id: 'd-040-1', dia_semana: 1, hora_inicio: '08:00', hora_fim: '14:00' },
      { id: 'd-040-2', dia_semana: 3, hora_inicio: '08:00', hora_fim: '14:00' },
    ],
    created_at: '2025-01-20T08:00:00Z',
  },
  {
    id: 'prof-041',
    nome: 'Dra. Marcia Lemos Castro',
    especialidade: 'Urologia',
    crm: 'CRM/BA 167890',
    preco_consulta: 380,
    descricao: 'Urologista com especialização em litíase urinária e endourologia. Tratamento de cálculos renais por laser.',
    ativo: true,
    disponibilidade: [
      { id: 'd-041-1', dia_semana: 2, hora_inicio: '10:00', hora_fim: '16:00' },
      { id: 'd-041-2', dia_semana: 5, hora_inicio: '10:00', hora_fim: '16:00' },
    ],
    created_at: '2025-03-12T10:00:00Z',
  },
  // Oftalmologia +2
  {
    id: 'prof-042',
    nome: 'Dr. Ricardo Almeida Barros',
    especialidade: 'Oftalmologia',
    crm: 'CRM/PR 187654',
    preco_consulta: 280,
    descricao: 'Oftalmologista com foco em estrabismo e oftalmologia pediátrica. Atendimento de crianças e cirurgia de correção.',
    ativo: true,
    disponibilidade: [
      { id: 'd-042-1', dia_semana: 2, hora_inicio: '08:00', hora_fim: '14:00' },
      { id: 'd-042-2', dia_semana: 4, hora_inicio: '08:00', hora_fim: '14:00' },
    ],
    created_at: '2025-02-05T08:00:00Z',
  },
  {
    id: 'prof-043',
    nome: 'Dra. Bianca Nogueira Reis',
    especialidade: 'Oftalmologia',
    crm: 'CRM/RJ 209876',
    preco_consulta: 350,
    descricao: 'Oftalmologista especializada em córnea e cirurgia refrativa. Transplante de córnea e crosslinking.',
    ativo: true,
    disponibilidade: [
      { id: 'd-043-1', dia_semana: 1, hora_inicio: '09:00', hora_fim: '15:00' },
      { id: 'd-043-2', dia_semana: 3, hora_inicio: '09:00', hora_fim: '15:00' },
      { id: 'd-043-3', dia_semana: 5, hora_inicio: '09:00', hora_fim: '13:00' },
    ],
    created_at: '2025-03-22T09:00:00Z',
  },
  // Geriatria +2
  {
    id: 'prof-044',
    nome: 'Dra. Sandra Valente Pereira',
    especialidade: 'Geriatria',
    crm: 'CRM/SP 176543',
    preco_consulta: 300,
    descricao: 'Geriatra com foco em demências e comprometimento cognitivo leve. Avaliação geriátrica ampla e cuidados paliativos.',
    ativo: true,
    disponibilidade: [
      { id: 'd-044-1', dia_semana: 2, hora_inicio: '08:00', hora_fim: '14:00' },
      { id: 'd-044-2', dia_semana: 5, hora_inicio: '08:00', hora_fim: '14:00' },
    ],
    created_at: '2025-01-15T08:00:00Z',
  },
  {
    id: 'prof-045',
    nome: 'Dr. Marcos Antônio Leal',
    especialidade: 'Geriatria',
    crm: 'CRM/MG 198321',
    preco_consulta: 260,
    descricao: 'Geriatra com experiência em reabilitação geriátrica e prevenção de sarcopenia. Programas de exercícios para idosos.',
    ativo: true,
    disponibilidade: [
      { id: 'd-045-1', dia_semana: 1, hora_inicio: '08:00', hora_fim: '12:00' },
      { id: 'd-045-2', dia_semana: 3, hora_inicio: '08:00', hora_fim: '12:00' },
      { id: 'd-045-3', dia_semana: 5, hora_inicio: '08:00', hora_fim: '12:00' },
    ],
    created_at: '2025-02-28T08:00:00Z',
  },
  // Reumatologia +2
  {
    id: 'prof-046',
    nome: 'Dr. Gabriel Farias Neto',
    especialidade: 'Reumatologia',
    crm: 'CRM/CE 187432',
    preco_consulta: 350,
    descricao: 'Reumatologista com foco em espondiloartrites e artrite psoriásica. Uso de imunobiológicos e terapias alvo.',
    ativo: true,
    disponibilidade: [
      { id: 'd-046-1', dia_semana: 1, hora_inicio: '09:00', hora_fim: '15:00' },
      { id: 'd-046-2', dia_semana: 4, hora_inicio: '09:00', hora_fim: '15:00' },
    ],
    created_at: '2025-03-01T09:00:00Z',
  },
  {
    id: 'prof-047',
    nome: 'Dra. Elisa Campos Ribeiro',
    especialidade: 'Reumatologia',
    crm: 'CRM/RS 165789',
    preco_consulta: 400,
    descricao: 'Reumatologista com expertise em vasculites e doenças autoimunes raras. Pesquisadora e docente universitária.',
    ativo: true,
    disponibilidade: [
      { id: 'd-047-1', dia_semana: 3, hora_inicio: '08:00', hora_fim: '13:00' },
      { id: 'd-047-2', dia_semana: 5, hora_inicio: '08:00', hora_fim: '13:00' },
    ],
    created_at: '2025-02-06T08:00:00Z',
  },
  // Fisioterapia +2
  {
    id: 'prof-048',
    nome: 'Dra. Amanda Carvalho Santos',
    especialidade: 'Fisioterapia',
    crm: 'CREFITO/MG 345678',
    preco_consulta: 160,
    descricao: 'Fisioterapeuta respiratória com foco em reabilitação pulmonar e pós-COVID. Atendimento hospitalar e domiciliar.',
    ativo: true,
    disponibilidade: [
      { id: 'd-048-1', dia_semana: 1, hora_inicio: '08:00', hora_fim: '16:00' },
      { id: 'd-048-2', dia_semana: 3, hora_inicio: '08:00', hora_fim: '16:00' },
      { id: 'd-048-3', dia_semana: 5, hora_inicio: '08:00', hora_fim: '12:00' },
    ],
    created_at: '2025-01-08T08:00:00Z',
  },
  {
    id: 'prof-049',
    nome: 'Dr. Bruno Ferreira Gomes',
    especialidade: 'Fisioterapia',
    crm: 'CREFITO/RJ 456789',
    preco_consulta: 200,
    descricao: 'Fisioterapeuta com especialização em pilates clínico e terapia manual. Tratamento de dores crônicas e posturais.',
    ativo: true,
    disponibilidade: [
      { id: 'd-049-1', dia_semana: 2, hora_inicio: '07:00', hora_fim: '15:00' },
      { id: 'd-049-2', dia_semana: 4, hora_inicio: '07:00', hora_fim: '15:00' },
    ],
    created_at: '2025-03-14T07:00:00Z',
  },
  // Fonoaudiologia +2
  {
    id: 'prof-050',
    nome: 'Dr. Tiago Monteiro Prado',
    especialidade: 'Fonoaudiologia',
    crm: 'CRFa/SP 23456',
    preco_consulta: 180,
    descricao: 'Fonoaudiólogo com foco em audiologia e aparelhos auditivos. Diagnóstico de perda auditiva e reabilitação.',
    ativo: true,
    disponibilidade: [
      { id: 'd-050-1', dia_semana: 2, hora_inicio: '09:00', hora_fim: '17:00' },
      { id: 'd-050-2', dia_semana: 4, hora_inicio: '09:00', hora_fim: '17:00' },
    ],
    created_at: '2025-02-25T09:00:00Z',
  },
  {
    id: 'prof-051',
    nome: 'Dra. Laura Vasconcelos Lima',
    especialidade: 'Fonoaudiologia',
    crm: 'CRFa/MG 34567',
    preco_consulta: 220,
    descricao: 'Fonoaudióloga com foco em motricidade orofacial e DTM. Tratamento de bruxismo, dor facial e disfunções na ATM.',
    ativo: true,
    disponibilidade: [
      { id: 'd-051-1', dia_semana: 1, hora_inicio: '08:00', hora_fim: '14:00' },
      { id: 'd-051-2', dia_semana: 3, hora_inicio: '08:00', hora_fim: '14:00' },
      { id: 'd-051-3', dia_semana: 5, hora_inicio: '08:00', hora_fim: '12:00' },
    ],
    created_at: '2025-03-28T08:00:00Z',
  },
  // =====================================================
  // PROFISSIONAIS EXTRAS (para seção "Outros" no modal)
  // =====================================================
  // Psiquiatria +2
  {
    id: 'prof-052',
    nome: 'Dr. Vinícius Braga Monteiro',
    especialidade: 'Psiquiatria',
    crm: 'CRM/PE 213456',
    preco_consulta: 280,
    descricao: 'Psiquiatra com foco em psiquiatria de emergência e interconsulta hospitalar. Manejo de crises agudas.',
    ativo: true,
    disponibilidade: [
      { id: 'd-052-1', dia_semana: 2, hora_inicio: '07:00', hora_fim: '13:00' },
      { id: 'd-052-2', dia_semana: 4, hora_inicio: '07:00', hora_fim: '13:00' },
    ],
    created_at: '2025-04-01T07:00:00Z',
  },
  {
    id: 'prof-053',
    nome: 'Dra. Natália Soares Aguiar',
    especialidade: 'Psiquiatria',
    crm: 'CRM/BA 198765',
    preco_consulta: 360,
    descricao: 'Psiquiatra com especialização em transtornos alimentares e imagem corporal. Trabalho integrado com nutrição.',
    ativo: true,
    disponibilidade: [
      { id: 'd-053-1', dia_semana: 1, hora_inicio: '10:00', hora_fim: '16:00' },
      { id: 'd-053-2', dia_semana: 5, hora_inicio: '10:00', hora_fim: '16:00' },
    ],
    created_at: '2025-03-28T10:00:00Z',
  },
  // Cardiologia +2
  {
    id: 'prof-054',
    nome: 'Dra. Renata Luz Ferreira',
    especialidade: 'Cardiologia',
    crm: 'CRM/CE 201234',
    preco_consulta: 340,
    descricao: 'Cardiologista com foco em insuficiência cardíaca e transplante. Acompanhamento de pacientes crônicos.',
    ativo: true,
    disponibilidade: [
      { id: 'd-054-1', dia_semana: 1, hora_inicio: '08:00', hora_fim: '14:00' },
      { id: 'd-054-2', dia_semana: 3, hora_inicio: '08:00', hora_fim: '14:00' },
    ],
    created_at: '2025-04-02T08:00:00Z',
  },
  {
    id: 'prof-055',
    nome: 'Dr. Sérgio Campos Neto',
    especialidade: 'Cardiologia',
    crm: 'CRM/GO 187321',
    preco_consulta: 300,
    descricao: 'Cardiologista com expertise em cardiologia do esporte. Avaliação pré-participação atlética e retorno esportivo.',
    ativo: true,
    disponibilidade: [
      { id: 'd-055-1', dia_semana: 2, hora_inicio: '07:00', hora_fim: '12:00' },
      { id: 'd-055-2', dia_semana: 4, hora_inicio: '14:00', hora_fim: '19:00' },
    ],
    created_at: '2025-03-30T07:00:00Z',
  },
  // Neurologia +2
  {
    id: 'prof-056',
    nome: 'Dr. André Machado Reis',
    especialidade: 'Neurologia',
    crm: 'CRM/SC 176543',
    preco_consulta: 360,
    descricao: 'Neurologista com foco em esclerose múltipla e doenças desmielinizantes. Terapias imunobiológicas.',
    ativo: true,
    disponibilidade: [
      { id: 'd-056-1', dia_semana: 1, hora_inicio: '08:00', hora_fim: '12:00' },
      { id: 'd-056-2', dia_semana: 3, hora_inicio: '14:00', hora_fim: '18:00' },
    ],
    created_at: '2025-04-03T08:00:00Z',
  },
  {
    id: 'prof-057',
    nome: 'Dra. Priscila Torres Dias',
    especialidade: 'Neurologia',
    crm: 'CRM/AM 165432',
    preco_consulta: 420,
    descricao: 'Neurologista especializada em neurofisiologia clínica. Eletroneuromiografia e potenciais evocados.',
    ativo: true,
    disponibilidade: [
      { id: 'd-057-1', dia_semana: 2, hora_inicio: '09:00', hora_fim: '15:00' },
      { id: 'd-057-2', dia_semana: 5, hora_inicio: '09:00', hora_fim: '15:00' },
    ],
    created_at: '2025-03-26T09:00:00Z',
  },
  // Ortopedia +2
  {
    id: 'prof-058',
    nome: 'Dra. Clara Rezende Matos',
    especialidade: 'Ortopedia',
    crm: 'CRM/MG 210345',
    preco_consulta: 320,
    descricao: 'Ortopedista com subespecialização em mão e microcirurgia. Lesões de tendão, nervos e fraturas de punho.',
    ativo: true,
    disponibilidade: [
      { id: 'd-058-1', dia_semana: 1, hora_inicio: '08:00', hora_fim: '14:00' },
      { id: 'd-058-2', dia_semana: 4, hora_inicio: '08:00', hora_fim: '14:00' },
    ],
    created_at: '2025-04-05T08:00:00Z',
  },
  {
    id: 'prof-059',
    nome: 'Dr. Igor Albuquerque Lima',
    especialidade: 'Ortopedia',
    crm: 'CRM/BA 198432',
    preco_consulta: 260,
    descricao: 'Ortopedista com foco em quadril e próteses articulares. Cirurgia minimamente invasiva de quadril.',
    ativo: true,
    disponibilidade: [
      { id: 'd-059-1', dia_semana: 3, hora_inicio: '07:00', hora_fim: '13:00' },
      { id: 'd-059-2', dia_semana: 5, hora_inicio: '07:00', hora_fim: '13:00' },
    ],
    created_at: '2025-04-01T07:00:00Z',
  },
  // Dermatologia +2
  {
    id: 'prof-060',
    nome: 'Dr. Rafael Moura Barros',
    especialidade: 'Dermatologia',
    crm: 'CRM/RS 189012',
    preco_consulta: 380,
    descricao: 'Dermatologista com foco em dermatologia capilar e tricologia. Tratamento de alopecia e transplante capilar.',
    ativo: true,
    disponibilidade: [
      { id: 'd-060-1', dia_semana: 1, hora_inicio: '09:00', hora_fim: '17:00' },
      { id: 'd-060-2', dia_semana: 4, hora_inicio: '09:00', hora_fim: '17:00' },
    ],
    created_at: '2025-04-04T09:00:00Z',
  },
  {
    id: 'prof-061',
    nome: 'Dra. Marina Duarte Vaz',
    especialidade: 'Dermatologia',
    crm: 'CRM/PE 176890',
    preco_consulta: 270,
    descricao: 'Dermatologista com expertise em dermatologia cosmética. Peelings, preenchimentos e toxina botulínica.',
    ativo: true,
    disponibilidade: [
      { id: 'd-061-1', dia_semana: 2, hora_inicio: '10:00', hora_fim: '18:00' },
      { id: 'd-061-2', dia_semana: 5, hora_inicio: '10:00', hora_fim: '16:00' },
    ],
    created_at: '2025-03-29T10:00:00Z',
  },
  // Psicologia +2
  {
    id: 'prof-062',
    nome: 'Dra. Gabriela Novaes Pinto',
    especialidade: 'Psicologia',
    crm: 'CRP/SP 06/187654',
    preco_consulta: 170,
    descricao: 'Psicóloga com abordagem humanista e Gestalt-terapia. Trabalho com autoconhecimento, criatividade e processos de mudança.',
    ativo: true,
    disponibilidade: [
      { id: 'd-062-1', dia_semana: 1, hora_inicio: '14:00', hora_fim: '20:00' },
      { id: 'd-062-2', dia_semana: 3, hora_inicio: '14:00', hora_fim: '20:00' },
    ],
    created_at: '2025-04-06T14:00:00Z',
  },
  {
    id: 'prof-063',
    nome: 'Dr. Thales Monteiro Cruz',
    especialidade: 'Psicologia',
    crm: 'CRP/RJ 05/198765',
    preco_consulta: 240,
    descricao: 'Psicólogo com foco em EMDR e terapia de trauma. Atendimento de estresse pós-traumático e fobias específicas.',
    ativo: true,
    disponibilidade: [
      { id: 'd-063-1', dia_semana: 2, hora_inicio: '09:00', hora_fim: '18:00' },
      { id: 'd-063-2', dia_semana: 4, hora_inicio: '09:00', hora_fim: '18:00' },
    ],
    created_at: '2025-04-02T09:00:00Z',
  },
  // Clínica Geral +2
  {
    id: 'prof-064',
    nome: 'Dra. Carla Beatriz Sousa',
    especialidade: 'Clínica Geral',
    crm: 'CRM/PR 187654',
    preco_consulta: 170,
    descricao: 'Clínica geral com formação em acupuntura médica e medicina integrativa. Check-ups com visão holística.',
    ativo: true,
    disponibilidade: [
      { id: 'd-064-1', dia_semana: 1, hora_inicio: '08:00', hora_fim: '14:00' },
      { id: 'd-064-2', dia_semana: 3, hora_inicio: '08:00', hora_fim: '14:00' },
      { id: 'd-064-3', dia_semana: 5, hora_inicio: '08:00', hora_fim: '12:00' },
    ],
    created_at: '2025-04-07T08:00:00Z',
  },
  {
    id: 'prof-065',
    nome: 'Dr. Leonardo Farias Braga',
    especialidade: 'Clínica Geral',
    crm: 'CRM/CE 176321',
    preco_consulta: 150,
    descricao: 'Clínico geral com experiência em saúde ocupacional e medicina do trabalho. Exames admissionais e periódicos.',
    ativo: true,
    disponibilidade: [
      { id: 'd-065-1', dia_semana: 2, hora_inicio: '07:00', hora_fim: '15:00' },
      { id: 'd-065-2', dia_semana: 4, hora_inicio: '07:00', hora_fim: '15:00' },
    ],
    created_at: '2025-04-03T07:00:00Z',
  },
  // Pediatria +2
  {
    id: 'prof-066',
    nome: 'Dra. Fernanda Lopes Araujo',
    especialidade: 'Pediatria',
    crm: 'CRM/SP 210987',
    preco_consulta: 270,
    descricao: 'Pediatra com foco em pneumologia pediátrica. Asma, bronquite e infecções respiratórias de repetição em crianças.',
    ativo: true,
    disponibilidade: [
      { id: 'd-066-1', dia_semana: 1, hora_inicio: '08:00', hora_fim: '14:00' },
      { id: 'd-066-2', dia_semana: 4, hora_inicio: '08:00', hora_fim: '14:00' },
    ],
    created_at: '2025-04-08T08:00:00Z',
  },
  {
    id: 'prof-067',
    nome: 'Dr. Guilherme Neves Costa',
    especialidade: 'Pediatria',
    crm: 'CRM/DF 198654',
    preco_consulta: 240,
    descricao: 'Pediatra com subespecialização em endocrinologia pediátrica. Crescimento, puberdade e diabetes infantil.',
    ativo: true,
    disponibilidade: [
      { id: 'd-067-1', dia_semana: 3, hora_inicio: '09:00', hora_fim: '15:00' },
      { id: 'd-067-2', dia_semana: 5, hora_inicio: '09:00', hora_fim: '15:00' },
    ],
    created_at: '2025-04-05T09:00:00Z',
  },
];

// =====================================================
// PACIENTES MOCKADOS (para selecao no encaminhamento)
// =====================================================

export const MOCK_PACIENTES: PacienteMock[] = [
  { id: 'pac-001', nome: 'João Pedro Alves', email: 'joao.alves@email.com', telefone: '(11) 98765-4321' },
  { id: 'pac-002', nome: 'Maria Eduarda Santos', email: 'maria.santos@email.com', telefone: '(21) 97654-3210' },
  { id: 'pac-003', nome: 'Carlos Alberto Menezes', email: 'carlos.menezes@email.com', telefone: '(31) 96543-2109' },
  { id: 'pac-004', nome: 'Ana Beatriz Costa', email: 'ana.costa@email.com', telefone: '(41) 95432-1098' },
  { id: 'pac-005', nome: 'Pedro Henrique Lima', email: 'pedro.lima@email.com', telefone: '(51) 94321-0987' },
  { id: 'pac-006', nome: 'Larissa Ferreira Dias', email: 'larissa.dias@email.com', telefone: '(61) 93210-9876' },
  { id: 'pac-007', nome: 'Roberto Silva Neto', email: 'roberto.neto@email.com', telefone: '(71) 92109-8765' },
  { id: 'pac-008', nome: 'Gabriela Moura Pinto', email: 'gabriela.pinto@email.com', telefone: '(81) 91098-7654' },
  { id: 'pac-009', nome: 'Fernando Gomes Ribeiro', email: 'fernando.ribeiro@email.com', telefone: '(85) 90987-6543' },
  { id: 'pac-010', nome: 'Camila Rodrigues Souza', email: 'camila.souza@email.com', telefone: '(91) 89876-5432' },
];

// =====================================================
// ENCAMINHAMENTOS MOCKADOS
// =====================================================

export const MOCK_ENCAMINHAMENTOS: Encaminhamento[] = [
  {
    id: 'enc-001',
    profissional: MOCK_PROFISSIONAIS[0], // Dra. Mariana - Psiquiatria
    paciente: MOCK_PACIENTES[0],
    medico_origem: { id: 'med-current', nome: 'Dr. Você (Usuário Logado)' },
    motivo: 'Paciente apresenta quadro de ansiedade severa com episódios de pânico. Necessita avaliação psiquiátrica para possível prescrição medicamentosa.',
    observacoes: 'Paciente já em acompanhamento psicológico há 3 meses sem melhora significativa.',
    status: 'pendente',
    created_at: '2026-04-10T09:00:00Z',
  },
  {
    id: 'enc-002',
    profissional: MOCK_PROFISSIONAIS[1], // Dr. Rafael - Cardiologia
    paciente: MOCK_PACIENTES[1],
    medico_origem: { id: 'med-current', nome: 'Dr. Você (Usuário Logado)' },
    motivo: 'Paciente com hipertensão de difícil controle. Solicito avaliação cardiológica completa com ecocardiograma.',
    status: 'aceito',
    created_at: '2026-04-05T14:30:00Z',
  },
  {
    id: 'enc-003',
    profissional: MOCK_PROFISSIONAIS[2], // Dra. Camila - Neurologia
    paciente: MOCK_PACIENTES[2],
    medico_origem: { id: 'med-current', nome: 'Dr. Você (Usuário Logado)' },
    motivo: 'Cefaleia crônica refratária a tratamento convencional. Solicito avaliação neurológica.',
    status: 'concluido',
    created_at: '2026-03-20T11:00:00Z',
  },
  {
    id: 'enc-004',
    profissional: MOCK_PROFISSIONAIS[3], // Dr. Lucas - Ortopedia
    paciente: MOCK_PACIENTES[3],
    medico_origem: { id: 'med-current', nome: 'Dr. Você (Usuário Logado)' },
    motivo: 'Dor no joelho direito há 2 meses após atividade esportiva. Suspeita de lesão meniscal.',
    status: 'recusado',
    created_at: '2026-04-01T16:00:00Z',
  },
  {
    id: 'enc-005',
    profissional: MOCK_PROFISSIONAIS[4], // Dra. Isabela - Dermatologia
    paciente: MOCK_PACIENTES[4],
    medico_origem: { id: 'med-current', nome: 'Dr. Você (Usuário Logado)' },
    motivo: 'Lesão cutânea suspeita em antebraço esquerdo. Necessita avaliação dermatológica com dermatoscopia.',
    status: 'cancelado',
    created_at: '2026-03-28T10:00:00Z',
  },
  // Encaminhamentos RECEBIDOS (de outros médicos para "você")
  {
    id: 'enc-006',
    profissional: MOCK_PROFISSIONAIS[9], // Dr. Gustavo - Clínica Geral (simula "você")
    paciente: MOCK_PACIENTES[5],
    medico_origem: { id: 'med-ext-001', nome: 'Dra. Carolina Andrade' },
    motivo: 'Paciente necessita avaliação clínica geral para check-up completo antes de cirurgia eletiva.',
    status: 'pendente',
    created_at: '2026-04-12T08:00:00Z',
    consulta_id: 'c1',
  },
  {
    id: 'enc-007',
    profissional: MOCK_PROFISSIONAIS[9],
    paciente: MOCK_PACIENTES[6],
    medico_origem: { id: 'med-ext-002', nome: 'Dr. Paulo Ricardo Souza' },
    motivo: 'Paciente com queixas difusas, solicito avaliação geral para investigação diagnóstica.',
    observacoes: 'Exames laboratoriais recentes em anexo no prontuário.',
    status: 'aceito',
    created_at: '2026-04-08T15:00:00Z',
  },
  {
    id: 'enc-008',
    profissional: MOCK_PROFISSIONAIS[9],
    paciente: MOCK_PACIENTES[7],
    medico_origem: { id: 'med-ext-003', nome: 'Dra. Letícia Borges' },
    motivo: 'Acompanhamento pós-alta hospitalar. Paciente necessita reavaliação em 7 dias.',
    status: 'concluido',
    created_at: '2026-03-25T09:30:00Z',
  },
  {
    id: 'enc-009',
    profissional: MOCK_PROFISSIONAIS[9],
    paciente: MOCK_PACIENTES[8],
    medico_origem: { id: 'med-ext-004', nome: 'Dr. Vinícius Teixeira' },
    motivo: 'Segunda opinião clínica para paciente com fadiga crônica e perda de peso inexplicada.',
    status: 'pendente',
    created_at: '2026-04-11T17:00:00Z',
    consulta_id: 'c1',
  },
  {
    id: 'enc-010',
    profissional: MOCK_PROFISSIONAIS[9],
    paciente: MOCK_PACIENTES[9],
    medico_origem: { id: 'med-ext-005', nome: 'Dra. Simone Carvalho' },
    motivo: 'Paciente gestante com comorbidades clínicas. Solicito avaliação para liberação obstétrica.',
    status: 'aceito',
    created_at: '2026-04-06T13:00:00Z',
  },
  {
    id: 'enc-011',
    profissional: MOCK_PROFISSIONAIS[9],
    paciente: MOCK_PACIENTES[0],
    medico_origem: { id: 'med-ext-006', nome: 'Dr. Felipe Andrade' },
    motivo: 'Paciente em pós-operatório de cirurgia bariátrica necessita acompanhamento nutricional e clínico integrado.',
    observacoes: 'Cirurgia realizada há 90 dias. Perda de 18kg.',
    status: 'aceito',
    created_at: '2026-04-09T10:00:00Z',
  },
  {
    id: 'enc-012',
    profissional: MOCK_PROFISSIONAIS[9],
    paciente: MOCK_PACIENTES[3],
    medico_origem: { id: 'med-ext-007', nome: 'Dra. Juliana Prado' },
    motivo: 'Paciente com síndrome metabólica necessita abordagem integrada para mudança de estilo de vida.',
    status: 'aceito',
    created_at: '2026-04-07T14:00:00Z',
  },
];

// =====================================================
// HELPERS
// =====================================================

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export function getDiaSemanaLabel(dia: number): string {
  return DIAS_SEMANA[dia] || '';
}

export function getDiaSemanaFullLabel(dia: number): string {
  const full = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  return full[dia] || '';
}

export function formatPreco(valor: number): string {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function getDisponibilidadeResumo(disponibilidade: Disponibilidade[]): string {
  if (!disponibilidade.length) return 'Sem horários disponíveis';

  const dias = [...new Set(disponibilidade.map(d => d.dia_semana))].sort();
  const diasLabels = dias.map(d => DIAS_SEMANA[d]);

  const horaMin = disponibilidade.reduce((min, d) => d.hora_inicio < min ? d.hora_inicio : min, '23:59');
  const horaMax = disponibilidade.reduce((max, d) => d.hora_fim > max ? d.hora_fim : max, '00:00');

  return `${diasLabels.join(', ')} · ${horaMin}-${horaMax}`;
}

export function getAvatarColor(nome: string): string {
  const colors = ['#1B4266', '#0d9488', '#7c3aed', '#d97706', '#059669', '#e11d48'];
  let hash = 0;
  for (let i = 0; i < nome.length; i++) {
    hash = nome.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

export function getInitials(nome: string): string {
  const parts = nome.replace(/^(Dr\.|Dra\.|Dr|Dra)\s*/i, '').trim().split(' ');
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return parts[0]?.substring(0, 2).toUpperCase() || '??';
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}
