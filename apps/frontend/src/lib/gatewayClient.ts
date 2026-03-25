/**
 * Gateway HTTP Client - MOCK MODE
 * Returns fictional data for all endpoints with correct response shapes.
 */

export type GatewayResponse<T = any> =
  | (T & { success: true; error?: never; status: number })
  | { success: false; error: string; data?: any; status: number };

const today = new Date();
const todayStr = today.toISOString().split('T')[0];

function daysAgo(n: number) {
  const d = new Date(today);
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

function daysAgoStr(n: number) {
  const d = new Date(today);
  d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0];
}

// ─── MOCK DATA ───────────────────────────────────────────────

const MOCK_PATIENTS = [
  { id: 'p1', doctor_id: 'mock-medico-1', name: 'Joao Silva', email: 'joao@email.com', phone: '(11) 99999-0001', city: 'Sao Paulo', state: 'SP', birth_date: '1985-03-15', gender: 'M' as const, cpf: '123.456.789-00', address: 'Rua das Flores 123', status: 'active' as const, created_at: daysAgo(60), updated_at: daysAgo(2), profile_pic: null, anamnese: { status: 'preenchida' }, user_auth: null, user_status: 'active' as const, emergency_contact: 'Maria Silva', emergency_phone: '(11) 98888-0001', medical_history: 'Hipertensao controlada', allergies: 'Dipirona', current_medications: 'Losartana 50mg' },
  { id: 'p2', doctor_id: 'mock-medico-1', name: 'Maria Santos', email: 'maria@email.com', phone: '(21) 99999-0002', city: 'Rio de Janeiro', state: 'RJ', birth_date: '1990-07-22', gender: 'F' as const, cpf: '987.654.321-00', address: 'Av. Copacabana 456', status: 'active' as const, created_at: daysAgo(45), updated_at: daysAgo(1), profile_pic: null, anamnese: { status: 'preenchida' }, user_auth: null, user_status: 'active' as const, emergency_contact: 'Jose Santos', emergency_phone: '(21) 98888-0002', medical_history: 'Sem historico relevante', allergies: 'Nenhuma', current_medications: 'Nenhum' },
  { id: 'p3', doctor_id: 'mock-medico-1', name: 'Pedro Oliveira', email: 'pedro@email.com', phone: '(31) 99999-0003', city: 'Belo Horizonte', state: 'MG', birth_date: '1978-11-08', gender: 'M' as const, cpf: '456.789.123-00', address: 'Rua Minas 789', status: 'active' as const, created_at: daysAgo(30), updated_at: daysAgo(5), profile_pic: null, anamnese: { status: 'pendente' }, user_auth: null, user_status: 'active' as const, emergency_contact: 'Ana Oliveira', emergency_phone: '(31) 98888-0003', medical_history: 'Diabetes tipo 2', allergies: 'Penicilina', current_medications: 'Metformina 850mg' },
  { id: 'p4', doctor_id: 'mock-medico-1', name: 'Ana Costa', email: 'ana@email.com', phone: '(21) 99999-0004', city: 'Rio de Janeiro', state: 'RJ', birth_date: '1995-01-30', gender: 'F' as const, cpf: '321.654.987-00', address: 'Rua Ipanema 321', status: 'active' as const, created_at: daysAgo(20), updated_at: daysAgo(0), profile_pic: null, anamnese: { status: 'preenchida' }, user_auth: null, user_status: 'active' as const, emergency_contact: 'Carlos Costa', emergency_phone: '(21) 98888-0004', medical_history: 'Ansiedade', allergies: 'Nenhuma', current_medications: 'Nenhum' },
  { id: 'p5', doctor_id: 'mock-medico-1', name: 'Carlos Lima', email: 'carlos@email.com', phone: '(11) 99999-0005', city: 'Sao Paulo', state: 'SP', birth_date: '1982-06-14', gender: 'M' as const, cpf: '654.321.987-00', address: 'Av. Paulista 1000', status: 'active' as const, created_at: daysAgo(10), updated_at: daysAgo(3), profile_pic: null, anamnese: { status: 'preenchida' }, user_auth: null, user_status: 'active' as const, emergency_contact: 'Lucia Lima', emergency_phone: '(11) 98888-0005', medical_history: 'Colesterol alto', allergies: 'Nenhuma', current_medications: 'Sinvastatina 20mg' },
  { id: 'p6', doctor_id: 'mock-medico-1', name: 'Fernanda Souza', email: 'fernanda@email.com', phone: '(41) 99999-0006', city: 'Curitiba', state: 'PR', birth_date: '1988-09-05', gender: 'F' as const, cpf: '789.123.456-00', address: 'Rua XV de Novembro 500', status: 'inactive' as const, created_at: daysAgo(90), updated_at: daysAgo(30), profile_pic: null, anamnese: { status: 'pendente' }, user_auth: null, user_status: 'inactive' as const, emergency_contact: 'Roberto Souza', emergency_phone: '(41) 98888-0006', medical_history: 'Nenhum', allergies: 'Latex', current_medications: 'Nenhum' },
];

const MOCK_CONSULTATIONS = [
  { id: 'c1', doctor_id: 'mock-medico-1', patient_id: 'p1', patient_name: 'Joao Silva', patient_context: '', consultation_type: 'PRESENCIAL', status: 'COMPLETED', from: 'localhost', etapa: 'COMPLETED', solucao_etapa: 'COMPLETED', duration: 1200, recording_url: null, notes: 'Consulta de rotina', diagnosis: 'Pressao estavel', treatment: 'Manter medicacao', prescription: 'Losartana 50mg', next_appointment: daysAgo(-30), consulta_inicio: daysAgo(0), consulta_fim: daysAgo(0), created_at: daysAgo(0), updated_at: daysAgo(0), patients: { id: 'p1', name: 'Joao Silva', email: 'joao@email.com', phone: '(11) 99999-0001', profile_pic: null }, transcription: { id: 't1', raw_text: 'Paciente relata estar bem...', summary: 'Consulta de acompanhamento. Pressao arterial estavel.', key_points: 'PA 120/80, sem queixas', diagnosis: 'Hipertensao controlada', treatment: 'Manter Losartana 50mg', observations: 'Retorno em 30 dias', confidence: 0.95, processing_time: 12, language: 'pt-BR', model_used: 'mock', created_at: daysAgo(0) }, audioFiles: [], documents: [] },
  { id: 'c2', doctor_id: 'mock-medico-1', patient_id: 'p2', patient_name: 'Maria Santos', patient_context: '', consultation_type: 'TELEMEDICINA', status: 'COMPLETED', from: 'localhost', etapa: 'COMPLETED', solucao_etapa: 'COMPLETED', duration: 900, recording_url: null, notes: 'Primeira consulta', diagnosis: 'Saudavel', treatment: 'Orientacoes gerais', prescription: null, next_appointment: daysAgo(-60), consulta_inicio: daysAgo(1), consulta_fim: daysAgo(1), created_at: daysAgo(1), updated_at: daysAgo(1), patients: { id: 'p2', name: 'Maria Santos', email: 'maria@email.com', phone: '(21) 99999-0002', profile_pic: null }, transcription: { id: 't2', raw_text: 'Paciente em primeira consulta...', summary: 'Paciente saudavel, orientacoes preventivas.', key_points: 'Exames normais', diagnosis: 'Check-up normal', treatment: 'Atividade fisica regular', observations: '', confidence: 0.92, processing_time: 10, language: 'pt-BR', model_used: 'mock', created_at: daysAgo(1) }, audioFiles: [], documents: [] },
  { id: 'c3', doctor_id: 'mock-medico-1', patient_id: 'p3', patient_name: 'Pedro Oliveira', patient_context: '', consultation_type: 'PRESENCIAL', status: 'COMPLETED', from: 'localhost', etapa: 'COMPLETED', solucao_etapa: 'COMPLETED', duration: 1500, recording_url: null, notes: 'Acompanhamento diabetes', diagnosis: 'Glicemia estavel', treatment: 'Manter dieta e medicacao', prescription: 'Metformina 850mg', next_appointment: daysAgo(-15), consulta_inicio: daysAgo(2), consulta_fim: daysAgo(2), created_at: daysAgo(2), updated_at: daysAgo(2), patients: { id: 'p3', name: 'Pedro Oliveira', email: 'pedro@email.com', phone: '(31) 99999-0003', profile_pic: null }, transcription: null, audioFiles: [], documents: [] },
  { id: 'c4', doctor_id: 'mock-medico-1', patient_id: 'p4', patient_name: 'Ana Costa', patient_context: '', consultation_type: 'TELEMEDICINA', status: 'CREATED', from: 'localhost', etapa: 'NOVA', solucao_etapa: null, duration: 0, recording_url: null, notes: '', diagnosis: '', treatment: '', prescription: null, next_appointment: null, consulta_inicio: daysAgo(0), consulta_fim: null, created_at: daysAgo(0), updated_at: daysAgo(0), patients: { id: 'p4', name: 'Ana Costa', email: 'ana@email.com', phone: '(21) 99999-0004', profile_pic: null }, transcription: null, audioFiles: [], documents: [] },
  { id: 'c5', doctor_id: 'mock-medico-1', patient_id: 'p5', patient_name: 'Carlos Lima', patient_context: '', consultation_type: 'PRESENCIAL', status: 'COMPLETED', from: 'localhost', etapa: 'COMPLETED', solucao_etapa: 'COMPLETED', duration: 1100, recording_url: null, notes: 'Retorno', diagnosis: 'Colesterol melhorou', treatment: 'Manter medicacao', prescription: 'Sinvastatina 20mg', next_appointment: daysAgo(-45), consulta_inicio: daysAgo(5), consulta_fim: daysAgo(5), created_at: daysAgo(5), updated_at: daysAgo(5), patients: { id: 'p5', name: 'Carlos Lima', email: 'carlos@email.com', phone: '(11) 99999-0005', profile_pic: null }, transcription: null, audioFiles: [], documents: [] },
  { id: 'c6', doctor_id: 'mock-medico-1', patient_id: 'p1', patient_name: 'Joao Silva', patient_context: '', consultation_type: 'TELEMEDICINA', status: 'COMPLETED', from: 'localhost', etapa: 'COMPLETED', solucao_etapa: 'COMPLETED', duration: 800, recording_url: null, notes: 'Teleconsulta de acompanhamento', diagnosis: 'Estavel', treatment: 'Manter tratamento', prescription: null, next_appointment: null, consulta_inicio: daysAgo(10), consulta_fim: daysAgo(10), created_at: daysAgo(10), updated_at: daysAgo(10), patients: { id: 'p1', name: 'Joao Silva', email: 'joao@email.com', phone: '(11) 99999-0001', profile_pic: null }, transcription: null, audioFiles: [], documents: [] },
];

const MOCK_DASHBOARD = {
  medico: { id: 'mock-medico-1', name: 'Dr. Demo', specialty: 'Clinico Geral', crm: '123456-SP', subscription_type: 'PRO' },
  estatisticas: { totalPacientes: 42, consultasHoje: 5, consultasConcluidasMes: 38, duracaoMediaSegundos: 1200, duracaoMediaPresencialSegundos: 1500, duracaoMediaTelemedicinaSegundos: 900, taxaSucesso: 92, variacaoPacientes: 12, variacaoConsultas: 8 },
  distribuicoes: { porStatus: { CREATED: 3, COMPLETED: 38, PROCESSING: 2 }, porAndamento: { NOVA: 20, RETORNO: 18, CANCELADO: 5 }, concluidosPorAndamento: { NOVA: 18, RETORNO: 15 }, porTipo: { PRESENCIAL: 22, TELEMEDICINA: 21 } },
  atividades: {
    ultimasConsultas: MOCK_CONSULTATIONS.slice(0, 4).map(c => ({ id: c.id, patient_name: c.patient_name, consultation_type: c.consultation_type, status: c.status, duration: c.duration, created_at: c.created_at, patients: c.patients })),
    proximasConsultas: [
      { id: 'c-next1', patient_name: 'Carlos Lima', consultation_type: 'PRESENCIAL', created_at: daysAgo(-1), patients: { name: 'Carlos Lima', email: 'carlos@email.com' } },
      { id: 'c-next2', patient_name: 'Fernanda Souza', consultation_type: 'TELEMEDICINA', created_at: daysAgo(-2), patients: { name: 'Fernanda Souza', email: 'fernanda@email.com' } },
    ],
  },
  graficos: {
    consultasPorDia: Array.from({ length: 30 }, (_, i) => ({ date: daysAgoStr(29 - i), total: Math.floor(Math.random() * 5) + 1, presencial: Math.floor(Math.random() * 3) + 1, telemedicina: Math.floor(Math.random() * 3), concluidas: Math.floor(Math.random() * 4) + 1 })),
    atendimentosSemanaAtual: Array.from({ length: 7 }, (_, i) => ({ date: daysAgoStr(6 - i), total: Math.floor(Math.random() * 5) + 1, presencial: Math.floor(Math.random() * 3) + 1, telemedicina: Math.floor(Math.random() * 3), concluidas: Math.floor(Math.random() * 4) + 1 })),
  },
};

const MOCK_AGENDA_ITEMS = [
  { id: 'c1', patient: 'Joao Silva', patient_id: 'p1', consultation_type: 'PRESENCIAL' as const, status: 'COMPLETED', duration: 1200, created_at: daysAgo(0), consulta_inicio: daysAgo(0) },
  { id: 'c2', patient: 'Maria Santos', patient_id: 'p2', consultation_type: 'TELEMEDICINA' as const, status: 'COMPLETED', duration: 900, created_at: daysAgo(1), consulta_inicio: daysAgo(1) },
  { id: 'c4', patient: 'Ana Costa', patient_id: 'p4', consultation_type: 'TELEMEDICINA' as const, status: 'CREATED', duration: null, created_at: daysAgo(0), consulta_inicio: daysAgo(-1) },
  { id: 'c-ag1', patient: 'Carlos Lima', patient_id: 'p5', consultation_type: 'PRESENCIAL' as const, status: 'CREATED', duration: null, created_at: daysAgo(-1), consulta_inicio: daysAgo(-1) },
  { id: 'c-ag2', patient: 'Fernanda Souza', patient_id: 'p6', consultation_type: 'TELEMEDICINA' as const, status: 'CREATED', duration: null, created_at: daysAgo(-2), consulta_inicio: daysAgo(-2) },
];

const MOCK_ADMIN_DASHBOARD = {
  estatisticas: { totalConsultas: 156, totalPacientes: 89, tempoMedioMinutos: 22, taxaNoShow: '5.2', variacaoConsultas: 12, variacaoPacientes: 8 },
  graficos: {
    consultasPorDia: Array.from({ length: 14 }, (_, i) => ({ data: daysAgoStr(13 - i), presencial: Math.floor(Math.random() * 8) + 2, telemedicina: Math.floor(Math.random() * 6) + 1 })),
    consultasPorProfissional: [{ nome: 'Dr. Demo', count: 42 }, { nome: 'Dra. Ana', count: 35 }, { nome: 'Dr. Carlos', count: 28 }],
    statusCount: { COMPLETED: 120, CREATED: 15, PROCESSING: 8, CANCELLED: 13 },
    etapaCount: { NOVA: 60, RETORNO: 50, CANCELADO: 13 },
  },
  consultasAtivas: [{ id: 'ca1', medico: 'Dr. Demo', tipo: 'PRESENCIAL', paciente: 'Joao Silva', inicio: daysAgo(0), duracao: 15, sala: 'sala-1' }],
  proximasConsultas: [{ id: 'cp1', paciente: 'Carlos Lima', tipo: 'PRESENCIAL', horario: '14:00', iniciais: 'CL' }, { id: 'cp2', paciente: 'Fernanda Souza', tipo: 'TELEMEDICINA', horario: '15:30', iniciais: 'FS' }],
  consultasCalendario: { [todayStr]: { agendadas: [{ id: 'cal1', paciente: 'Ana Costa', medico: 'Dr. Demo', tipo: 'TELEMEDICINA', horario: '10:00', data: todayStr }], canceladas: [] } },
};

const MOCK_ADMIN_CONSULTATIONS = [
  { id: 'c1', doctor_id: 'mock-medico-1', patient_id: 'p1', status: 'COMPLETED', consulta_inicio: daysAgo(0), patient_name: 'Joao Silva', consultation_type: 'PRESENCIAL', created_at: daysAgo(0), medico_email: 'demo@autonhealth.com', medico_name: 'Dr. Demo', from: 'localhost', room_id: 'room-1', session_status: 'ended' },
  { id: 'c2', doctor_id: 'mock-medico-1', patient_id: 'p2', status: 'COMPLETED', consulta_inicio: daysAgo(1), patient_name: 'Maria Santos', consultation_type: 'TELEMEDICINA', created_at: daysAgo(1), medico_email: 'demo@autonhealth.com', medico_name: 'Dr. Demo', from: 'localhost', room_id: 'room-2', session_status: 'ended' },
  { id: 'c4', doctor_id: 'mock-medico-1', patient_id: 'p4', status: 'CREATED', consulta_inicio: daysAgo(0), patient_name: 'Ana Costa', consultation_type: 'TELEMEDICINA', created_at: daysAgo(0), medico_email: 'demo@autonhealth.com', medico_name: 'Dr. Demo', from: 'localhost', room_id: 'room-4', session_status: 'active' },
];

const MOCK_PATIENT_METRICS = {
  media_sono: { score: 7.5, tempo_medio_horas: 7.2 },
  atividade_fisica: { score: 6.8, tempo_medio_horas: 4.5, intensidade_media: 6.2 },
  alimentacao: { score: 7.0, refeicoes_media: 4, agua_media_litros: 2.1 },
  equilibrio_geral: 7.1,
  total_registros: 24,
  periodo_dias: 90,
};

const MOCK_ANAMNESE = {
  nome_completo: 'Joao Silva', cpf: '123.456.789-00', email: 'joao@email.com', genero: 'Masculino',
  data_nascimento: '1985-03-15', idade: 41, tipo_saguineo: 'O+', estado_civil: 'Casado',
  profissao: 'Engenheiro', altura: '1.78', peso_atual: '82', peso_antigo: '85', peso_desejado: '78',
  objetivo_principal: 'Melhorar condicionamento fisico e controlar pressao',
  patrica_atividade_fisica: 'Sim', frequencia_deseja_treinar: '4x por semana',
  restricao_movimento: 'Nenhuma', informacoes_importantes: 'Hipertenso controlado',
  NecessidadeEnergeticaDiaria: '2200', proteinas: 'Frango, peixe, ovos',
  carboidratos: 'Arroz integral, batata doce', vegetais: 'Brocolis, espinafre, couve',
  legumes: 'Cenoura, abobrinha', leguminosas: 'Feijao, lentilha',
  gorduras: 'Azeite, abacate, castanhas', frutas: 'Banana, maca, morango',
};

const MOCK_DIAGNOSTICO = {
  hipotese_diagnostica: 'Hipertensao arterial controlada',
  diagnostico_final: 'Hipertensao arterial sistemica - CID I10',
  exames_solicitados: 'Hemograma completo, perfil lipidico, funcao renal',
  observacoes: 'Paciente em acompanhamento regular. Pressao estabilizada com medicacao.',
};

const MOCK_MENTALIDADE = {
  mentalidade_data: {
    resumo_executivo: 'Paciente apresenta bom equilibrio emocional com leve tendencia a ansiedade em situacoes de estresse profissional.',
    higiene_sono: { qualidade: 'Boa', horas_media: 7, recomendacoes: 'Manter rotina de sono regular' },
    padrao_01: { titulo: 'Gestao do Estresse', descricao: 'Tecnicas de respiracao e mindfulness', nivel: 'Moderado' },
    padrao_02: { titulo: 'Resiliencia Emocional', descricao: 'Boa capacidade de adaptacao', nivel: 'Alto' },
  },
};

const MOCK_SUPLEMENTACAO = {
  suplementacao_data: {
    suplementos: [
      { nome: 'Vitamina D3', objetivo: 'Saude ossea e imunidade', dosagem: '2000 UI/dia', horario: 'Manha com cafe', inicio: todayStr, termino: '' },
      { nome: 'Omega 3', objetivo: 'Saude cardiovascular', dosagem: '1g/dia', horario: 'Almoco', inicio: todayStr, termino: '' },
      { nome: 'Magnesio', objetivo: 'Relaxamento muscular e sono', dosagem: '400mg/dia', horario: 'Noite', inicio: todayStr, termino: '' },
    ],
    fitoterapicos: [{ nome: 'Valeriana', objetivo: 'Melhora do sono', dosagem: '300mg', horario: 'Noite', inicio: todayStr, termino: '' }],
    homeopatia: [],
    florais_bach: [],
  },
};

const MOCK_ALIMENTACAO = {
  alimentacao_data: {
    cafe_da_manha: [{ alimento: 'Ovos mexidos', quantidade: '2 unidades', observacao: '' }, { alimento: 'Pao integral', quantidade: '2 fatias', observacao: '' }, { alimento: 'Cafe sem acucar', quantidade: '1 xicara', observacao: '' }],
    almoco: [{ alimento: 'Arroz integral', quantidade: '4 colheres', observacao: '' }, { alimento: 'Feijao', quantidade: '2 conchas', observacao: '' }, { alimento: 'Frango grelhado', quantidade: '150g', observacao: '' }, { alimento: 'Salada verde', quantidade: 'a vontade', observacao: '' }],
    cafe_da_tarde: [{ alimento: 'Frutas', quantidade: '1 porcao', observacao: 'Banana ou maca' }, { alimento: 'Castanhas', quantidade: '30g', observacao: '' }],
    jantar: [{ alimento: 'Sopa de legumes', quantidade: '1 prato', observacao: '' }, { alimento: 'Peixe grelhado', quantidade: '120g', observacao: '' }],
  },
};

const MOCK_ATIVIDADE_FISICA = {
  atividade_fisica_data: [
    { id: 'ex1', consulta_id: 'c1', paciente_id: 'p1', user_id: 'mock-medico-1', thread_id: null, tipo_treino: 'Musculacao', grupo_muscular: 'Peito e Triceps', nome_exercicio: 'Supino reto', series: '4', repeticoes: '12', descanso: '60s', observacoes: 'Aumentar carga progressivamente', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: '', nome_treino: 'Treino A', created_at: daysAgo(0) },
    { id: 'ex2', consulta_id: 'c1', paciente_id: 'p1', user_id: 'mock-medico-1', thread_id: null, tipo_treino: 'Musculacao', grupo_muscular: 'Costas e Biceps', nome_exercicio: 'Remada curvada', series: '4', repeticoes: '10', descanso: '60s', observacoes: '', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: '', nome_treino: 'Treino B', created_at: daysAgo(0) },
    { id: 'ex3', consulta_id: 'c1', paciente_id: 'p1', user_id: 'mock-medico-1', thread_id: null, tipo_treino: 'Aerobico', grupo_muscular: 'Cardio', nome_exercicio: 'Caminhada', series: '1', repeticoes: '30min', descanso: '-', observacoes: 'Manter frequencia cardiaca entre 120-140bpm', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: 'Monitorar pressao antes e apos', nome_treino: 'Cardio', created_at: daysAgo(0) },
  ],
};

const MOCK_SINTESE = {
  sintese: 'Paciente hipertenso controlado, com boa adesao ao tratamento. Apresenta melhora nos indicadores de saude.',
  recomendacoes: 'Manter medicacao atual. Reforcar atividade fisica regular e dieta equilibrada.',
};

// ─── ENDPOINT MATCHER ────────────────────────────────────────

function matchEndpoint(endpoint: string, method: string): any {
  // Strip leading slashes and query string for matching
  const [path] = endpoint.replace(/^\/+/, '').split('?');

  // Dashboard
  if (path === 'dashboard') return { data: MOCK_DASHBOARD };

  // Patients
  if (path === 'patients') return { patients: MOCK_PATIENTS, pagination: { page: 1, limit: 20, total: MOCK_PATIENTS.length, totalPages: 1 } };
  if (path.match(/^patients\/[^/]+\/metrics/)) return { metrics: MOCK_PATIENT_METRICS };
  if (path.match(/^patients\/[^/]+$/)) {
    const id = path.split('/')[1];
    return { patient: MOCK_PATIENTS.find(p => p.id === id) || MOCK_PATIENTS[0] };
  }

  // Consultations
  if (path === 'consultations') return { consultations: MOCK_CONSULTATIONS, pagination: { page: 1, limit: 20, total: MOCK_CONSULTATIONS.length, totalPages: 1 } };
  if (path.match(/^consultations\/[^/]+$/)) {
    const id = path.split('/')[1];
    const c = MOCK_CONSULTATIONS.find(x => x.id === id) || MOCK_CONSULTATIONS[0];
    return { data: { consultation: c }, consultation: c };
  }

  // Anamnese
  if (path.match(/^anamnese\/anamnese-inicial/)) return { anamnese: MOCK_ANAMNESE, emailLocked: false };
  if (path.match(/^anamnese\//)) return { data: { status: 'completed' } };
  if (path.match(/^cadastro-anamnese\//)) return { cadastro: MOCK_ANAMNESE };

  // Solutions
  if (path.match(/^solucao-mentalidade\//)) return MOCK_MENTALIDADE;
  if (path.match(/^solucao-suplementacao\//)) return MOCK_SUPLEMENTACAO;
  if (path.match(/^alimentacao\//)) return MOCK_ALIMENTACAO;
  if (path.match(/^atividade-fisica\//)) return MOCK_ATIVIDADE_FISICA;
  if (path.match(/^lista-exercicios-fisicos/)) return { exercicios: [{ nome: 'Supino reto' }, { nome: 'Agachamento' }, { nome: 'Remada curvada' }, { nome: 'Desenvolvimento' }, { nome: 'Leg press' }] };

  // Diagnostico
  if (path.match(/^diagnostico\//)) return MOCK_DIAGNOSTICO;

  // Sintese
  if (path.match(/^sintese-analitica\//)) return MOCK_SINTESE;

  // Exames
  if (path.match(/^exames\//)) return { data: [] };

  // Agenda
  if (path === 'agenda' || path.startsWith('agenda?')) return { items: MOCK_AGENDA_ITEMS };

  // Admin
  if (path === 'admin/dashboard' || path.startsWith('admin/dashboard?')) return MOCK_ADMIN_DASHBOARD;
  if (path === 'admin/consultations') return { consultations: MOCK_ADMIN_CONSULTATIONS };
  if (path.match(/^admin\/consultations\/terminate-room/)) return {};

  // Active consultation
  if (path.match(/^active-consultation/)) return { data: null };

  // Medico / Doctor info
  if (path.match(/^medico|^doctor/)) return { data: MOCK_DASHBOARD.medico };

  // Google Calendar
  if (path.match(/^api\/auth\/google-calendar\/status/)) return { connected: false, email: '' };
  if (path.match(/^api\/auth\/google-calendar\/authorize/)) return { authUrl: '#' };
  if (path.match(/^api\/auth\/google-calendar\/disconnect/)) return {};

  // Health
  if (path === 'health') return { status: 'ok' };

  // AI edit / webhooks - just acknowledge
  if (path.match(/^ai\/|^webhook/)) return {};

  // Clinic registry
  if (path.match(/^api\/clinic/)) return { doctor: { name: 'Novo Medico' } };

  // Default: return empty success
  return { data: null };
}

// ─── MOCK REQUEST ────────────────────────────────────────────

function mockResponse<T>(data: T): GatewayResponse<T> {
  return { success: true, status: 200, ...data } as GatewayResponse<T>;
}

async function mockRequest<T = any>(
  method: string,
  endpoint: string,
  _options: any = {}
): Promise<GatewayResponse<T>> {
  await new Promise(r => setTimeout(r, 150));
  const data = matchEndpoint(endpoint, method);
  return mockResponse<T>(data);
}

// ─── EXPORTS ─────────────────────────────────────────────────

export const gatewayClient = {
  get: <T = any>(endpoint: string, _options?: any) => mockRequest<T>('GET', endpoint, _options),
  post: <T = any>(endpoint: string, _body?: any, _options?: any) => mockRequest<T>('POST', endpoint),
  put: <T = any>(endpoint: string, _body?: any, _options?: any) => mockRequest<T>('PUT', endpoint),
  patch: <T = any>(endpoint: string, _body?: any, _options?: any) => mockRequest<T>('PATCH', endpoint),
  delete: <T = any>(endpoint: string, _options?: any) => mockRequest<T>('DELETE', endpoint),
};

export const gatewayHelpers = {
  isConfigured: () => true,
  getBaseUrl: () => 'http://mock-gateway',
  healthCheck: async () => gatewayClient.get('/health'),
};

export default gatewayClient;
