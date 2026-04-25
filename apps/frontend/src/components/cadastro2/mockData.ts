// Mock data — cadastros 2.0 sem ligação com backend.
import type {
  Alimento,
  Paciente,
  Refeicao,
  Treino,
  Prescricao,
} from './types';

// ─── Pacientes ────────────────────────────────────────────────────────────────
export const MOCK_PACIENTES: Paciente[] = [
  { id: 'p1', name: 'Ana Clara Souza', email: 'ana.clara@email.com', phone: '(11) 98877-1122', city: 'São Paulo', state: 'SP', gender: 'F', status: 'active', created_at: '2025-11-12T10:00:00Z', anamnese: { status: 'preenchida' } },
  { id: 'p2', name: 'Bruno Martins', email: 'bruno.martins@email.com', phone: '(21) 99112-3344', city: 'Rio de Janeiro', state: 'RJ', gender: 'M', status: 'active', created_at: '2025-11-20T09:30:00Z', anamnese: { status: 'pendente' } },
  { id: 'p3', name: 'Carla Nunes', email: 'carla.nunes@email.com', phone: '(31) 99876-5432', city: 'Belo Horizonte', state: 'MG', gender: 'F', status: 'active', created_at: '2025-12-03T14:15:00Z', anamnese: { status: 'preenchida' } },
  { id: 'p4', name: 'Diego Oliveira', email: 'diego.oliveira@email.com', phone: '(41) 98123-7654', city: 'Curitiba', state: 'PR', gender: 'M', status: 'active', created_at: '2025-12-18T08:45:00Z', anamnese: { status: 'pendente' } },
  { id: 'p5', name: 'Elisa Ferreira', email: 'elisa.ferreira@email.com', phone: '(51) 99445-8899', city: 'Porto Alegre', state: 'RS', gender: 'F', status: 'inactive', created_at: '2026-01-05T16:20:00Z', anamnese: { status: 'preenchida' } },
  { id: 'p6', name: 'Fábio Ribeiro', email: 'fabio.ribeiro@email.com', phone: '(61) 99778-2233', city: 'Brasília', state: 'DF', gender: 'M', status: 'active', created_at: '2026-01-22T11:05:00Z', anamnese: { status: 'preenchida' } },
];

// ─── Alimentos ────────────────────────────────────────────────────────────────
export const MOCK_ALIMENTOS: Alimento[] = [
  { id: 'a1', doctor_id: 'demo', nome: 'Peito de frango grelhado', categoria: 'Carnes e derivados', porcao: '100g', calorias: 165, proteinas: 31, carboidratos: 0, gorduras: 3.6, fibras: 0, favorito: true, tags: ['proteína', 'low-carb'] },
  { id: 'a2', doctor_id: 'demo', nome: 'Arroz integral cozido', categoria: 'Cereais e derivados', porcao: '100g', calorias: 124, proteinas: 2.6, carboidratos: 25.8, gorduras: 1, fibras: 2.7, favorito: true, tags: ['integral', 'fibra'] },
  { id: 'a3', doctor_id: 'demo', nome: 'Batata doce cozida', categoria: 'Tubérculos, raízes e derivados', porcao: '100g', calorias: 86, proteinas: 1.6, carboidratos: 20.1, gorduras: 0.1, fibras: 3, favorito: false, tags: ['pré-treino'] },
  { id: 'a4', doctor_id: 'demo', nome: 'Ovo de galinha cozido', categoria: 'Ovos e derivados', porcao: '50g', calorias: 78, proteinas: 6.3, carboidratos: 0.6, gorduras: 5.3, fibras: 0, favorito: true, tags: ['proteína'] },
  { id: 'a5', doctor_id: 'demo', nome: 'Banana prata', categoria: 'Frutas e derivados', porcao: '100g', calorias: 98, proteinas: 1.3, carboidratos: 26, gorduras: 0.1, fibras: 2, favorito: false, tags: ['carboidrato', 'pré-treino'] },
  { id: 'a6', doctor_id: 'demo', nome: 'Aveia em flocos', categoria: 'Cereais e derivados', porcao: '30g', calorias: 117, proteinas: 4.1, carboidratos: 20, gorduras: 2, fibras: 3, favorito: true, tags: ['fibra', 'café da manhã'] },
  { id: 'a7', doctor_id: 'demo', nome: 'Salmão grelhado', categoria: 'Pescados e frutos do mar', porcao: '100g', calorias: 208, proteinas: 22, carboidratos: 0, gorduras: 13, fibras: 0, favorito: false, tags: ['ômega-3'] },
  { id: 'a8', doctor_id: 'demo', nome: 'Brócolis cozido', categoria: 'Verduras, hortaliças e derivados', porcao: '100g', calorias: 35, proteinas: 2.4, carboidratos: 7.2, gorduras: 0.4, fibras: 3.4, favorito: false, tags: ['vitaminas'] },
  { id: 'a9', doctor_id: 'demo', nome: 'Iogurte natural desnatado', categoria: 'Leite e derivados', porcao: '170g', calorias: 76, proteinas: 8.5, carboidratos: 11, gorduras: 0.2, fibras: 0, favorito: true, tags: ['probiótico'] },
  { id: 'a10', doctor_id: 'demo', nome: 'Feijão preto cozido', categoria: 'Leguminosas e derivados', porcao: '100g', calorias: 132, proteinas: 8.9, carboidratos: 23.7, gorduras: 0.5, fibras: 8.4, favorito: false, tags: ['ferro', 'fibra'] },
];

// ─── Refeições ────────────────────────────────────────────────────────────────
const now = '2026-03-15T10:00:00Z';
export const MOCK_REFEICOES: Refeicao[] = [
  { id: 'r1', doctor_id: 'demo', nome: 'Café da manhã fitness', categoria: 'Cafe da manha', descricao: 'Rico em proteínas e fibras', favorito: true, tags: ['proteína', 'fibra'], created_at: now, updated_at: now, alimentos: [] },
  { id: 'r2', doctor_id: 'demo', nome: 'Almoço balanceado', categoria: 'Almoco', descricao: 'Prato completo: proteína, carbo e salada', favorito: true, tags: ['completo'], created_at: now, updated_at: now, alimentos: [] },
  { id: 'r3', doctor_id: 'demo', nome: 'Pré-treino rápido', categoria: 'Pre-treino', descricao: 'Energia antes do treino', favorito: false, tags: ['pré-treino', 'carbo'], created_at: now, updated_at: now, alimentos: [] },
  { id: 'r4', doctor_id: 'demo', nome: 'Pós-treino proteico', categoria: 'Pos-treino', descricao: 'Recuperação muscular', favorito: true, tags: ['proteína', 'pós-treino'], created_at: now, updated_at: now, alimentos: [] },
  { id: 'r5', doctor_id: 'demo', nome: 'Lanche da tarde low-carb', categoria: 'Lanche da tarde', descricao: 'Snack saudável sem picos de glicemia', favorito: false, tags: ['low-carb'], created_at: now, updated_at: now, alimentos: [] },
  { id: 'r6', doctor_id: 'demo', nome: 'Jantar leve', categoria: 'Jantar', descricao: 'Refeição leve noturna', favorito: false, tags: ['leve'], created_at: now, updated_at: now, alimentos: [] },
];

// ─── Treinos ──────────────────────────────────────────────────────────────────
export const MOCK_TREINOS: Treino[] = [
  { id: 't1', doctor_id: 'demo', nome: 'Hipertrofia — Peito e tríceps', categoria: 'Musculação', descricao: 'Treino A de push', favorito: true, tags: ['push', 'hipertrofia'], created_at: now, updated_at: now, exercicios: [] },
  { id: 't2', doctor_id: 'demo', nome: 'Hipertrofia — Costas e bíceps', categoria: 'Musculação', descricao: 'Treino B de pull', favorito: true, tags: ['pull', 'hipertrofia'], created_at: now, updated_at: now, exercicios: [] },
  { id: 't3', doctor_id: 'demo', nome: 'Pernas e glúteos', categoria: 'Musculação', descricao: 'Treino de membros inferiores', favorito: false, tags: ['legs'], created_at: now, updated_at: now, exercicios: [] },
  { id: 't4', doctor_id: 'demo', nome: 'HIIT 20 min', categoria: 'HIIT', descricao: 'Queima calórica intensa', favorito: false, tags: ['cardio', 'hiit'], created_at: now, updated_at: now, exercicios: [] },
  { id: 't5', doctor_id: 'demo', nome: 'Mobilidade e alongamento', categoria: 'Alongamento', descricao: 'Recuperação ativa', favorito: false, tags: ['mobilidade'], created_at: now, updated_at: now, exercicios: [] },
  { id: 't6', doctor_id: 'demo', nome: 'Funcional iniciante', categoria: 'Funcional', descricao: 'Treino full-body para iniciantes', favorito: true, tags: ['iniciante', 'funcional'], created_at: now, updated_at: now, exercicios: [] },
];

// ─── Prescrições ──────────────────────────────────────────────────────────────
export const MOCK_PRESCRICOES: Prescricao[] = [
  { id: 'ps1', _tipo: 'suplementos', dosagem: '1 scoop (30g)', horarios: ['Pós-treino'], descricao: 'Whey concentrado', favorito: true, created_at: now, catalogo_suplementos: { id: 's1', nome: 'Whey Protein', tipo: 'Proteína', objetivo: 'Hipertrofia' } },
  { id: 'ps2', _tipo: 'suplementos', dosagem: '5g', horarios: ['Pré-treino'], descricao: 'Monohidratada', favorito: true, created_at: now, catalogo_suplementos: { id: 's2', nome: 'Creatina', tipo: 'Aminoácido', objetivo: 'Força' } },
  { id: 'ps3', _tipo: 'suplementos', dosagem: '1000mg', horarios: ['Café da manhã'], descricao: 'Ômega-3 EPA/DHA', favorito: false, created_at: now, catalogo_suplementos: { id: 's3', nome: 'Ômega-3', tipo: 'Ácido graxo', objetivo: 'Saúde cardiovascular' } },
  { id: 'pf1', _tipo: 'fitoterapicos', dosagem: '2 cápsulas', horarios: ['Noite'], descricao: 'Raiz de valeriana', favorito: false, created_at: now, catalogo_fitoterapicos: { id: 'f1', nome: 'Valeriana', tipo: 'Calmante', objetivo: 'Melhora do sono' } },
  { id: 'pf2', _tipo: 'fitoterapicos', dosagem: '500mg', horarios: ['Almoço'], descricao: 'Anti-inflamatório natural', favorito: true, created_at: now, catalogo_fitoterapicos: { id: 'f2', nome: 'Cúrcuma', tipo: 'Anti-inflamatório', objetivo: 'Redução de inflamação' } },
];

export const MOCK_PRESCRICOES_SUPL = MOCK_PRESCRICOES.filter((p) => p._tipo === 'suplementos');
export const MOCK_PRESCRICOES_FITO = MOCK_PRESCRICOES.filter((p) => p._tipo === 'fitoterapicos');

// ─── Equipe (médicos da clínica) ──────────────────────────────────────────────
export const MOCK_DOCTORS = [
  { id: 'd1', user_auth: 'u1', clinica_id: 'c1', name: 'Dr. Marcos Almeida', email: 'marcos@clinica.com', medico_deletado: false },
  { id: 'd2', user_auth: 'u2', clinica_id: 'c1', name: 'Dra. Patrícia Lima', email: 'patricia@clinica.com', medico_deletado: false },
  { id: 'd3', user_auth: 'u3', clinica_id: 'c1', name: 'Dr. Rafael Costa', email: 'rafael@clinica.com', medico_deletado: false },
  { id: 'd4', user_auth: 'u4', clinica_id: 'c1', name: 'Dra. Sofia Mendes', email: 'sofia@clinica.com', medico_deletado: false },
  { id: 'd5', user_auth: 'u5', clinica_id: 'c1', name: 'Dr. Thiago Pereira', email: 'thiago@clinica.com', medico_deletado: true },
  { id: 'd6', user_auth: 'u6', clinica_id: 'c1', name: 'Dra. Helena Castro', email: 'helena@clinica.com', medico_deletado: false },
];

// ─── Conta totais (consistentes com os counts exibidos nas abas) ──────────────
export const MOCK_TOTALS = {
  pacientes: 24,
  alimentos: 156,
  refeicoes: 42,
  treinos: 18,
  prescricoes: 37,
  clinica: 6,
};
