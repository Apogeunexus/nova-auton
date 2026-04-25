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
  { id: 'p1', doctor_id: 'mock-médico-1', name: 'Joao Silva', email: 'joao@email.com', phone: '(11) 99999-0001', city: 'São Paulo', state: 'SP', birth_date: '1985-03-15', gender: 'M' as const, cpf: '123.456.789-00', address: 'Rua das Flores 123', status: 'active' as const, created_at: daysAgo(60), updated_at: daysAgo(2), profile_pic: null, anamnese: { status: 'pendente' }, user_auth: null, user_status: 'active' as const, emergency_contact: 'Maria Silva', emergency_phone: '(11) 98888-0001', medical_history: 'Hipertensao controlada', allergies: 'Dipirona', current_medications: 'Losartana 50mg' },
  { id: 'p2', doctor_id: 'mock-médico-1', name: 'Maria Santos', email: 'maria@email.com', phone: '(21) 99999-0002', city: 'Rio de Janeiro', state: 'RJ', birth_date: '1990-07-22', gender: 'F' as const, cpf: '987.654.321-00', address: 'Av. Copacabana 456', status: 'active' as const, created_at: daysAgo(45), updated_at: daysAgo(1), profile_pic: null, anamnese: { status: 'preenchida' }, user_auth: null, user_status: 'active' as const, emergency_contact: 'Jose Santos', emergency_phone: '(21) 98888-0002', medical_history: 'Sem histórico relevante', allergies: 'Nenhuma', current_medications: 'Nenhum' },
  { id: 'p3', doctor_id: 'mock-médico-1', name: 'Pedro Oliveira', email: 'pedro@email.com', phone: '(31) 99999-0003', city: 'Belo Horizonte', state: 'MG', birth_date: '1978-11-08', gender: 'M' as const, cpf: '456.789.123-00', address: 'Rua Minas 789', status: 'active' as const, created_at: daysAgo(30), updated_at: daysAgo(5), profile_pic: null, anamnese: { status: 'pendente' }, user_auth: null, user_status: 'active' as const, emergency_contact: 'Ana Oliveira', emergency_phone: '(31) 98888-0003', medical_history: 'Diabetes tipo 2', allergies: 'Penicilina', current_medications: 'Metformina 850mg' },
  { id: 'p4', doctor_id: 'mock-médico-1', name: 'Ana Costa', email: 'ana@email.com', phone: '(21) 99999-0004', city: 'Rio de Janeiro', state: 'RJ', birth_date: '1995-01-30', gender: 'F' as const, cpf: '321.654.987-00', address: 'Rua Ipanema 321', status: 'active' as const, created_at: daysAgo(20), updated_at: daysAgo(0), profile_pic: null, anamnese: { status: 'preenchida' }, user_auth: null, user_status: 'active' as const, emergency_contact: 'Carlos Costa', emergency_phone: '(21) 98888-0004', medical_history: 'Ansiedade', allergies: 'Nenhuma', current_medications: 'Nenhum' },
  { id: 'p5', doctor_id: 'mock-médico-1', name: 'Carlos Lima', email: 'carlos@email.com', phone: '(11) 99999-0005', city: 'São Paulo', state: 'SP', birth_date: '1982-06-14', gender: 'M' as const, cpf: '654.321.987-00', address: 'Av. Paulista 1000', status: 'active' as const, created_at: daysAgo(10), updated_at: daysAgo(3), profile_pic: null, anamnese: { status: 'preenchida' }, user_auth: null, user_status: 'active' as const, emergency_contact: 'Lucia Lima', emergency_phone: '(11) 98888-0005', medical_history: 'Colesterol alto', allergies: 'Nenhuma', current_medications: 'Sinvastatina 20mg' },
  { id: 'p6', doctor_id: 'mock-médico-1', name: 'Fernanda Souza', email: 'fernanda@email.com', phone: '(41) 99999-0006', city: 'Curitiba', state: 'PR', birth_date: '1988-09-05', gender: 'F' as const, cpf: '789.123.456-00', address: 'Rua XV de Novembro 500', status: 'inactive' as const, created_at: daysAgo(90), updated_at: daysAgo(30), profile_pic: null, anamnese: { status: 'pendente' }, user_auth: null, user_status: 'inactive' as const, emergency_contact: 'Roberto Souza', emergency_phone: '(41) 98888-0006', medical_history: 'Nenhum', allergies: 'Latex', current_medications: 'Nenhum' },
  { id: 'p7', doctor_id: 'mock-médico-1', name: 'Lucas Ferreira', email: 'lucas@email.com', phone: '(11) 99999-0007', city: 'São Paulo', state: 'SP', birth_date: '1992-04-18', gender: 'M' as const, cpf: '111.222.333-44', address: 'Rua Augusta 200', status: 'active' as const, created_at: daysAgo(3), updated_at: daysAgo(0), profile_pic: null, anamnese: undefined, user_auth: null, user_status: undefined, emergency_contact: 'Paula Ferreira', emergency_phone: '(11) 98888-0007', medical_history: 'Nenhum', allergies: 'Nenhuma', current_medications: 'Nenhum' },
  { id: 'p8', doctor_id: 'mock-médico-1', name: 'Beatriz Almeida', email: 'beatriz@email.com', phone: '(21) 99999-0008', city: 'Rio de Janeiro', state: 'RJ', birth_date: '1997-12-02', gender: 'F' as const, cpf: '555.666.777-88', address: 'Rua Botafogo 88', status: 'active' as const, created_at: daysAgo(2), updated_at: daysAgo(0), profile_pic: null, anamnese: undefined, user_auth: null, user_status: undefined, emergency_contact: 'Ricardo Almeida', emergency_phone: '(21) 98888-0008', medical_history: 'Asma leve', allergies: 'Poeira', current_medications: 'Nenhum' },
  { id: 'p9', doctor_id: 'mock-médico-1', name: 'Rafael Mendes', email: 'rafael@email.com', phone: '(31) 99999-0009', city: 'Belo Horizonte', state: 'MG', birth_date: '1985-08-25', gender: 'M' as const, cpf: '999.888.777-66', address: 'Av. Afonso Pena 1500', status: 'active' as const, created_at: daysAgo(1), updated_at: daysAgo(0), profile_pic: null, anamnese: undefined, user_auth: null, user_status: undefined, emergency_contact: 'Camila Mendes', emergency_phone: '(31) 98888-0009', medical_history: 'Nenhum', allergies: 'Nenhuma', current_medications: 'Nenhum' },
  // ── 100 generated patients ──
  ...(() => {
    const firstNames = ['Gabriel','Sofia','Miguel','Alice','Arthur','Helena','Bernardo','Valentina','Heitor','Laura','Davi','Isabella','Lorenzo','Manuela','Theo','Julia','Samuel','Livia','Enzo','Cecilia','Daniel','Lara','Nicolas','Mariana','Henrique','Giovanna','Matheus','Leticia','Benjamin','Isadora','Leonardo','Clara','Rafael','Luisa','Joaquim','Antonella','Guilherme','Emanuella','Gustavo','Catarina','Felipe','Lorena','Pietro','Melissa','Caio','Eloisa','Murilo','Yasmin','Vinicius','Amanda'];
    const lastNames = ['Rodrigues','Barbosa','Carvalho','Nascimento','Araujo','Martins','Pereira','Goncalves','Moreira','Ribeiro','Teixeira','Cardoso','Monteiro','Pinto','Dias','Correia','Rocha','Lopes','Vieira','Freitas','Nunes','Campos','Ramos','Sousa','Castro','Duarte','Melo','Borges','Cunha','Pires','Cavalcanti','Azevedo','Moura','Machado','Farias','Bezerra','Andrade','Reis','Braga','Nogueira','Fonseca','Brito','Medeiros','Sampaio','Dantas','Aguiar','Alencar','Barreto','Siqueira','Tavares'];
    const cities = [['São Paulo','SP'],['Rio de Janeiro','RJ'],['Belo Horizonte','MG'],['Curitiba','PR'],['Salvador','BA'],['Brasilia','DF'],['Fortaleza','CE'],['Recife','PE'],['Porto Alegre','RS'],['Goiania','GO'],['Manaus','AM'],['Florianopolis','SC'],['Campinas','SP'],['Vitoria','ES'],['Natal','RN']];
    const ddds = ['11','21','31','41','71','61','85','81','51','62','92','48','19','27','84'];
    const anamneseStates: (undefined | {status: 'preenchida'} | {status: 'pendente'})[] = [undefined, {status:'preenchida'},{status:'preenchida'},{status:'pendente'},{status:'preenchida'},undefined,{status:'preenchida'},{status:'preenchida'},{status:'pendente'},{status:'preenchida'}];
    const statuses: ('active'|'inactive')[] = ['active','active','active','active','active','active','active','active','active','inactive'];
    return Array.from({length:100},(_,i)=>{
      const n = i+10;
      const fn = firstNames[i%firstNames.length];
      const ln = lastNames[i%lastNames.length];
      const [city,state] = cities[i%cities.length];
      const ddd = ddds[i%ddds.length];
      const g = i%2===0?'M' as const:'F' as const;
      const yr = 1970+((i*7)%35);
      const mo = String(((i*3)%12)+1).padStart(2,'0');
      const dy = String(((i*5)%28)+1).padStart(2,'0');
      const st = statuses[i%statuses.length];
      const an = anamneseStates[i%anamneseStates.length];
      return {id:`p${n}`,doctor_id:'mock-médico-1',name:`${fn} ${ln}`,email:`${fn.toLowerCase()}.${ln.toLowerCase()}@email.com`,phone:`(${ddd}) 9${String(7000+i*11).padStart(4,'0')}-${String(1000+i*7).padStart(4,'0')}`,city,state,birth_date:`${yr}-${mo}-${dy}`,gender:g,cpf:`${String(100+i)}.${String(200+i)}.${String(300+i)}-${String(10+i%90).padStart(2,'0')}`,address:`Rua ${ln} ${100+i}`,status:st,created_at:daysAgo(Math.floor(i*1.5)),updated_at:daysAgo(i%5),profile_pic:null,anamnese:an,user_auth:null,user_status:st,emergency_contact:`Contato de ${fn}`,emergency_phone:`(${ddd}) 98888-${String(1000+i).padStart(4,'0')}`,medical_history:'Nenhum',allergies:'Nenhuma',current_medications:'Nenhum'};
    });
  })(),
  // ── Pacientes vindos de encaminhamentos aceitos (aba "Encaminhamentos") ──
  { id: 'enc-p-007', doctor_id: 'mock-médico-1', name: 'Roberto Silva Neto', email: 'roberto.neto@email.com', phone: '(71) 92109-8765', city: 'Salvador', state: 'BA', birth_date: '1981-05-12', gender: 'M' as const, cpf: '222.333.444-55', address: 'Rua da Encruzilhada 45', status: 'active' as const, created_at: daysAgo(6), updated_at: daysAgo(6), profile_pic: null, anamnese: { status: 'pendente' }, user_auth: null, user_status: 'active' as const, emergency_contact: 'Luiza Neto', emergency_phone: '(71) 98888-0107', medical_history: 'Encaminhado por Dr. Paulo Ricardo Souza — queixas difusas', allergies: 'Nenhuma', current_medications: 'Nenhum' },
  { id: 'enc-p-010', doctor_id: 'mock-médico-1', name: 'Camila Rodrigues Souza', email: 'camila.souza@email.com', phone: '(91) 89876-5432', city: 'Belém', state: 'PA', birth_date: '1993-10-20', gender: 'F' as const, cpf: '333.444.555-66', address: 'Av. Nazaré 220', status: 'active' as const, created_at: daysAgo(8), updated_at: daysAgo(8), profile_pic: null, anamnese: { status: 'pendente' }, user_auth: null, user_status: 'active' as const, emergency_contact: 'Rafael Souza', emergency_phone: '(91) 98888-0110', medical_history: 'Encaminhada por Dra. Simone Carvalho — gestante com comorbidades', allergies: 'Nenhuma', current_medications: 'Acido fólico' },
  { id: 'enc-p-011', doctor_id: 'mock-médico-1', name: 'João Pedro Alves', email: 'joao.alves@email.com', phone: '(11) 98765-4321', city: 'São Paulo', state: 'SP', birth_date: '1979-02-28', gender: 'M' as const, cpf: '444.555.666-77', address: 'Rua Vergueiro 1200', status: 'active' as const, created_at: daysAgo(5), updated_at: daysAgo(5), profile_pic: null, anamnese: { status: 'preenchida' }, user_auth: null, user_status: 'active' as const, emergency_contact: 'Patricia Alves', emergency_phone: '(11) 98888-0111', medical_history: 'Encaminhado por Dr. Felipe Andrade — pós-op cirurgia bariátrica (90 dias)', allergies: 'Nenhuma', current_medications: 'Multivitamínico, Vitamina B12' },
  { id: 'enc-p-012', doctor_id: 'mock-médico-1', name: 'Ana Beatriz Costa', email: 'ana.costa@email.com', phone: '(41) 95432-1098', city: 'Curitiba', state: 'PR', birth_date: '1986-07-03', gender: 'F' as const, cpf: '555.666.777-88', address: 'Rua Comendador Araújo 300', status: 'active' as const, created_at: daysAgo(7), updated_at: daysAgo(7), profile_pic: null, anamnese: { status: 'pendente' }, user_auth: null, user_status: 'active' as const, emergency_contact: 'Marcos Costa', emergency_phone: '(41) 98888-0112', medical_history: 'Encaminhada por Dra. Juliana Prado — síndrome metabólica', allergies: 'Nenhuma', current_medications: 'Metformina 500mg' },
];

const MOCK_CONSULTATIONS = [
  { id: 'c1', doctor_id: 'mock-médico-1', patient_id: 'p1', patient_name: 'Joao Silva', patient_context: '', consultation_type: 'PRESENCIAL', status: 'VALIDATION', from: 'localhost', etapa: 'ANAMNESE', solução_etapa: null, duration: 1200, recording_url: null, notes: 'Consulta de rotina', diagnosis: 'Pressao estável', treatment: 'Manter medicação', prescription: 'Losartana 50mg', next_appointment: daysAgo(-30), consulta_inicio: daysAgo(0), consulta_fim: daysAgo(0), created_at: daysAgo(0), updated_at: daysAgo(0), patients: { id: 'p1', name: 'Joao Silva', email: 'joao@email.com', phone: '(11) 99999-0001', profile_pic: null }, transcription: { id: 't1', raw_text: 'Paciente relata estar bem...', summary: 'Consulta de acompanhamento. Pressao arterial estável.', key_points: 'PA 120/80, sem queixas', diagnosis: 'Hipertensao controlada', treatment: 'Manter Losartana 50mg', observations: 'Retorno em 30 dias', confidence: 0.95, processing_time: 12, language: 'pt-BR', model_used: 'mock', created_at: daysAgo(0) }, audioFiles: [], documents: [] },
  { id: 'c2', doctor_id: 'mock-médico-1', patient_id: 'p2', patient_name: 'Maria Santos', patient_context: '', consultation_type: 'TELEMEDICINA', status: 'VALIDATION', from: 'localhost', etapa: 'ANAMNESE', solução_etapa: null, duration: 900, recording_url: null, notes: 'Primeira consulta', diagnosis: 'Saudável', treatment: 'Orientacoes gerais', prescription: null, next_appointment: daysAgo(-60), consulta_inicio: daysAgo(1), consulta_fim: daysAgo(1), created_at: daysAgo(1), updated_at: daysAgo(1), patients: { id: 'p2', name: 'Maria Santos', email: 'maria@email.com', phone: '(21) 99999-0002', profile_pic: null }, transcription: { id: 't2', raw_text: 'Paciente em primeira consulta...', summary: 'Paciente saudável, orientacoes preventivas.', key_points: 'Exames normais', diagnosis: 'Check-up normal', treatment: 'Atividade física regular', observations: '', confidence: 0.92, processing_time: 10, language: 'pt-BR', model_used: 'mock', created_at: daysAgo(1) }, audioFiles: [], documents: [] },
  { id: 'c3', doctor_id: 'mock-médico-1', patient_id: 'p3', patient_name: 'Pedro Oliveira', patient_context: '', consultation_type: 'PRESENCIAL', status: 'VALIDATION', from: 'localhost', etapa: 'ANAMNESE', solução_etapa: null, duration: 1500, recording_url: null, notes: 'Acompanhamento diabetes', diagnosis: 'Glicemia estável', treatment: 'Manter dieta e medicação', prescription: 'Metformina 850mg', next_appointment: daysAgo(-15), consulta_inicio: daysAgo(2), consulta_fim: daysAgo(2), created_at: daysAgo(2), updated_at: daysAgo(2), patients: { id: 'p3', name: 'Pedro Oliveira', email: 'pedro@email.com', phone: '(31) 99999-0003', profile_pic: null }, transcription: null, audioFiles: [], documents: [] },
  { id: 'c4', doctor_id: 'mock-médico-1', patient_id: 'p4', patient_name: 'Ana Costa', patient_context: '', consultation_type: 'TELEMEDICINA', status: 'VALIDATION', from: 'localhost', etapa: 'ANAMNESE', solução_etapa: null, duration: 0, recording_url: null, notes: '', diagnosis: '', treatment: '', prescription: null, next_appointment: null, consulta_inicio: daysAgo(0), consulta_fim: null, created_at: daysAgo(0), updated_at: daysAgo(0), patients: { id: 'p4', name: 'Ana Costa', email: 'ana@email.com', phone: '(21) 99999-0004', profile_pic: null }, transcription: null, audioFiles: [], documents: [] },
  { id: 'c5', doctor_id: 'mock-médico-1', patient_id: 'p5', patient_name: 'Carlos Lima', patient_context: '', consultation_type: 'PRESENCIAL', status: 'VALIDATION', from: 'localhost', etapa: 'ANAMNESE', solução_etapa: null, duration: 1100, recording_url: null, notes: 'Retorno', diagnosis: 'Colesterol melhorou', treatment: 'Manter medicação', prescription: 'Sinvastatina 20mg', next_appointment: daysAgo(-45), consulta_inicio: daysAgo(5), consulta_fim: daysAgo(5), created_at: daysAgo(5), updated_at: daysAgo(5), patients: { id: 'p5', name: 'Carlos Lima', email: 'carlos@email.com', phone: '(11) 99999-0005', profile_pic: null }, transcription: null, audioFiles: [], documents: [] },
  { id: 'c6', doctor_id: 'mock-médico-1', patient_id: 'p1', patient_name: 'Joao Silva', patient_context: '', consultation_type: 'TELEMEDICINA', status: 'VALIDATION', from: 'localhost', etapa: 'ANAMNESE', solução_etapa: null, duration: 800, recording_url: null, notes: 'Teleconsulta de acompanhamento', diagnosis: 'Estavel', treatment: 'Manter tratamento', prescription: null, next_appointment: null, consulta_inicio: daysAgo(10), consulta_fim: daysAgo(10), created_at: daysAgo(10), updated_at: daysAgo(10), patients: { id: 'p1', name: 'Joao Silva', email: 'joao@email.com', phone: '(11) 99999-0001', profile_pic: null }, transcription: null, audioFiles: [], documents: [] },
  // Consultas para Gabriel Rodrigues (p10) e outros pacientes gerados
  { id: 'c7', doctor_id: 'mock-médico-1', patient_id: 'p10', patient_name: 'Gabriel Rodrigues', patient_context: '', consultation_type: 'PRESENCIAL', status: 'VALIDATION', from: 'localhost', etapa: 'ANAMNESE', solução_etapa: null, duration: 1800, recording_url: null, notes: 'Primeira consulta. Paciente relata desejo de melhorar composição corporal e qualidade de vida. Apresenta sobrepeso leve (IMC 26.2). Sem comorbidades relevantes. Orientado sobre mudancas alimentares e inicio de atividade física.', diagnosis: 'Sobrepeso leve. Sem outras alteracoes.', treatment: 'Plano alimentar hipocalórico 2000kcal. Atividade física 3x/semana. Retorno em 30 dias.', prescription: null, next_appointment: daysAgo(-20), consulta_inicio: daysAgo(60), consulta_fim: daysAgo(60), created_at: daysAgo(60), updated_at: daysAgo(60), patients: { id: 'p10', name: 'Gabriel Rodrigues', email: 'gabriel.rodrigues@email.com', phone: '(11) 97000-1000', profile_pic: null }, transcription: { id: 't7', raw_text: 'Paciente Gabriel, 56 anos...', summary: 'Primeira consulta para avaliação nutricional. Sobrepeso leve, orientado plano alimentar.', key_points: 'IMC 26.2, sem comorbidades, objetivo: emagrecimento', diagnosis: 'Sobrepeso leve', treatment: 'Plano alimentar 2000kcal + exercícios', observations: 'Retorno em 30 dias para reavaliar', confidence: 0.93, processing_time: 15, language: 'pt-BR', model_used: 'mock', created_at: daysAgo(60) }, audioFiles: [], documents: [] },
  { id: 'c8', doctor_id: 'mock-médico-1', patient_id: 'p10', patient_name: 'Gabriel Rodrigues', patient_context: '', consultation_type: 'TELEMEDICINA', status: 'VALIDATION', from: 'localhost', etapa: 'ANAMNESE', solução_etapa: null, duration: 1200, recording_url: null, notes: 'Retorno de 30 dias. Paciente perdeu 1.5kg no periodo. Boa adesão ao plano alimentar. Iniciou musculacao 3x/semana. Relata melhora no sono e disposição. Ajustado plano para 1800kcal com aumento de proteina.', diagnosis: 'Evolução satisfatória. Perda de peso adequada.', treatment: 'Ajustar plano para 1800kcal. Aumentar proteina para 1.8g/kg. Manter exercícios.', prescription: 'Vitamina D3 2000UI/dia\nOmega 3 1g/dia', next_appointment: daysAgo(-10), consulta_inicio: daysAgo(30), consulta_fim: daysAgo(30), created_at: daysAgo(30), updated_at: daysAgo(30), patients: { id: 'p10', name: 'Gabriel Rodrigues', email: 'gabriel.rodrigues@email.com', phone: '(11) 97000-1000', profile_pic: null }, transcription: { id: 't8', raw_text: 'Retorno Gabriel...', summary: 'Retorno positivo. Perdeu 1.5kg, boa adesão. Ajustado plano alimentar.', key_points: 'Perdeu 1.5kg, adesão boa, iniciou musculacao', diagnosis: 'Evolução satisfatória', treatment: 'Plano 1800kcal, proteina 1.8g/kg', observations: 'Prescrito Vitamina D3 e Omega 3', confidence: 0.91, processing_time: 11, language: 'pt-BR', model_used: 'mock', created_at: daysAgo(30) }, audioFiles: [], documents: [] },
  { id: 'c9', doctor_id: 'mock-médico-1', patient_id: 'p10', patient_name: 'Gabriel Rodrigues', patient_context: '', consultation_type: 'PRESENCIAL', status: 'VALIDATION', from: 'localhost', etapa: 'ANAMNESE', solução_etapa: null, duration: 1500, recording_url: null, notes: 'Retorno de 60 dias.', diagnosis: 'Peso adequado atingido.', treatment: 'Manter plano atual.', prescription: 'Vitamina D3 2000UI/dia', next_appointment: daysAgo(-5), consulta_inicio: daysAgo(7), consulta_fim: daysAgo(7), created_at: daysAgo(7), updated_at: daysAgo(7), patients: { id: 'p10', name: 'Gabriel Rodrigues', email: 'gabriel.rodrigues@email.com', phone: '(11) 97000-1000', profile_pic: null }, transcription: null, audioFiles: [], documents: [] },
  { id: 'c10', doctor_id: 'mock-médico-1', patient_id: 'p6', patient_name: 'Fernanda Almeida', patient_context: '', consultation_type: 'TELEMEDICINA', status: 'VALIDATION', from: 'localhost', etapa: 'ANAMNESE', solução_etapa: null, duration: 950, recording_url: null, notes: 'Consulta inicial', diagnosis: '', treatment: '', prescription: null, next_appointment: null, consulta_inicio: daysAgo(3), consulta_fim: daysAgo(3), created_at: daysAgo(3), updated_at: daysAgo(3), patients: { id: 'p6', name: 'Fernanda Almeida', email: 'fernanda@email.com', phone: '(41) 99999-0006', profile_pic: null }, transcription: null, audioFiles: [], documents: [] },
  { id: 'c11', doctor_id: 'mock-médico-1', patient_id: 'p7', patient_name: 'Ricardo Mendes', patient_context: '', consultation_type: 'PRESENCIAL', status: 'VALIDATION', from: 'localhost', etapa: 'ANAMNESE', solução_etapa: null, duration: 1350, recording_url: null, notes: 'Acompanhamento ansiedade', diagnosis: 'Ansiedade leve', treatment: 'Terapia cognitiva', prescription: null, next_appointment: daysAgo(-20), consulta_inicio: daysAgo(12), consulta_fim: daysAgo(12), created_at: daysAgo(12), updated_at: daysAgo(12), patients: { id: 'p7', name: 'Ricardo Mendes', email: 'ricardo@email.com', phone: '(51) 99999-0007', profile_pic: null }, transcription: null, audioFiles: [], documents: [] },
  { id: 'c12', doctor_id: 'mock-médico-1', patient_id: 'p8', patient_name: 'Juliana Ferreira', patient_context: '', consultation_type: 'TELEMEDICINA', status: 'VALIDATION', from: 'localhost', etapa: 'ANAMNESE', solução_etapa: null, duration: 720, recording_url: null, notes: 'Retorno exames', diagnosis: 'Tireoide normal', treatment: 'Manter acompanhamento', prescription: null, next_appointment: daysAgo(-40), consulta_inicio: daysAgo(15), consulta_fim: daysAgo(15), created_at: daysAgo(15), updated_at: daysAgo(15), patients: { id: 'p8', name: 'Juliana Ferreira', email: 'juliana@email.com', phone: '(61) 99999-0008', profile_pic: null }, transcription: null, audioFiles: [], documents: [] },
  { id: 'c13', doctor_id: 'mock-médico-1', patient_id: 'p9', patient_name: 'Lucas Barbosa', patient_context: '', consultation_type: 'PRESENCIAL', status: 'VALIDATION', from: 'localhost', etapa: 'ANAMNESE', solução_etapa: null, duration: 1600, recording_url: null, notes: 'Primeira avaliação', diagnosis: 'Sobrepeso', treatment: 'Plano alimentar', prescription: null, next_appointment: daysAgo(-10), consulta_inicio: daysAgo(18), consulta_fim: daysAgo(18), created_at: daysAgo(18), updated_at: daysAgo(18), patients: { id: 'p9', name: 'Lucas Barbosa', email: 'lucas@email.com', phone: '(71) 99999-0009', profile_pic: null }, transcription: null, audioFiles: [], documents: [] },
  { id: 'c14', doctor_id: 'mock-médico-1', patient_id: 'p2', patient_name: 'Maria Santos', patient_context: '', consultation_type: 'PRESENCIAL', status: 'VALIDATION', from: 'localhost', etapa: 'ANAMNESE', solução_etapa: null, duration: 1050, recording_url: null, notes: 'Retorno trimestral', diagnosis: 'Saudavel', treatment: 'Manter rotina', prescription: null, next_appointment: daysAgo(-60), consulta_inicio: daysAgo(22), consulta_fim: daysAgo(22), created_at: daysAgo(22), updated_at: daysAgo(22), patients: { id: 'p2', name: 'Maria Santos', email: 'maria@email.com', phone: '(21) 99999-0002', profile_pic: null }, transcription: null, audioFiles: [], documents: [] },
  { id: 'c15', doctor_id: 'mock-médico-1', patient_id: 'p3', patient_name: 'Pedro Oliveira', patient_context: '', consultation_type: 'TELEMEDICINA', status: 'VALIDATION', from: 'localhost', etapa: 'ANAMNESE', solução_etapa: null, duration: 680, recording_url: null, notes: 'Teleconsulta rapida', diagnosis: 'Glicemia controlada', treatment: 'Manter medicacao', prescription: 'Metformina 850mg', next_appointment: daysAgo(-25), consulta_inicio: daysAgo(25), consulta_fim: daysAgo(25), created_at: daysAgo(25), updated_at: daysAgo(25), patients: { id: 'p3', name: 'Pedro Oliveira', email: 'pedro@email.com', phone: '(31) 99999-0003', profile_pic: null }, transcription: null, audioFiles: [], documents: [] },
  { id: 'c16', doctor_id: 'mock-médico-1', patient_id: 'p4', patient_name: 'Ana Costa', patient_context: '', consultation_type: 'PRESENCIAL', status: 'VALIDATION', from: 'localhost', etapa: 'ANAMNESE', solução_etapa: null, duration: 1400, recording_url: null, notes: 'Avaliação completa', diagnosis: 'Deficiencia B12', treatment: 'Suplementacao', prescription: 'Vitamina B12 1000mcg', next_appointment: daysAgo(-15), consulta_inicio: daysAgo(28), consulta_fim: daysAgo(28), created_at: daysAgo(28), updated_at: daysAgo(28), patients: { id: 'p4', name: 'Ana Costa', email: 'ana@email.com', phone: '(21) 99999-0004', profile_pic: null }, transcription: null, audioFiles: [], documents: [] },
  { id: 'c17', doctor_id: 'mock-médico-1', patient_id: 'p5', patient_name: 'Carlos Lima', patient_context: '', consultation_type: 'TELEMEDICINA', status: 'VALIDATION', from: 'localhost', etapa: 'ANAMNESE', solução_etapa: null, duration: 900, recording_url: null, notes: 'Acompanhamento mensal', diagnosis: 'Estavel', treatment: 'Manter plano', prescription: null, next_appointment: daysAgo(-35), consulta_inicio: daysAgo(32), consulta_fim: daysAgo(32), created_at: daysAgo(32), updated_at: daysAgo(32), patients: { id: 'p5', name: 'Carlos Lima', email: 'carlos@email.com', phone: '(11) 99999-0005', profile_pic: null }, transcription: null, audioFiles: [], documents: [] },
  { id: 'c18', doctor_id: 'mock-médico-1', patient_id: 'p6', patient_name: 'Fernanda Almeida', patient_context: '', consultation_type: 'PRESENCIAL', status: 'VALIDATION', from: 'localhost', etapa: 'ANAMNESE', solução_etapa: null, duration: 1100, recording_url: null, notes: 'Segundo retorno', diagnosis: 'Melhora significativa', treatment: 'Ajustar suplementos', prescription: 'Omega 3 2g/dia', next_appointment: daysAgo(-8), consulta_inicio: daysAgo(35), consulta_fim: daysAgo(35), created_at: daysAgo(35), updated_at: daysAgo(35), patients: { id: 'p6', name: 'Fernanda Almeida', email: 'fernanda@email.com', phone: '(41) 99999-0006', profile_pic: null }, transcription: null, audioFiles: [], documents: [] },
  { id: 'c19', doctor_id: 'mock-médico-1', patient_id: 'p7', patient_name: 'Ricardo Mendes', patient_context: '', consultation_type: 'TELEMEDICINA', status: 'VALIDATION', from: 'localhost', etapa: 'ANAMNESE', solução_etapa: null, duration: 750, recording_url: null, notes: 'Check-up rapido', diagnosis: 'Tudo normal', treatment: 'Manter habitos', prescription: null, next_appointment: null, consulta_inicio: daysAgo(40), consulta_fim: daysAgo(40), created_at: daysAgo(40), updated_at: daysAgo(40), patients: { id: 'p7', name: 'Ricardo Mendes', email: 'ricardo@email.com', phone: '(51) 99999-0007', profile_pic: null }, transcription: null, audioFiles: [], documents: [] },
  { id: 'c20', doctor_id: 'mock-médico-1', patient_id: 'p8', patient_name: 'Juliana Ferreira', patient_context: '', consultation_type: 'PRESENCIAL', status: 'VALIDATION', from: 'localhost', etapa: 'ANAMNESE', solução_etapa: null, duration: 1300, recording_url: null, notes: 'Avaliação anual', diagnosis: 'Saudavel', treatment: 'Manter acompanhamento', prescription: null, next_appointment: daysAgo(-90), consulta_inicio: daysAgo(45), consulta_fim: daysAgo(45), created_at: daysAgo(45), updated_at: daysAgo(45), patients: { id: 'p8', name: 'Juliana Ferreira', email: 'juliana@email.com', phone: '(61) 99999-0008', profile_pic: null }, transcription: null, audioFiles: [], documents: [] },
  { id: 'c21', doctor_id: 'mock-médico-1', patient_id: 'p1', patient_name: 'Joao Silva', patient_context: '', consultation_type: 'PRESENCIAL', status: 'VALIDATION', from: 'localhost', etapa: 'ANAMNESE', solução_etapa: null, duration: 1250, recording_url: null, notes: 'Retorno semestral', diagnosis: 'PA controlada', treatment: 'Manter Losartana', prescription: 'Losartana 50mg', next_appointment: daysAgo(-180), consulta_inicio: daysAgo(50), consulta_fim: daysAgo(50), created_at: daysAgo(50), updated_at: daysAgo(50), patients: { id: 'p1', name: 'Joao Silva', email: 'joao@email.com', phone: '(11) 99999-0001', profile_pic: null }, transcription: null, audioFiles: [], documents: [] },
  // Consultas geradas a partir de encaminhamentos aceitos recebidos (aba "Encaminhamentos")
  { id: 'enc-c-007', doctor_id: 'mock-médico-1', patient_id: 'pac-007', patient_name: 'Roberto Silva Neto', patient_context: 'Encaminhado por Dr. Paulo Ricardo Souza', consultation_type: 'PRESENCIAL', status: 'VALIDATION', from: 'rede-apoio', etapa: 'ANAMNESE', solução_etapa: null, duration: 0, recording_url: null, notes: 'Paciente com queixas difusas, solicito avaliação geral para investigação diagnóstica.', diagnosis: '', treatment: '', prescription: null, next_appointment: null, consulta_inicio: daysAgo(6), consulta_fim: null, created_at: daysAgo(6), updated_at: daysAgo(6), patients: { id: 'pac-007', name: 'Roberto Silva Neto', email: 'roberto.neto@email.com', phone: '(71) 92109-8765', profile_pic: null }, transcription: null, audioFiles: [], documents: [] },
  { id: 'enc-c-010', doctor_id: 'mock-médico-1', patient_id: 'pac-010', patient_name: 'Camila Rodrigues Souza', patient_context: 'Encaminhada por Dra. Simone Carvalho', consultation_type: 'TELEMEDICINA', status: 'VALIDATION', from: 'rede-apoio', etapa: 'ANAMNESE', solução_etapa: null, duration: 0, recording_url: null, notes: 'Paciente gestante com comorbidades clínicas. Solicito avaliação para liberação obstétrica.', diagnosis: '', treatment: '', prescription: null, next_appointment: null, consulta_inicio: daysAgo(8), consulta_fim: null, created_at: daysAgo(8), updated_at: daysAgo(8), patients: { id: 'pac-010', name: 'Camila Rodrigues Souza', email: 'camila.souza@email.com', phone: '(91) 89876-5432', profile_pic: null }, transcription: null, audioFiles: [], documents: [] },
  { id: 'enc-c-011', doctor_id: 'mock-médico-1', patient_id: 'pac-001', patient_name: 'João Pedro Alves', patient_context: 'Encaminhado por Dr. Felipe Andrade', consultation_type: 'PRESENCIAL', status: 'VALIDATION', from: 'rede-apoio', etapa: 'ANAMNESE', solução_etapa: null, duration: 0, recording_url: null, notes: 'Paciente em pós-operatório de cirurgia bariátrica (90 dias). Perda de 18kg. Acompanhamento nutricional e clínico integrado.', diagnosis: '', treatment: '', prescription: null, next_appointment: null, consulta_inicio: daysAgo(5), consulta_fim: null, created_at: daysAgo(5), updated_at: daysAgo(5), patients: { id: 'pac-001', name: 'João Pedro Alves', email: 'joao.alves@email.com', phone: '(11) 98765-4321', profile_pic: null }, transcription: null, audioFiles: [], documents: [] },
  { id: 'enc-c-012', doctor_id: 'mock-médico-1', patient_id: 'pac-004', patient_name: 'Ana Beatriz Costa', patient_context: 'Encaminhada por Dra. Juliana Prado', consultation_type: 'TELEMEDICINA', status: 'VALIDATION', from: 'rede-apoio', etapa: 'ANAMNESE', solução_etapa: null, duration: 0, recording_url: null, notes: 'Paciente com síndrome metabólica necessita abordagem integrada para mudança de estilo de vida.', diagnosis: '', treatment: '', prescription: null, next_appointment: null, consulta_inicio: daysAgo(7), consulta_fim: null, created_at: daysAgo(7), updated_at: daysAgo(7), patients: { id: 'pac-004', name: 'Ana Beatriz Costa', email: 'ana.costa@email.com', phone: '(41) 95432-1098', profile_pic: null }, transcription: null, audioFiles: [], documents: [] },
];

const MOCK_DASHBOARD = {
  médico: { id: 'mock-médico-1', name: 'Dr. Demo', specialty: 'Clinico Geral', crm: '123456-SP', subscription_type: 'PRO' },
  estatísticas: { totalPacientes: 42, consultasHoje: 5, consultasConcluidasMes: 38, duraçãoMediaSegundos: 1200, duraçãoMediaPresencialSegundos: 1500, duraçãoMediaTelemedicinaSegundos: 900, taxaSucesso: 92, variaçãoPacientes: 12, variaçãoConsultas: 8 },
  distribuicoes: { porStatus: { CREATED: 3, VALIDATION: 38, PROCESSING: 2 }, porAndamento: { NOVA: 20, RETORNO: 18, CANCELADO: 5 }, concluidosPorAndamento: { NOVA: 18, RETORNO: 15 }, porTipo: { PRESENCIAL: 22, TELEMEDICINA: 21 } },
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
  success: true,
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
  { id: 'c1', doctor_id: 'mock-médico-1', patient_id: 'p1', status: 'COMPLETED', consulta_inicio: daysAgo(0), patient_name: 'Joao Silva', consultation_type: 'PRESENCIAL', created_at: daysAgo(0), médico_email: 'demo@autonhealth.com', médico_name: 'Dr. Demo', from: 'localhost', room_id: 'room-1', session_status: 'ended' },
  { id: 'c2', doctor_id: 'mock-médico-1', patient_id: 'p2', status: 'COMPLETED', consulta_inicio: daysAgo(1), patient_name: 'Maria Santos', consultation_type: 'TELEMEDICINA', created_at: daysAgo(1), médico_email: 'demo@autonhealth.com', médico_name: 'Dr. Demo', from: 'localhost', room_id: 'room-2', session_status: 'ended' },
  { id: 'c4', doctor_id: 'mock-médico-1', patient_id: 'p4', status: 'CREATED', consulta_inicio: daysAgo(0), patient_name: 'Ana Costa', consultation_type: 'TELEMEDICINA', created_at: daysAgo(0), médico_email: 'demo@autonhealth.com', médico_name: 'Dr. Demo', from: 'localhost', room_id: 'room-4', session_status: 'active' },
];

const MOCK_PATIENT_METRICS = {
  media_sono: { score: 7.5, tempo_medio_horas: 7.2 },
  atividade_física: { score: 6.8, tempo_medio_horas: 4.5, intensidade_media: 6.2 },
  alimentacao: { score: 7.0, refeicoes_media: 4, agua_media_litros: 2.1 },
  equilibrio_geral: 7.1,
  total_registros: 24,
  periodo_dias: 90,
};

const MOCK_ANAMNESE = {
  // Dados Cadastrais
  nome_completo: 'Joao Silva', cpf: '123.456.789-00', email: 'joao@email.com', genero: 'Masculino',
  data_nascimento: '1985-03-15', idade: 41, tipo_sanguíneo: 'O+', estado_civil: 'Casado', profissão: 'Engenheiro',
  // Medidas
  altura: '178', peso_atual: '82', peso_antigo: '85', peso_desejado: '78',
  // Objetivos
  objetivo_principal: 'Melhorar condicionamento físico e controlar pressão',
  // Preferências Alimentares (arrays)
  proteinas: ['Peito de frango', 'Ovos', 'Salmao', 'Tilapia', 'Atum em azeite de oliva'],
  carboidratos: ['Arroz integral', 'Batata doce', 'Aveia sem gluten', 'Mandioca'],
  vegetais: ['Brocolis', 'Espinafre', 'Couve', 'Rucula', 'Alface'],
  legumes: ['Cenoura', 'Abobrinha', 'Brocolis', 'Vagem'],
  leguminosas: ['Feijao carioca', 'Lentilha', 'Grao-de-bico'],
  gorduras: ['Azeite de oliva', 'Abacate', 'Castanha-do-para', 'Chia'],
  frutas: ['Banana', 'Maca', 'Morango', 'Kiwi', 'Goiaba'],
  // Atividade Fisica
  patrica_atividade_física: 'Sim', frequência_deseja_treinar: '4x por semana',
  modalidades_atividade: ['Musculação', 'Caminhada', 'Corrida leve'],
  restrição_movimento: 'Nenhuma',
  // Saude e Medicamentos
  medicamentos: ['Losartana 50mg'],
  suplementos: ['Vitamina D3 2000UI', 'Omega 3 1g', 'Magnesio 400mg'],
  condicoes_saude: ['Hipertensao arterial'],
  cirurgias: 'Nenhuma cirurgia previa',
  // Saude Digestiva
  velocidade_mastigação: 'Ritmo normal, mastigo razoavelmente',
  alergias_alimentares: ['Nenhuma'],
  desconforto_intestinal: ['Inchaco ocasional'],
  escala_bristol: 4,
  avaliação_intestinal: 7,
  // Sono, Agua e Jejum
  qualidade_sono: 7,
  consumo_agua_litros: 2.5,
  cor_urina: 'Amarelo claro (ideal)',
  pratica_jejum_intermitente: 'Nao',
  // Meta
  NecessidadeEnergeticaDiaria: '2200',
  informacoes_importantes: 'Hipertenso controlado. Usa Losartana 50mg diariamente. Sem alergias alimentares conhecidas.',
};

const MOCK_ANAMNESES_LIST = [
  { id: 'an1', titulo: 'Anamnese Inicial', tipo: 'inicial', created_at: '2026-01-15', status: 'preenchida', data: MOCK_ANAMNESE },
  { id: 'an2', titulo: 'Atualização Trimestral', tipo: 'atualização', created_at: '2026-03-01', status: 'preenchida', conteudo_texto: 'Paciente retorna para acompanhamento trimestral. Relata melhora significativa na qualidade do sono apos inicio de atividade física regular. Pressao arterial estável com medicação atual (Losartana 50mg). Peso reduziu de 82kg para 80kg no periodo.\n\nDieta: Boa adesão ao plano alimentar. Consumo de agua aumentou para 3L/dia.\n\nConduta: Manter medicação atual. Reforcar atividade física 4x/semana. Proximo retorno em 90 dias.', data: { ...MOCK_ANAMNESE, peso_atual: '80', qualidade_sono: 8, consumo_agua_litros: 3.0, avaliação_intestinal: 8 } },
];

const MOCK_DIAGNOSTICO = {
  hipotese_diagnóstica: 'Hipertensao arterial sistemica em uso de anti-hipertensivo. Sobrepeso com IMC 25.4. Dislipidemia leve.',
  diagnóstico_final: 'Hipertensao arterial sistemica - CID I10\nSobrepeso - CID E66.0\nDislipidemia mista - CID E78.2',
  exames_solicitados: 'Hemograma completo\nPerfil lipídico\nGlicemia de jejum\nHemoglobina glicada\nFuncao renal\nTSH e T4 livre\nVitamina D\nPCR ultrassensível',
  observacoes: 'Paciente em acompanhamento regular desde janeiro/2026. PA estabilizada com Losartana 50mg. Perfil lipídico com LDL limitrofe. Boa adesão medicamentosa.',
  conduta_terapêutica: 'Manter Losartana 50mg. Dieta hipossódica. Atividade física 150min/semana. Suplementacao D3 + Omega 3.',
  proximas_etapas: 'Reavaliar perfil lipídico em 90 dias.',
  // Estrutura completa para DiagnósticoSection
  diagnóstico_principal: {
    cid_principal: 'I10 — Hipertensao Arterial Essencial (Primaria)',
    diagnósticos_associados_cid: 'E66.0 — Obesidade por excesso de calorias\nE78.2 — Hiperlipidemia mista\nF41.1 — Ansiedade generalizada (leve)',
    ads_sintese: 'Paciente com quadro de hipertensão arterial controlada, sobrepeso em redução e dislipidemia leve, com componente ansioso relacionado ao estresse profissional. Boa resposta terapêutica e alta motivacao para mudancas.',
    ads_biológico: 'HAS controlada com monoterapia. IMC 25.2 (sobrepeso leve, em tendência de redução). LDL 120mg/dL (limitrofe). Glicemia normal. Funcao tireoidiana preservada. Vitamina D subótima.',
    ads_psicológico: 'Ansiedade leve relacionada ao trabalho. Boa capacidade cognitiva. Sem sinais de depressão. Alta motivacao e adesão terapêutica.',
    ads_emocional: 'Equilibrio emocional bom com tendência a somatizar estresse no sistema musculoesquelético (tensao cervical). Boa resiliência e rede de apoio.',
    ads_social: 'Casado, engenheiro empregado, boa rede familiar e social. Estressor principal: carga de trabalho.',
    ads_espiritual: 'Conexao com proposito de vida presente. Busca equilibrio entre vida pessoal e profissional.',
    ads_trilha_causal_sintética: 'Estresse profissional crônico → ativação simpatica sustentada → hipertensão + dislipidemia + ganho ponderal → ciclo de sedentarismo → agravamento metabólico. Intervencao atual quebrando o ciclo com sucesso.',
    ads_tipo_sindrome: 'Sindrome metabólica parcial com componente psicossomático',
    grav_nível: 'Leve a Moderado',
    grav_justificativa: 'HAS controlada com monoterapia, sem lesao de orgao-alvo. Dislipidemia leve sem indicação imediata de estatina. Ansiedade leve sem necessidade de farmacoterapia.',
    grav_janela_intervencao: 'Favoravel — paciente em fase de mudanca ativa com boa adesão',
    grav_risco_iminente: 'Nao',
    reino_predominante: 'Animal',
    reino_características: 'Competitividade profissional, necessidade de reconhecimento, dinâmica hierárquica no trabalho',
    homeo_medicamento_principal: 'Nux vomica',
    homeo_justificativa: 'Perfil de profissional sobrecarregado, irritável, com disturbios digestivos por estresse, uso de estimulantes (café). Tipo constitucional clássico de Nux vomica.',
    homeo_potência_inicial: '30CH',
    homeo_frequência: '1 dose semanal por 4 semanas, depois quinzenal',
    medicamentos_complementares: 'Ignatia amara 30CH (para momentos de estresse emocional agudo)',
    florais_bach_indicados: 'White Chestnut (pensamentos repetitivos), Oak (excesso de trabalho), Vervain (tensao por perfeccionismo)',
    formula_floral_sugerida: 'White Chestnut + Oak + Vervain + Rescue Remedy — 4 gotas 4x/dia',
    prognóstico_fatores_favoraveis: 'Alta motivacao, boa adesão terapêutica, rede de apoio familiar, resposta positiva as mudancas ja implementadas, ausência de comorbidades graves',
    prognóstico_fatores_desfavoraveis: 'Estresse profissional crônico dificil de eliminar, histórico familiar de doenca cardiovascular',
    prob_sucesso_adesão_total: '85%',
    prob_sucesso_adesão_parcial: '60%',
    prob_sucesso_sem_adesão: '20%',
    alertas_críticos: 'Monitorar LDL em 90 dias — iniciar estatina se >130mg/dL. Reavaliar PA se episodios de estresse intenso.',
  },
  estado_geral: {
    avaliação_estado: 'Bom estado geral, consciente, orientado, cooperativo',
    avaliação_score_vitalidade: '7.5/10',
    avaliação_tendência: 'Melhora progressiva nos ultimos 3 meses',
    avaliação_reserva_fisiológica: 'Adequada para a idade',
    energia_vital_nível: 'Moderado-Alto',
    energia_vital_descrição: 'Boa disposição durante o dia, com queda leve no final da tarde em dias de trabalho intenso',
    energia_vital_manifestação: 'Consegue realizar todas as atividades diarias, incluindo exercício físico regular',
    energia_vital_impacto: 'Sem impacto significativo na qualidade de vida',
    adapt_stress_nível: 'Moderado',
    adapt_stress_descrição: 'Adapta-se bem a mudancas, porem com manifestacoes físicas em picos de estresse (tensao cervical)',
    adapt_stress_reserva_adaptativa: 'Boa, com margem para melhoria atraves de tecnicas de manejo',
    adapt_stress_manifestação: 'Tensao muscular cervical, irritabilidade leve, bruxismo noturno ocasional',
    resiliência_nível: 'Alto',
    resiliência_descrição: 'Recupera-se bem de situacoes adversas, mantem otimismo e capacidade de resolução de problemas',
    resiliência_elasticidade: 'Boa — retorna ao baseline emocional em 24-48h apos eventos estressores',
    resiliência_tempo_recuperação: '1-2 dias',
    obs_facies: 'Atipica, corada, hidratada',
    obs_postura: 'Leve anteriorização de ombros (postura de trabalho em computador)',
    obs_marcha: 'Normal, sem alteracoes',
    obs_tonus_muscular: 'Preservado, leve hipertonia cervical',
    obs_aparência_geral: 'Cuidado pessoal adequado, vestimenta compatível com profissão',
    obs_contato_visual: 'Presente, adequado',
    obs_voz: 'Clara, tom adequado, sem alteracoes',
    avd_autocuidado_básico: 'Independente',
    avd_trabalho_profissional: 'Plena capacidade',
    avd_cuidado_filhos: 'Participa ativamente',
    avd_tarefas_domesticas: 'Colabora regularmente',
    avd_lazer_social: 'Ativo — pratica esportes, encontra amigos semanalmente',
    avd_autocuidado_ampliado: 'Em melhoria — adotou rotina de exercícios e alimentacao saudável',
    funcionalidade_score_karnofsky: '90/100',
    limitacoes_funcionais_específicas: 'Nenhuma limitação funcional significativa',
    whoqol_score_geral: '75/100',
    sinais_alerta_deterioração: 'Nenhum sinal de alerta presente',
    evo_atual: 'Melhora progressiva em todos os parametros nos ultimos 90 dias',
    projecao_6_meses_sem_intervencao: 'Retorno gradual ao padrao anterior (ganho de peso, piora lipídica)',
    impacto_profissional: 'Leve — estresse gerenciável com as tecnicas atuais',
    impacto_familiar: 'Minimo — relacoes familiares estáveis e de suporte',
    impacto_social: 'Nenhum — vida social ativa',
    impacto_pessoal: 'Positivo — paciente se sente motivado e com melhora da autoestima',
    impacto_saude: 'Em redução — indicadores metabólicos melhorando',
  },
  estado_mental: {
    memoria_curto_prazo: 'Preservada',
    memoria_longo_prazo: 'Preservada',
    memoria_de_trabalho: 'Boa, com leve queda em periodos de estresse intenso',
    memoria_score: '8/10',
    atencao_sustentada: 'Boa — consegue manter foco por periodos prolongados',
    atencao_seletiva: 'Adequada, com distração ocasional em ambientes ruidosos',
    atencao_score: '7.5/10',
    exec_planejamento: 'Excelente — organizado e metódico',
    exec_organização: 'Muito boa — mantém rotinas estruturadas',
    exec_tomada_decisao: 'Boa, com leve hesitação em decisoes pessoais (vs profissionais)',
    exec_score: '8/10',
    humor_tipo: 'Eutimico',
    humor_intensidade: 'Leve variabilidade — mais reativo a estressores profissionais',
    humor_variabilidade: 'Estavel ao longo do dia, com queda leve no final de semanas intensas',
    afeto_expressão: 'Adequada, congruente com o discurso',
    ansiedade_nível: 'Leve',
    ansiedade_tipo_predominante: 'Ansiedade de performance/profissional',
    ansiedade_score_gad7_estimado: '6/21 (Ansiedade leve)',
    phq9_humor_deprimido: 'Ausente',
    phq9_anedonia: 'Ausente — mantem prazer em atividades',
    phq9_fadiga: 'Ocasional, relacionada a carga de trabalho',
    phq9_score_estimado: '3/27 (Minimo)',
    autoestima_global: 'Boa, em melhoria com os resultados do tratamento',
    autopercepcao: 'Positiva — reconhece capacidades e progressos',
    autoeficácia: 'Alta — confiante na capacidade de mudança',
    risco_nível: 'Nulo',
    risco_ideação: 'Ausente',
    risco_acao_requerida: 'Nenhuma',
    diagnósticos_mentais_dsm5_sugeridos: 'F41.1 — Transtorno de Ansiedade Generalizada (leve, subclínico)',
    intervencao_psicoterapia: 'Recomendada — TCC breve focada em manejo de estresse (8-12 sessoes)',
    intervencao_psiquiatria: 'Nãoindicada no momento — quadro subclínico manejável com intervencoes nãofarmacologicas',
  },
  estado_fisiológico: {
    end_tireo_status: 'Normal',
    end_tireo_diagnóstico: 'Funcao tireoidiana preservada — TSH e T4L dentro da normalidade',
    end_tireo_acao_terapêutica: 'Monitoramento anual',
    end_insgl_status: 'Normal',
    end_insgl_diagnóstico: 'Glicemia de jejum 89mg/dL — normal. Hemoglobina glicada dentro da faixa.',
    end_insgl_acao_terapêutica: 'Manter dieta equilibrada e atividade física. Monitorar anualmente.',
    gi_int_status: 'Levemente alterado',
    gi_int_diagnóstico: 'Funcionalidade intestinal preservada com episodios ocasionais de distensao abdominal pos-prandial',
    gi_int_acao_prioritaria: 'Melhoria da mastigação, aumento de fibras, probióticos naturais (iogurte, kefir)',
    cv_status: 'Controlado',
    cv_pressão_arterial: '120/80 mmHg (com Losartana 50mg)',
    cv_acao: 'Manter medicação atual. Monitorar PA mensalmente. Reforcar redução de sodio.',
    infl_sist_nível: 'Leve',
    infl_sist_causas: 'Sobrepeso residual, estresse crônico, sono subotimo em periodos de trabalho intenso',
    oxi_nível: 'Moderado — em melhoria com suplementacao de Omega 3 e atividade física',
    exames_urgente_0_15_dias: 'Nenhum',
    exames_alta_prioridade_30_dias: 'Perfil lipídico completo, Vitamina D 25(OH)',
    exames_media_prioridade_60_90_dias: 'Hemograma, função hepática, acido urico, PCR ultrassensível',
  },
  agente_integração_diagnóstica: {
    diagnóstico_titulo: 'Sindrome Metabolica Parcial com Componente Ansioso-Profissional',
    diagnóstico_cid_primário: 'I10 — Hipertensao Arterial Essencial',
    diagnóstico_cids_associados: 'E66.0, E78.2, F41.1',
    diagnóstico_sintese_executiva: 'Paciente com sindrome metabólica parcial (HAS + sobrepeso + dislipidemia) de causa multifatorial, com componente de estresse profissional crônico como fator perpetuador. Boa resposta ao tratamento integrativo com perda de 4kg, controle pressórico e melhora global. Prognóstico favorável com manutencao da adesão.',
    fundação_status: 'Solida',
    fundação_eventos: 'Infancia estável, boa base familiar, desenvolvimento neuropsicomotor normal',
    colunas_status: 'Preservadas com desgaste leve',
    colunas_eventos: 'Estresse profissional crônico nos ultimos 5 anos como principal fator de desgaste',
    cumeeira_status: 'Integra',
    cumeeira_eventos: 'Motivacao alta, proposito de vida claro, relacoes afetivas estáveis',
    diagnóstico_biológico: 'HAS controlada, dislipidemia leve, sobrepeso em redução, vitamina D subótima, inflamação sistemica leve',
    diagnóstico_emocional: 'Ansiedade leve de performance, boa regulação emocional global, tendência a somatização cervical',
    diagnóstico_social: 'Bom suporte social e familiar, estressor principal no ambiente profissional (carga e prazos)',
    diagnóstico_energético: 'Energia vital moderada-alta, com flutuações relacionadas a ciclos de trabalho intenso',
    diagnóstico_espiritual: 'Conexão com proposito presente, busca ativa de equilibrio vida-trabalho',
    nível_confianca_diagnóstico: 'Alto (85%) — dados clinicos, laboratoriais e anamnese concordantes',
  },
  agente_habitos_vida_sistemica: {
    pilar1_alimentacao_status_global: 'Em melhoria ativa',
    pilar1_alimentacao_score_qualidade: '7/10',
    pilar1_alimentacao_problemas_identificados: 'Tendência a pular lanche da tarde em dias de trabalho intenso. Consumo de café acima do ideal (4 xícaras/dia).',
    pilar1_intervencao_requerida_nutricional: 'Plano alimentar estruturado ja em andamento. Reforcar lanche da tarde. Reduzir café para 2 xícaras ate 14h.',
    pilar2_atividade_física_status_global: 'Ativa — em progressão',
    pilar2_atividade_física_score: '7.5/10',
    pilar2_padrao_pratica_exercício: 'Musculação 3x/semana + cardio 2x/semana. Total: 250min/semana.',
    pilar2_prescrição_fase1_objetivo: 'Manter volume atual. Progressão de carga na musculacao 5% a cada 2 semanas.',
    pilar3_sono_status_global: 'Adequado com margem de melhoria',
    pilar3_sono_score: '7/10',
    pilar3_padrao_qualidade_subjetiva: 'Boa na maioria das noites. Dificuldade para adormecer em dias de estresse (latência 30min).',
    pilar3_intervencao_prioridade: 'Higiene do sono — eliminar telas 1h antes, ritual de relaxamento, valeriana como suporte.',
    pilar4_stress_status_global: 'Moderado — em manejo ativo',
    pilar4_stress_score: '6/10',
    pilar4_stress_nível_atual: 'Moderado, com picos em periodos de entrega profissional',
    pilar4_fontes_stress_profissional: 'Carga de trabalho, prazos apertados, reunioes excessivas, dificuldade em delegar',
    pilar5_espiritualidade_status_global: 'Presente e ativo',
    pilar5_espiritualidade_score: '7/10',
    pilar5_espiritualidade_praticas_atuais: 'Meditação 3x/semana, momentos de reflexao diaria, conexao com natureza nos fins de semana',
    ritmo_circadiano_status: 'Parcialmente alinhado',
    ritmo_circadiano_problemas: 'Exposição a luz azul tardia, horário variável nos fins de semana',
    ritmo_circadiano_impacto: 'Leve — afeta latência do sono e disposição matinal segunda-feira',
    score_habitos_vida_geral: '6.9/10',
    prioridades_intervencao_habitos: '1. Gestão de estresse (pilar mais crítico)\n2. Qualidade do sono (impacto cascata)\n3. Alimentação (manter e otimizar)\n4. Atividade física (manter progressão)\n5. Espiritualidade/mindfulness (reforcar)',
  },
};

const MOCK_MENTALIDADE = {
  mentalidade_data: {
    resumo_executivo: 'Paciente apresenta bom equilibrio emocional geral, com leve tendência a ansiedade em situacoes de estresse profissional. Padrao de sono adequado, porem com dificuldade para desconectar do trabalho antes de dormir. Relacoes interpessoais saudaveis. Demonstra boa capacidade de adaptação e resiliência. Recomenda-se tecnicas de gestao do estresse e melhoria da higiene do sono.',
    higiene_sono: { qualidade: 'Boa', horas_media: 7, recomendacoes: 'Manter rotina de sono regular.', horário_dormir_recomendado: '22:30', horário_acordar_recomendado: '06:30', duração_alvo: '7-8 horas', janela_sono_semana: '22:30 - 06:30', janela_sono_fds: '23:00 - 07:00', consistência_horário: 'Alta - manter mesmo nos fins de semana', rotina_pre_sono: ['Desligar telas 1h antes', 'Leitura leve por 20min', 'Cha de camomila', 'Meditação guiada 10min'], gatilhos_evitar: ['Cafeina apos 14h', 'Exercicio intenso apos 20h', 'Telas com luz azul', 'Refeicoes pesadas a noite'], progressão_ajuste: 'Ajustar horário gradualmente, 15min por semana', observacoes_clinicas: 'Paciente relata dificuldade ocasional para adormecer em dias de estresse. Latência do sono 20-30min. Despertar noturno raro.' },
    padrao_01: { padrao: 'Gestão do Estresse Profissional', categorias: ['Emocional', 'Comportamental'], prioridade: 'Alta', areas_impacto: ['Trabalho', 'Sono', 'Saude física'], origem_estimada: { periodo: 'Ultimos 5 anos', contexto_provável: 'Aumento de responsabilidades profissionais e carga de trabalho' }, conexoes_padroes: { raiz_de: ['Tensao muscular', 'Insonia ocasional'], explicação: 'O estresse profissional crônico alimenta tensao muscular cervical e dificulta o relaxamento para dormir', alimentado_por: ['Perfeccionismo', 'Dificuldade em delegar'] }, manifestacoes_atuais: ['Tensao muscular cervical', 'Dificuldade de concentração', 'Irritabilidade ocasional', 'Bruxismo noturno leve'], orientacoes_transformação: [{ passo: 1, nome: 'Respiração diafragmática', o_que_fazer: 'Praticar respiração profunda 5 minutos', como_fazer: '3 vezes ao dia, em momentos de pausa', porque_funciona: 'Ativa o sistema nervoso parassimpático, reduzindo cortisol' }, { passo: 2, nome: 'Pausas programadas', o_que_fazer: 'Fazer pausas a cada 90 minutos de trabalho', como_fazer: 'Levantar, caminhar, alongar por 5 minutos', porque_funciona: 'Previne fadiga mental e tensao muscular' }, { passo: 3, nome: 'Mindfulness diário', o_que_fazer: 'Praticar meditação mindfulness 10 minutos', como_fazer: 'Pela manha ao acordar, usando app guiado', porque_funciona: 'Reduz reatividade ao estresse e melhora foco' }] },
    padrao_02: { padrao: 'Resiliência Emocional', categorias: ['Emocional', 'Social'], prioridade: 'Media', areas_impacto: ['Relacoes interpessoais', 'Autoestima', 'Bem-estar geral'], origem_estimada: { periodo: 'Desde a infância', contexto_provável: 'Historico familiar estável com bons modelos de enfrentamento' }, conexoes_padroes: { raiz_de: ['Otimismo', 'Capacidade de adaptação'], explicação: 'Base familiar solida construiu recursos emocionais para lidar com adversidades', alimentado_por: ['Rede de apoio social', 'Atividade física regular'] }, manifestacoes_atuais: ['Capacidade de resolver problemas', 'Otimismo realista', 'Boa rede de apoio social', 'Recuperação rapida apos situacoes dificeis'], orientacoes_transformação: [{ passo: 1, nome: 'Atividade física regular', o_que_fazer: 'Manter exercícios 4x por semana', como_fazer: 'Musculacao + cardio conforme plano', porque_funciona: 'Libera endorfina e serotonina, fortalecendo resiliência' }, { passo: 2, nome: 'Rede de apoio', o_que_fazer: 'Dedicar tempo a relacoes significativas', como_fazer: 'Encontros semanais com amigos/familia', porque_funciona: 'Conexao social reduz vulnerabilidade emocional' }] },
    padrao_03: { padrao: 'Autocuidado e Alimentação Consciente', categorias: ['Comportamental', 'Fisico'], prioridade: 'Alta', areas_impacto: ['Peso corporal', 'Energia', 'Saude metabólica'], origem_estimada: { periodo: 'Ultimos 2 anos', contexto_provável: 'Conscientização crescente apos diagnóstico de hipertensão' }, conexoes_padroes: { raiz_de: ['Melhoria nos indicadores de saude'], explicação: 'Mudanca alimentar consciente e motor principal da melhoria nos exames e peso', alimentado_por: ['Acompanhamento nutricional', 'Motivacao intrínseca'] }, manifestacoes_atuais: ['Melhoria nas escolhas alimentares', 'Reducao de ultraprocessados', 'Aumento de consumo de agua', 'Planejamento de refeicoes'], orientacoes_transformação: [{ passo: 1, nome: 'Diário alimentar', o_que_fazer: 'Registrar todas as refeicoes diariamente', como_fazer: 'Usar app ou caderno apos cada refeição', porque_funciona: 'Aumenta consciência alimentar e identifica padroes' }, { passo: 2, nome: 'Alimentação consciente', o_que_fazer: 'Mastigar devagar, saborear cada mordida', como_fazer: 'Comer sem distrações, em 20+ minutos', porque_funciona: 'Melhora saciedade e digestão' }] },
    padrao_04: { padrao: 'Qualidade do Sono', categorias: ['Fisico', 'Comportamental'], prioridade: 'Media', areas_impacto: ['Recuperação muscular', 'Concentração', 'Humor'], origem_estimada: { periodo: 'Ultimos 3 anos', contexto_provável: 'Uso excessivo de dispositivos eletronicos antes de dormir' }, conexoes_padroes: { raiz_de: ['Fadiga diurna ocasional'], explicação: 'Exposição a luz azul e estimulação cognitiva tardia prejudicam a produção de melatonina', alimentado_por: ['Estresse profissional', 'Habito de verificar emails a noite'] }, manifestacoes_atuais: ['Latência do sono 20-30min', 'Despertar noturno ocasional', 'Sensação de descanso ao acordar na maioria dos dias'], orientacoes_transformação: [{ passo: 1, nome: 'Ritual do sono', o_que_fazer: 'Criar rotina fixa antes de dormir', como_fazer: 'Desligar telas 1h antes, ler ou meditar', porque_funciona: 'Sinaliza ao cerebro que e hora de descansar' }, { passo: 2, nome: 'Eliminar cafeína tardia', o_que_fazer: 'Nãoconsumir cafeína apos 14h', como_fazer: 'Substituir por cha de ervas ou agua', porque_funciona: 'Cafeina tem meia-vida de 6h, interferindo no sono' }] },
    padrao_05: { padrao: 'Motivação e Disciplina', categorias: ['Comportamental', 'Emocional'], prioridade: 'Baixa', areas_impacto: ['Adesao ao tratamento', 'Resultados clinicos', 'Autoeficácia'], origem_estimada: { periodo: 'Ultimos 6 meses', contexto_provável: 'Resultados positivos do tratamento geraram ciclo virtuoso de motivacao' }, conexoes_padroes: { raiz_de: ['Adesao terapêutica exemplar'], explicação: 'Ver resultados concretos (perda de peso, melhora nos exames) reforça a motivacao', alimentado_por: ['Apoio familiar', 'Acompanhamento profissional regular'] }, manifestacoes_atuais: ['Cumprimento do plano alimentar', 'Frequencia na atividade física', 'Uso correto de medicação e suplementos', 'Proatividade nas consultas'], orientacoes_transformação: [{ passo: 1, nome: 'Celebrar conquistas', o_que_fazer: 'Reconhecer e celebrar cada meta atingida', como_fazer: 'Registrar no diário, compartilhar com rede de apoio', porque_funciona: 'Reforco positivo aumenta motivacao intrínseca' }, { passo: 2, nome: 'Metas mensais', o_que_fazer: 'Definir 2-3 metas claras por mes', como_fazer: 'Anotar metas SMART no inicio de cada mes', porque_funciona: 'Metas específicas e mensuráveis direcionam o foco' }] },
  },
};

const MOCK_SUPLEMENTACAO = {
  suplementacao_data: {
    suplementos: [
      { nome: 'Vitamina D3 (Colecalciferol)', objetivo: 'Essencial para saude ossea (absorcao de calcio e fosforo), modulação do sistema imunológico, regulação hormonal (testosterona, insulina), prevencao de doencas autoimunes e melhora do humor. Paciente apresenta niveis subotimos (28ng/mL — ideal >40ng/mL).', dosagem: '2.000 UI/dia — 1 capsula de 2000UI. Reavaliar dosagem apos 90 dias com exame 25(OH)D. Se nãoatingir 40ng/mL, aumentar para 4000UI.', horário: 'Manha, junto com café da manha — necessita de gordura para absorcao (tomar com ovos, abacate ou azeite)', inicio: daysAgoStr(60), termino: '' },
      { nome: 'Omega 3 — EPA/DHA (Oleo de Peixe Concentrado)', objetivo: 'Anti-inflamatório sistemico, protecao cardiovascular (redução de triglicerideos e LDL oxidado), suporte a função cerebral (memoria e concentração), saude articular e melhora da composição corporal. Indicado pelo perfil lipídico limitrofe do paciente (LDL 120mg/dL).', dosagem: '1g/dia — 1 capsula de 1000mg (600mg EPA + 400mg DHA). Preferir formula com alta concentração de EPA para efeito anti-inflamatório. Certificação IFOS para pureza.', horário: 'Almoco — junto com a principal refeição do dia para melhor absorcao', inicio: daysAgoStr(60), termino: '' },
      { nome: 'Magnesio Quelado (Bisglicinato)', objetivo: 'Relaxamento muscular (redução de caimbras e tensao cervical), melhora da qualidade do sono (cofator na produção de melatonina), suporte cardiovascular (regulação de pressão arterial), redução de estresse (modula eixo HPA). Forma quelada tem melhor biodisponibilidade e menor efeito laxativo.', dosagem: '400mg de magnesio elementar/dia — 2 capsulas de 200mg. Pode dividir: 1 capsula apos jantar + 1 antes de dormir. Nãotomar junto com calcio (competem pela absorcao).', horário: 'Noite — 1 capsula apos jantar e 1 capsula 30min antes de dormir', inicio: daysAgoStr(60), termino: '' },
      { nome: 'Zinco Quelado (Bisglicinato)', objetivo: 'Fortalecimento do sistema imunológico, saude da pele e cicatrização, função tireoidiana adequada, produção de testosterona, cofator em mais de 300 reacoes enzimaticas. Importante para pacientes hipertensos em uso de diuréticos que podem depletar zinco.', dosagem: '30mg/dia de zinco elementar — 1 capsula. Nãoexceder 40mg/dia para evitar toxicidade. Tomar separado do ferro e calcio (minimo 2h de intervalo).', horário: 'Jantar — tomar junto com a refeição para reduzir desconforto gástrico', inicio: daysAgoStr(30), termino: '' },
      { nome: 'Vitamina B12 (Metilcobalamina)', objetivo: 'Energia celular e redução de fadiga, função neurologica (protecao da bainha de mielina), formação adequada de hemacias (prevencao de anemia megaloblástica), metabolismo da homocisteina (protecao cardiovascular). Forma metilcobalamina e a mais biodisponível e ativa.', dosagem: '1.000mcg/dia — 1 comprimido sublingual. Forma sublingual garante melhor absorcao independente do fator intrinseco gástrico. Reavaliar niveis sericos em 90 dias.', horário: 'Manha em jejum — dissolver sob a lingua por 30 segundos antes de engolir', inicio: daysAgoStr(30), termino: '' },
      { nome: 'Coenzima Q10 (Ubiquinol)', objetivo: 'Antioxidante mitocondrial essencial para produção de energia celular (ATP). Especialmente importante para pacientes em uso de estatinas (que depletam CoQ10). Protecao cardiovascular, melhora da performance no exercício e redução da fadiga muscular pos-treino.', dosagem: '100mg/dia — 1 capsula de ubiquinol (forma reduzida, mais biodisponível que ubiquinona). Tomar com refeição gordurosa.', horário: 'Almoco — junto com refeição que contenha gordura', inicio: daysAgoStr(15), termino: '' },
    ],
    fitoterapicos: [
      { nome: 'Valeriana officinalis (Extrato Padronizado)', objetivo: 'Melhora da qualidade do sono atraves da potêncializacao do GABA no sistema nervoso central. Reduz latência do sono (tempo para adormecer) em 15-20min. Efeito cumulativo — melhores resultados apos 2-4 semanas de uso continuo. Nãocausa dependência nem sonolência residual diurna. Indicada para a dificuldade de adormecer relatada pelo paciente.', dosagem: '300mg de extrato seco padronizado (0.8% acido valerenico) — 1 capsula. Em noites de maior dificuldade, pode tomar 2 capsulas. Nãoassociar com benzodiazepinicos ou alcool.', horário: '1 capsula 30-60 minutos antes de dormir. Tomar com um pouco de agua morna.', inicio: daysAgoStr(45), termino: '' },
      { nome: 'Passiflora incarnata (Maracuja)', objetivo: 'Ansiedade leve a moderada, inquietude mental, nervosismo. Atua sinergicamente com a valeriana para melhora do sono. Mecanismo: modula receptores GABA-A e inibe a recaptação de GABA. Segura para uso prolongado. Indicada para os momentos de ansiedade profissional relatados pelo paciente.', dosagem: '200mg de extrato seco padronizado — 1 capsula. Pode usar ate 3x/dia em periodos de maior estresse. Efeito inicia em 30-60 minutos apos ingestão.', horário: '1 capsula a noite (junto com valeriana). Em dias de estresse, adicionar 1 capsula pela manha.', inicio: daysAgoStr(45), termino: '' },
      { nome: 'Ashwagandha — Withania somnifera (KSM-66)', objetivo: 'Adaptogeno de primeira linha para manejo do estresse crônico. Reduz cortisol em 25-30% (estudos clinicos). Melhora resistência ao estresse, função cognitiva sob pressão, qualidade do sono e composição corporal (aumento de massa muscular e redução de gordura). Forma KSM-66 e a mais estudada clinicamente com eficácia comprovada.', dosagem: '300mg de extrato KSM-66 (padronizado em 5% withanolidos) — 1 capsula. Ciclo recomendado: 8 semanas de uso + 2 semanas de pausa. Nãousar em hipertireoidismo.', horário: 'Manha apos café da manha — efeito adaptogeno ao longo do dia', inicio: daysAgoStr(30), termino: '' },
      { nome: 'Curcuma longa (Curcumina com Piperina)', objetivo: 'Potente anti-inflamatório natural (inibe NF-kB e COX-2). Protecao cardiovascular, hepática e articular. Efeito antioxidante superior a vitamina E. Piperina aumenta biodisponibilidade da curcumina em 2000%. Indicada como suporte ao perfil lipídico limitrofe e atividade física intensa.', dosagem: '500mg de curcumina + 5mg de piperina — 1 capsula. Tomar com refeição gordurosa para melhor absorcao.', horário: 'Almoco — junto com a refeição principal', inicio: daysAgoStr(15), termino: '' },
    ],
    homeopatia: [
      { nome: 'Ignatia amara 30CH', objetivo: 'Medicamento constitucional para perfil de paciente sensível, com tendência a somatizar emocoes. Atua na ansiedade situacional, nó na garganta (globus hystericus), suspiros frequentes e variabilidade de humor. Indicado para os momentos de estresse profissional intenso descritos pelo paciente, especialmente quando ha contencao emocional.', dosagem: '5 globulos sublinguais, 2 vezes ao dia (manha e noite). Deixar dissolver sob a lingua, longe das refeicoes (15min antes ou 30min apos). Evitar menta, canfora e café forte durante o tratamento.', horário: 'Manha ao acordar (em jejum) e noite antes de dormir', inicio: daysAgoStr(30), termino: '' },
      { nome: 'Nux vomica 12CH', objetivo: 'Tipo constitucional do profissional sobrecarregado — irritabilidade, impaciência, sensibilidade a estresse, disturbios digestivos funcionais (gastrite nervosa, constipação), tendência a excesso de trabalho e uso de estimulantes. Complementa Ignatia no manejo do estresse crônico profissional.', dosagem: '5 globulos sublinguais, 3 vezes ao dia. Manter longe de substâncias aromaticas fortes. Primeira melhora esperada em 7-14 dias. Reavaliar em 30 dias.', horário: 'Manha, tarde (14h) e noite — antes das refeicoes', inicio: daysAgoStr(30), termino: '' },
    ],
    florais_bach: [
      { nome: 'Rescue Remedy (Composto de Emergência — 5 florais)', objetivo: 'Composto de Star of Bethlehem, Rock Rose, Impatiens, Cherry Plum e Clematis. Para situacoes agudas de estresse, ansiedade, panico ou choque emocional. Atua como "pronto-socorro emocional" — nãosubstitui tratamento continuo mas oferece alivio imediato. Indicado para os momentos de pico de estresse profissional (reunioes importantes, prazos).', dosagem: '4 gotas diretamente sob a lingua ou diluidas em um gole de agua. Pode repetir a cada 15-30 minutos em situacoes agudas, ate 6 vezes ao dia. Nãotem contraindicacoes nem interacoes medicamentosas.', horário: 'Sob demanda — usar quando sentir ansiedade aguda, antes de reunioes estressantes ou situacoes de pressão', inicio: daysAgoStr(45), termino: '' },
      { nome: 'White Chestnut (Castanheiro Branco)', objetivo: 'Para pensamentos repetitivos, mente que nãopara, "ruminação mental" — especialmente a noite impedindo o sono. Ajuda a silenciar o dialogo interno excessivo e trazer clareza mental. Indicado específicamente para a dificuldade relatada pelo paciente de "desligar" do trabalho antes de dormir.', dosagem: '4 gotas em 500ml de agua, tomar ao longo do dia em pequenos goles. Alternativamente, 4 gotas diretamente sob a lingua 4 vezes ao dia. Pode combinar com Rescue Remedy se necessário.', horário: 'Diluir em garrafa de agua e tomar ao longo do dia. Dose extra a noite se pensamentos recorrentes impedirem o sono.', inicio: daysAgoStr(45), termino: '' },
    ],
  },
};

const MOCK_ALIMENTACAO = {
  alimentacao_data: [
    { id: 'ref_1', nome: 'Cafe da Manha', ordem: 1, data: JSON.stringify({ principal: [
      { alimento: 'Ovos mexidos com azeite', gramas: '120g', observação: 'Preparar com azeite extra virgem' },
      { alimento: 'Pao integral artesanal', gramas: '60g', observação: 'Preferir com sementes' },
      { alimento: 'Abacate amassado', gramas: '50g', observação: 'Temperar com limao e sal rosa' },
      { alimento: 'Cafe sem açúcar', gramas: '200ml', observação: 'Pode usar canela' },
      { alimento: 'Mamao papaya', gramas: '150g', observação: 'Com 1 colher de chia' },
    ], substituicoes: {} }) },
    { id: 'ref_2', nome: 'Lanche da Manha', ordem: 2, data: JSON.stringify({ principal: [
      { alimento: 'Banana', gramas: '120g', observação: '' },
      { alimento: 'Mix de castanhas', gramas: '30g', observação: 'Castanha-do-para, nozes, amendoas' },
    ], substituicoes: {} }) },
    { id: 'ref_3', nome: 'Almoco', ordem: 3, data: JSON.stringify({ principal: [
      { alimento: 'Arroz integral', gramas: '160g', observação: '' },
      { alimento: 'Feijao carioca', gramas: '80g', observação: '' },
      { alimento: 'Frango grelhado (peito)', gramas: '150g', observação: 'Temperar com ervas naturais' },
      { alimento: 'Salada verde mista', gramas: '100g', observação: 'Alface, rucula, agriao, tomate, pepino' },
      { alimento: 'Brocolis refogado', gramas: '80g', observação: 'Refogar rapidamente com alho' },
      { alimento: 'Azeite extra virgem', gramas: '10ml', observação: 'Regar a salada' },
    ], substituicoes: {} }) },
    { id: 'ref_4', nome: 'Lanche da Tarde', ordem: 4, data: JSON.stringify({ principal: [
      { alimento: 'Iogurte natural integral', gramas: '200ml', observação: 'Sem açúcar' },
      { alimento: 'Granola sem açúcar', gramas: '30g', observação: '' },
      { alimento: 'Morango', gramas: '100g', observação: '' },
    ], substituicoes: {} }) },
    { id: 'ref_5', nome: 'Jantar', ordem: 5, data: JSON.stringify({ principal: [
      { alimento: 'Salmao grelhado', gramas: '150g', observação: 'Temperar com limao, dill e azeite' },
      { alimento: 'Batata doce assada', gramas: '150g', observação: '' },
      { alimento: 'Salada de folhas verdes', gramas: '100g', observação: 'Com tomate cereja e cenoura ralada' },
      { alimento: 'Sopa de abobora', gramas: '200ml', observação: 'Com gengibre e curcuma' },
    ], substituicoes: {} }) },
  ],
};

const MOCK_ATIVIDADE_FISICA = {
  atividade_física_data: [
    { id: 'ex1', consulta_id: 'c1', paciente_id: 'p1', user_id: 'mock-médico-1', thread_id: null, tipo_treino: 'Musculação', grupo_muscular: 'Peito e Triceps', nome_exercício: 'Supino reto com barra', series: '4', repetições: '12', descanso: '60s', observacoes: 'Aumentar carga progressivamente. Manter escápulas retraídas.', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: '', nome_treino: 'Treino A - Peito/Triceps', created_at: daysAgo(0) },
    { id: 'ex2', consulta_id: 'c1', paciente_id: 'p1', user_id: 'mock-médico-1', thread_id: null, tipo_treino: 'Musculação', grupo_muscular: 'Peito e Triceps', nome_exercício: 'Crucifixo com halteres', series: '3', repetições: '15', descanso: '45s', observacoes: 'Amplitude completa, controlar a descida', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: '', nome_treino: 'Treino A - Peito/Triceps', created_at: daysAgo(0) },
    { id: 'ex3', consulta_id: 'c1', paciente_id: 'p1', user_id: 'mock-médico-1', thread_id: null, tipo_treino: 'Musculação', grupo_muscular: 'Peito e Triceps', nome_exercício: 'Triceps pulley', series: '3', repetições: '15', descanso: '45s', observacoes: 'Manter cotovelos fixos ao lado do corpo', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: '', nome_treino: 'Treino A - Peito/Triceps', created_at: daysAgo(0) },
    { id: 'ex4', consulta_id: 'c1', paciente_id: 'p1', user_id: 'mock-médico-1', thread_id: null, tipo_treino: 'Musculação', grupo_muscular: 'Costas e Biceps', nome_exercício: 'Remada curvada com barra', series: '4', repetições: '10', descanso: '60s', observacoes: 'Manter coluna neutra, puxar para o umbigo', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: '', nome_treino: 'Treino B - Costas/Biceps', created_at: daysAgo(0) },
    { id: 'ex5', consulta_id: 'c1', paciente_id: 'p1', user_id: 'mock-médico-1', thread_id: null, tipo_treino: 'Musculação', grupo_muscular: 'Costas e Biceps', nome_exercício: 'Puxada frontal', series: '3', repetições: '12', descanso: '45s', observacoes: 'Pegar na largura dos ombros, puxar ate o peito', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: '', nome_treino: 'Treino B - Costas/Biceps', created_at: daysAgo(0) },
    { id: 'ex6', consulta_id: 'c1', paciente_id: 'p1', user_id: 'mock-médico-1', thread_id: null, tipo_treino: 'Musculação', grupo_muscular: 'Costas e Biceps', nome_exercício: 'Rosca direta com barra', series: '3', repetições: '12', descanso: '45s', observacoes: '', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: '', nome_treino: 'Treino B - Costas/Biceps', created_at: daysAgo(0) },
    { id: 'ex7', consulta_id: 'c1', paciente_id: 'p1', user_id: 'mock-médico-1', thread_id: null, tipo_treino: 'Musculação', grupo_muscular: 'Pernas', nome_exercício: 'Agachamento livre', series: '4', repetições: '10', descanso: '90s', observacoes: 'Descer ate 90 graus. Manter joelhos alinhados.', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: 'Monitorar pressão arterial antes do treino de pernas', nome_treino: 'Treino C - Pernas', created_at: daysAgo(0) },
    { id: 'ex8', consulta_id: 'c1', paciente_id: 'p1', user_id: 'mock-médico-1', thread_id: null, tipo_treino: 'Musculação', grupo_muscular: 'Pernas', nome_exercício: 'Leg press 45°', series: '3', repetições: '15', descanso: '60s', observacoes: 'Nãotravar os joelhos na extensao', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: '', nome_treino: 'Treino C - Pernas', created_at: daysAgo(0) },
    { id: 'ex9', consulta_id: 'c1', paciente_id: 'p1', user_id: 'mock-médico-1', thread_id: null, tipo_treino: 'Aeróbico', grupo_muscular: 'Cardio', nome_exercício: 'Caminhada em esteira', series: '1', repetições: '30min', descanso: '-', observacoes: 'Velocidade 5.5-6.5 km/h. Inclinação 2-3%. FC alvo: 120-140bpm.', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: 'Monitorar pressão antes e apos. Hidratar-se durante o exercício.', nome_treino: 'Cardio', created_at: daysAgo(0) },
    { id: 'ex10', consulta_id: 'c1', paciente_id: 'p1', user_id: 'mock-médico-1', thread_id: null, tipo_treino: 'Aeróbico', grupo_muscular: 'Cardio', nome_exercício: 'Bicicleta ergométrica', series: '1', repetições: '20min', descanso: '-', observacoes: 'Intensidade moderada. Alternar com caminhada nos dias de treino cardio.', treino_atual: true, proximo_treino: false, ultimo_treino: false, alertas_importantes: '', nome_treino: 'Cardio', created_at: daysAgo(0) },
  ],
};

const MOCK_SINTESE = {
  sintese: 'Paciente Joao Silva, 41 anos, hipertenso controlado com Losartana 50mg, em acompanhamento nutricional e de atividade física desde janeiro/2026. Apresentou perda de 4kg no periodo (84kg → 80kg), com melhora significativa nos indicadores de saude.',
  tres_linhas: 'Hipertensao controlada + sobrepeso em redução + dislipidemia leve. Estresse profissional como fator perpetuador. Excelente adesão terapêutica com prognóstico favorável.',
  eixo_causal_principal: 'Estresse profissional crônico → ativação simpatica → HAS + dislipidemia + ganho ponderal. Sedentarismo como fator agravante. Intervencao atual quebrando o ciclo.',
  perpetuadores: 'Carga de trabalho elevada, dificuldade em delegar, consumo de cafeína excessivo, exposição a telas antes de dormir',
  achados_críticos_urgentes: 'Nenhum',
  achados_críticos_importantes: 'LDL limitrofe (120mg/dL) — reavaliar em 90 dias. Vitamina D subótima (28ng/mL) — suplementacao ja iniciada.',
  psicoemocional: 'Ansiedade leve de performance profissional. Tendência a somatização cervical. Boa resiliência e rede de suporte. Sem indicação de farmacoterapia psiquiatrica.',
  intervencao_imediata: 'Manter tratamento atual. Reforcar gestao de estresse (mindfulness + respiração). Ajustar higiene do sono.',
  proximas_etapas: '1. Exames laboratoriais em 90 dias\n2. Reavaliar LDL — considerar estatina se >130\n3. Dosagem de Vitamina D de controle\n4. Avaliação de composição corporal (bioimpedância)',
  exames_faltantes: 'Vitamina B12, ferritina, acido fólico, insulina basal, HOMA-IR',
  encaminhar: 'TCC breve para manejo de estresse (8-12 sessoes) — nãourgente',
  pontos_atencao: 'LDL limitrofe. Estresse profissional moderado. Tendência a pular lanche da tarde. Consumo de café acima do ideal.',
  prognóstico: 'Favoravel — alta probabilidade de atingir metas com manutencao da adesão atual. Risco cardiovascular em redução.',
  complexidade: 'Moderada',
  urgência: 'Baixa — quadro estável e em melhoria',
  prontidao_mudanca: 'Alta — paciente em fase de acao/manutencao (modelo transteorico)',
  confiabilidade: 'Alta — dados clinicos, laboratoriais e autorreferidos concordantes',
  recomendacoes: '1. Manter Losartana 50mg\n2. Plano alimentar 1800kcal, proteina 1.8g/kg\n3. Musculação 3x + cardio 2x/semana\n4. Suplementação: D3 + Omega3 + Mg + Zn + B12 + CoQ10\n5. Fitoterapia: Valeriana + Ashwagandha + Curcumina\n6. Mindfulness 10min/dia + respiração 3x/dia\n7. Higiene do sono: sem telas 1h antes\n8. Exames em 90 dias\n9. Retorno em 90 dias',
};

// ─── MOCK ACOMPANHAMENTO (daily data for 7 days) ────────────
const MOCK_ACOMPANHAMENTO = (() => {
  const days = Array.from({ length: 7 }, (_, i) => daysAgoStr(6 - i));
  return {
    periodo: { inicio: days[0], fim: days[6] },
    calorias: { total: 12840, proteinas: 4280, lipidios: 3210, carboidratos: 5350 },
    sintomas: [
      { nome: 'Dor de cabeca', frequência: 3 },
      { nome: 'Insonia', frequência: 2 },
      { nome: 'Fadiga', frequência: 2 },
    ],
    nutrientes_diário: days.map((d, i) => ({
      date: d,
      proteina: 500 + Math.floor(Math.random() * 200),
      lipidios: 350 + Math.floor(Math.random() * 150),
      carboidratos: 650 + Math.floor(Math.random() * 250),
    })),
    atividade_diário: days.map((d, i) => ({
      date: d,
      calorias_queimadas: 200 + Math.floor(Math.random() * 300),
    })),
    peso_diário: days.map((d, i) => ({
      date: d,
      peso: 82 - i * 0.15 + Math.random() * 0.3,
    })),
    hidratação_diário: days.map((d, i) => ({
      date: d,
      ml: 1500 + Math.floor(Math.random() * 1200),
    })),
    antropometria: {
      peso_atual: 80.5,
      altura: 178,
      imc: 25.4,
      classificação_imc: 'Sobrepeso',
      circunferência_abdominal: 92,
      circunferência_quadril: 100,
      circunferência_braco: 33,
      percentual_gordura: 22.5,
    },
  };
})();

// ─── ENDPOINT MATCHER ────────────────────────────────────────

function matchEndpoint(endpoint: string, method: string): any {
  // Strip leading slashes and query string for matching
  const [path] = endpoint.replace(/^\/+/, '').split('?');

  // Dashboard
  if (path === 'dashboard') return { data: MOCK_DASHBOARD };

  // Patients
  if (path === 'patients' || endpoint.startsWith('/patients?') || endpoint.startsWith('patients?')) {
    const url = new URL(endpoint.replace(/^\/+/, ''), 'http://x');
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '20');
    const search = (url.searchParams.get('search') || '').toLowerCase();
    const status = url.searchParams.get('status') || 'all';
    const scope = url.searchParams.get('scope') || 'meus';
    let filtered = scope === 'encaminhamentos'
      ? MOCK_PATIENTS.filter(p => p.id.startsWith('enc-p-'))
      : MOCK_PATIENTS.filter(p => !p.id.startsWith('enc-p-'));
    if (search) filtered = filtered.filter(p => p.name.toLowerCase().includes(search) || (p.email||'').toLowerCase().includes(search) || (p.phone||'').includes(search));
    if (status !== 'all') filtered = filtered.filter(p => p.status === status);
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const start = (page - 1) * limit;
    return { patients: filtered.slice(start, start + limit), pagination: { page, limit, total, totalPages } };
  }
  if (path.match(/^patients\/[^/]+\/metrics/)) return { metrics: MOCK_PATIENT_METRICS };
  if (path.match(/^patients\/[^/]+\/acompanhamento/)) return { data: MOCK_ACOMPANHAMENTO };
  if (path.match(/^patients\/[^/]+\/anamneses$/)) return { anamneses: MOCK_ANAMNESES_LIST };
  if (path.match(/^patients\/[^/]+$/)) {
    const id = path.split('/')[1];
    return { patient: MOCK_PATIENTS.find(p => p.id === id) || MOCK_PATIENTS[0] };
  }

  // Consultations
  if (path === 'consultations') {
    const cUrl = new URL(endpoint.replace(/^\/+/, ''), 'http://x');
    const page = parseInt(cUrl.searchParams.get('page') || '1');
    const limit = parseInt(cUrl.searchParams.get('limit') || '10');
    const scope = cUrl.searchParams.get('scope') || 'minhas';
    const source = scope === 'encaminhamentos'
      ? MOCK_CONSULTATIONS.filter(c => c.id.startsWith('enc-c-'))
      : MOCK_CONSULTATIONS.filter(c => !c.id.startsWith('enc-c-'));
    const total = source.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const start = (page - 1) * limit;
    return { consultations: source.slice(start, start + limit), pagination: { page, limit, total, totalPages } };
  }
  if (path.match(/^consultations\/[^/]+$/)) {
    const id = path.split('/')[1];
    const c = MOCK_CONSULTATIONS.find(x => x.id === id) || MOCK_CONSULTATIONS[0];
    return { data: { consultation: c }, consultation: c };
  }

  // Anamnese
  if (path.match(/^anamnese\/anamnese-inicial/)) return { anamnese: MOCK_ANAMNESE, emailLocked: false };
  if (path.match(/^anamnese\//)) return {
    objetivos_queixas: {
      saude_geral_percebida_como_descreve_saude: 'Boa no geral, com episodios de cansaco e tensao muscular relacionados ao trabalho',
      saude_geral_percebida_como_define_bem_estar: 'Equilíbrio entre corpo, mente e relacoes pessoais',
      saude_geral_percebida_avaliação_saude_emocional_mental: 'Estavel, com momentos de ansiedade profissional',
      queixa_principal: 'Hipertensao arterial e sobrepeso que nãoconseguia controlar sozinho',
      sub_queixas: 'Cansaco no final do dia, tensao no pescoco e ombros, dificuldade para dormir em dias estressantes',
      impacto_queixas_vida_como_afeta_vida_diaria: 'Disposição reduzida para atividades de lazer, irritabilidade com familia',
      impacto_queixas_vida_limitacoes_causadas: 'Evitava atividade física, alimentacao desregulada por falta de tempo',
      impacto_queixas_vida_areas_impactadas: 'Trabalho, sono, vida social, autoestima',
      problemas_deseja_resolver: 'Controlar pressão sem aumentar medicação, perder peso de forma saudável, ter mais energia',
      expectativas_tratamento_expectativa_específica: 'Ter um plano personalizado que se encaixe na rotina de trabalho',
      expectativas_tratamento_ja_buscou_tratamentos_similares: 'Sim',
      expectativas_tratamento_quais_tratamentos_anteriores: 'Nutricionista convencional ha 2 anos (abandonou), academia (desistiu apos 3 meses)',
      compreensao_sobre_causa_compreensao_paciente: 'Acredita que o estresse e a raiz dos problemas, mas reconhece habitos alimentares ruins',
      compreensao_sobre_causa_fatores_externos_influenciando: 'Carga de trabalho, viagens frequentes, falta de tempo para cozinhar',
      projeto_de_vida_corporal: 'Ter um corpo funcional e saudável, com energia para acompanhar os filhos',
      projeto_de_vida_espiritual: 'Encontrar mais momentos de paz e reflexao no dia a dia',
      projeto_de_vida_familiar: 'Ser mais presente com a familia, menos irritável',
      projeto_de_vida_profissional: 'Manter a carreira sem sacrificar a saude',
      projeto_de_vida_sonhos: 'Correr uma meia maratona, viajar de bicicleta com os filhos',
      nível_motivacao: 'Alto (8/10)',
      prontidao_para_mudanca: 'Fase de acao — ja implementando mudancas ativas',
      mudancas_considera_necessarias: 'Melhorar alimentacao, reduzir estresse, dormir melhor, manter exercício regular',
    },
    histórico_risco: {
      doencas_atuais_confirmadas: 'Hipertensao arterial essencial (diagnósticada em 2022), dislipidemia mista (2024)',
      doencas_infância_adolescência: 'Sem doencas relevantes na infância. Varicela aos 6 anos.',
      antecedentes_familiares_pai: 'Hipertensao arterial, diabetes tipo 2 (diagnósticado aos 55 anos)',
      antecedentes_familiares_mae: 'Hipotireoidismo, artrite reumatoide',
      antecedentes_familiares_irmaos: 'Irma com sobrepeso e pre-diabetes',
      antecedentes_familiares_avos_paternos: 'Avo paterno: infarto aos 68 anos. Avo paterna: diabetes tipo 2',
      antecedentes_familiares_avos_maternos: 'Avo materna: hipertensão. Avo materno: saudável ate 82 anos',
      antecedentes_familiares_causas_morte_avos: 'Avo paterno: IAM. Demais: causas naturais apos 80 anos',
      condicoes_genéticas_conhecidas: 'Nenhuma identificada',
      cirurgias_procedimentos: 'Apendicectomia aos 18 anos (sem intercorrências)',
      medicacoes_atuais: 'Losartana 50mg 1x/dia',
      medicacoes_continuas: 'Losartana 50mg desde 2022',
      ja_usou_corticoides: 'Nao',
      alergias_intolerâncias_conhecidas: 'Dipirona (urticaria)',
      alergias_intolerâncias_suspeitas: 'Lactose (leve desconforto com leite puro, tolera derivados)',
      exposição_toxica: 'Nenhuma exposição ocupacional ou ambiental relevante',
      histórico_peso_variação_ao_longo_vida: 'Peso estável ate 35 anos (~75kg). Ganho gradual apos inicio de cargo gerencial (75→84kg em 6 anos)',
      histórico_peso_peso_maximo_atingido: '84kg (janeiro/2026)',
      histórico_peso_peso_minimo_atingido: '72kg (aos 25 anos)',
      tentativas_tratamento_anteriores: 'Nutricionista em 2024 (3 meses, abandonou por falta de personalização). Academia em 2023 (desistiu apos 3 meses por falta de motivacao).',
    },
    observação_clinica_lab: {
      quando_sintomas_comecaram: 'Hipertensao diagnósticada em 2022 durante check-up de rotina. Ganho de peso progressivo desde 2020.',
      ha_algum_padrao_temporal: 'Piora de sintomas (tensao, cansaco) em periodos de entrega de projetos no trabalho',
      eventos_que_agravaram: 'Promocao para cargo gerencial em 2020, pandemia (sedentarismo), nascimento do segundo filho (2021)',
      intensidade_dor_desconforto: '3/10 (tensao cervical crônica leve)',
      nível_energia_diaria: '7/10 (melhora significativa apos inicio do tratamento)',
      sistema_gastrointestinal_intestino: 'Funcionamento regular (1-2x/dia)',
      sistema_gastrointestinal_habito_intestinal: 'Bristol 4 (normal)',
      sistema_gastrointestinal_digestão: 'Boa, com leve distensao pos-prandial ocasional',
      sistema_gastrointestinal_gases: 'Ocasionais, sem desconforto significativo',
      sistema_musculoesquelético_dores: 'Tensao cervical crônica leve',
      sistema_musculoesquelético_localização: 'Regiao cervical e trapezio bilateral',
      sistema_musculoesquelético_postura: 'Leve anteriorização de ombros',
      pele_faneros_pele: 'Normal, hidratada',
      pele_faneros_cabelo: 'Normal, sem queda excessiva',
      pele_faneros_unhas: 'Normais',
      pele_faneros_hidratação: 'Adequada',
      sistema_neurológico_mental_memoria: 'Preservada',
      sistema_neurológico_mental_concentração: 'Boa, com leve queda em periodos de estresse',
      sistema_neurológico_mental_sono_qualidade: '7/10 — boa na maioria das noites',
      sistema_neurológico_mental_energia: '7/10 — melhora progressiva',
      medidas_antropometricas_peso_atual: '80kg',
      medidas_antropometricas_altura: '178cm',
      medidas_antropometricas_imc: '25.2',
      medidas_antropometricas_pressão_arterial: '120/80 mmHg (com medicação)',
    },
    historia_vida: {
      narrativa_sintese: 'Paciente nascido em familia de classe media, infância estável em São Paulo. Pais presentes e acolhedores. Bom desempenho acadêmico. Formou-se em engenharia aos 23 anos. Carreira ascendente com promocao a gerente aos 35 anos, que marcou inicio do ganho de peso e estresse crônico. Casou aos 28 anos, dois filhos (8 e 5 anos). Relação conjugal estável e de suporte mutuo.',
      eventos_vida_marcantes: 'Promoção a gerente (2020) — marco de inicio dos sintomas. Nascimento do segundo filho (2021) — alegria mas aumento de responsabilidades. Diagnóstico de hipertensão (2022) — "acordou" para a saude.',
      episodios_estresse_extremo_trauma: 'Nenhum trauma significativo. Estresse crônico profissional nos ultimos 5 anos como principal fator.',
      trilha_do_conflito_concepcao_gestação: 'Gestação planejada, sem intercorrências',
      trilha_do_conflito_0_7_anos: 'Desenvolvimento normal, familia presente, sem eventos traumáticos',
      trilha_do_conflito_7_14_anos: 'Adaptação escolar boa, inicio de pratica esportiva (futebol)',
      trilha_do_conflito_14_21_anos: 'Adolescencia sem conflitos maiores, vestibular e ingresso na engenharia',
      trilha_do_conflito_21_28_anos: 'Formatura, inicio da carreira, casamento — fase de construção',
      trilha_do_conflito_28_mais_anos: 'Crescimento profissional, filhos, promocao gerencial — fase de consolidação com sobrecarga',
      pontos_traumáticos: 'Nenhum ponto traumático identificado',
      padroes_repetitivos: 'Tendência a se sobrecarregar de responsabilidades, dificuldade em dizer nao',
    },
    setenios_eventos: {
      concepcao_gestação_planejamento: 'Planejada, desejada',
      concepcao_gestação_ambiente_gestacional: 'Tranquilo, estável',
      concepcao_gestação_saude_mae_gestação: 'Boa, sem complicacoes',
      nascimento_tipo_parto: 'Normal',
      nascimento_aleitamento_materno: 'Ate 6 meses (exclusivo) + 12 meses (complementar)',
      nascimento_primeiros_anos_saude: 'Desenvolvimento neuropsicomotor normal, vacinação em dia',
      infância_saude_desenvolvimento: 'Saudável, ativo, sem doencas crônicas',
      infância_eventos_significativos: 'Entrada na escola aos 4 anos — boa adaptação',
      segunda_infância_saude: 'Saudável, inicio de pratica esportiva',
      segunda_infância_eventos_significativos: 'Mudanca de escola aos 10 anos — adaptação rapida',
      adolescência_saude_puberdade: 'Puberdade normal, sem intercorrências',
      adolescência_eventos_significativos: 'Vestibular, escolha profissional',
      adultez_jovem_saude: 'Saudável, sem medicacoes',
      adultez_jovem_eventos_significativos: 'Formatura em engenharia, primeiro emprego, casamento',
      ciclos_posteriores_saude: 'Inicio de ganho de peso e estresse, diagnóstico de HAS',
      ciclos_posteriores_eventos_significativos: 'Nascimento dos filhos, promocao gerencial',
    },
    ambiente_contexto: {
      contexto_familiar_estado_civil: 'Casado ha 13 anos',
      contexto_familiar_filhos: '2 filhos (8 e 5 anos)',
      contexto_familiar_dinâmica_familiar: 'Estavel e acolhedora, esposa como principal rede de apoio',
      rede_suporte_amigos_proximos: '3-4 amigos proximos, encontros semanais',
      rede_suporte_comunidade: 'Participa de grupo de corrida aos sabados',
      trabalho_ocupação_situação_atual: 'Gerente de engenharia em empresa de tecnologia',
      trabalho_ocupação_satisfação: '7/10 — gosta do trabalho mas se sente sobrecarregado',
      trabalho_ocupação_horas_semana: '45-50 horas/semana',
      trabalho_ocupação_ambiente_físico: 'Escritório com ar condicionado, trabalho sentado, tela de computador',
      moradia_seguranca_tipo: 'Apartamento proprio',
      moradia_seguranca_condicoes: 'Boas condicoes de higiene e seguranca',
      moradia_seguranca_financeira: 'Estavel',
      fatores_estressores: 'Carga de trabalho, prazos, reunioes excessivas',
      fatores_externos_saude: 'Poluição urbana (nível moderado), ruido do transito',
    },
    sensação_emocoes: {
      emocoes_predominantes: 'Determinação, leve ansiedade, satisfação com progressos',
      sensacoes_corporais: 'Tensao cervical em momentos de estresse, sensação de peso pos-prandial ocasional',
      palavras_chave_emocionais: 'Responsabilidade, pressão, superação, cuidado',
      expressão_controle_emocional: 'Tendência a conter emocoes negativas, expressando-as como irritabilidade',
      expressão_frequência_choro: 'Raro',
      expressão_riso_alegria: 'Frequente, especialmente com familia e amigos',
      conexao_corpo_mente_percebe_manifestacoes_corporais_emocoes: 'Sim — reconhece que tensao cervical piora com estresse',
      conexao_corpo_mente_exemplos: 'Quando tem prazos apertados, sente tensao no pescoco e ombros. Quando esta relaxado (ferias), dores desaparecem.',
    },
    preocupacoes_crencas: {
      como_percebe_problema: 'Reconhece como algo gerenciável com orientação profissional',
      compreensao_sobre_causa_sintomas: 'Atribui ao estresse e estilo de vida sedentário dos ultimos anos',
      crencas_saude_natureza_problema: 'Acredita que e reversível com mudancas de habitos',
      crencas_saude_crenca_cura: 'Confiante na possibilidade de controlar sem aumentar medicacoes',
      barreiras_percebidas_tratamento: 'Tempo limitado por causa do trabalho, viagens profissionais ocasionais',
      aspectos_plano_parecem_desafiadores: 'Manter alimentacao saudável em viagens de trabalho, nãopular refeicoes',
    },
    reino_miasma: {
      reino_predominante: 'Animal',
      justificativa_reino: 'Linguagem competitiva, dinâmica hierárquica no trabalho, necessidade de afirmação e reconhecimento profissional',
      características_identificadas: 'Competitividade, lideranca, sensibilidade a hierarquia, resposta fight-or-flight ao estresse',
      miasma_principal: 'Psorico',
      justificativa_miasma: 'Luta ativa contra o problema, otimismo quanto a cura, esperanca de retorno ao estado saudável',
      analise_miasma_energia: 'Energia direcionada para superação — paciente luta ativamente contra os sintomas',
      analise_miasma_luta: 'Luta ativa e confiante — acredita na possibilidade de resolver',
      analise_detalhada_reino_animal_palavras_usadas: 'Competição, superação, ataque, defesa, sobrevivência, território',
      analise_detalhada_reino_animal_descreve_sensacoes_como: 'Descreve como sendo "atacado" pelo estresse, "lutando" para manter o equilibrio',
      implicacoes_terapêuticas_comunicação: 'Linguagem direta, objetiva, orientada a resultados e metas claras',
      implicacoes_terapêuticas_abordagem: 'Abordagem pratica com metas mensuráveis e feedback regular de progresso',
      implicacoes_terapêuticas_outras_terapias_alinhadas: 'TCC (orientada a metas), mindfulness (controle da reatividade), exercício físico competitivo (corrida com metas)',
      padrao_discurso: 'Discurso organizado, lógico, orientado a solucoes. Usa metaforas de batalha e competição.',
    },
  };
  if (path.match(/^cadastro-anamnese\//)) return { cadastro: MOCK_ANAMNESE };

  // Solutions
  if (path.match(/^solução-mentalidade\//)) return MOCK_MENTALIDADE;
  if (path.match(/^solução-suplementacao\//)) return MOCK_SUPLEMENTACAO;
  if (path.match(/^alimentacao\//)) return MOCK_ALIMENTACAO;
  if (path.match(/^atividade-física\//)) return MOCK_ATIVIDADE_FISICA;
  if (path.match(/^lista-exercícios-físicos/)) return { exercícios: [{ nome: 'Supino reto' }, { nome: 'Agachamento' }, { nome: 'Remada curvada' }, { nome: 'Desenvolvimento' }, { nome: 'Leg press' }] };

  // Diagnóstico
  if (path.match(/^diagnóstico\//)) return MOCK_DIAGNOSTICO;

  // Sintese
  if (path.match(/^sintese-analítica\//)) return MOCK_SINTESE;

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
  if (path.match(/^médico|^doctor/)) return { data: MOCK_DASHBOARD.médico };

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
