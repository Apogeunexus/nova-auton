// ─── Shared types for Cadastro 2.0 (copied from v1 for parity) ────────────────

export interface Paciente {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  city?: string;
  state?: string;
  birth_date?: string;
  gender?: 'M' | 'F' | 'O';
  status: 'active' | 'inactive' | 'archived';
  created_at: string;
  profile_pic?: string;
  anamnese?: { status: 'pendente' | 'preenchida' };
}

export interface Paginacao {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PacientesResponse {
  patients: Paciente[];
  pagination: Paginacao;
}

export interface Alimento {
  id: string;
  doctor_id: string;
  nome: string;
  categoria?: string;
  descricao?: string;
  porcao?: string;
  calorias?: number;
  proteinas?: number;
  carboidratos?: number;
  gorduras?: number;
  fibras?: number;
  favorito: boolean;
  tags: string[];
}

export interface AlimentoNutricional {
  table_id: number;
  nome: string;
  categoria?: string;
  energia_kcal?: string;
  proteina_g?: string;
  lipideos_g?: string;
  carboidrato_g?: string;
  fibra_alimentar_g?: string;
}

export interface RefeicaoAlimento {
  id: string;
  refeicao_id: string;
  alimento_id: string;
  porcao_customizada?: string;
  ordem: number;
  observacao?: string;
  cadastro_alimentos?: {
    id: string;
    nome: string;
    categoria?: string;
    porcao?: string;
    calorias?: number;
    proteinas?: number;
    carboidratos?: number;
    gorduras?: number;
    fibras?: number;
    [key: string]: any;
  };
}

export interface Refeicao {
  id: string;
  doctor_id: string;
  nome: string;
  categoria?: string;
  descricao?: string;
  favorito: boolean;
  tags: string[];
  created_at: string;
  updated_at: string;
  alimentos?: RefeicaoAlimento[];
}

export interface RefeicoesResponse {
  refeicoes: Refeicao[];
  pagination: Paginacao;
}

export interface Exercicio {
  id: string;
  doctor_id: string;
  nome: string;
  grupo_muscular?: string;
  descricao?: string;
  url_tutorial?: string;
  equipamento?: string;
  favorito: boolean;
  tags: string[];
}

export interface TreinoExercicio {
  id: string;
  treino_id: string;
  exercicio_id: string;
  series?: number;
  repeticoes?: string;
  descanso?: string;
  observacao?: string;
  ordem: number;
  cadastro_exercicios?: Exercicio;
}

export interface Treino {
  id: string;
  doctor_id: string;
  nome: string;
  categoria?: string;
  descricao?: string;
  favorito: boolean;
  tags: string[];
  created_at: string;
  updated_at: string;
  exercicios?: TreinoExercicio[];
}

export interface TreinosResponse {
  treinos: Treino[];
  pagination: Paginacao;
}

export type PrescricaoTipo = 'suplementos' | 'fitoterapicos';

export interface Prescricao {
  id: string;
  catalogo_id?: string;
  dosagem?: string;
  horarios?: string[];
  descricao?: string;
  tags?: string[];
  favorito: boolean;
  created_at?: string;
  /** Added client-side to distinguish suplemento vs fitoterapico */
  _tipo: PrescricaoTipo;
  /** Relações com catálogo */
  catalogo_suplementos?: {
    id: string;
    nome: string;
    tipo?: string;
    objetivo?: string;
    descricao?: string;
  };
  catalogo_fitoterapicos?: {
    id: string;
    nome: string;
    tipo?: string;
    objetivo?: string;
    descricao?: string;
  };
}

// ─── Categorias (preservadas da v1) ───────────────────────────────────────────

export const REFEICAO_CATEGORIAS = [
  'Cafe da manha',
  'Lanche da manha',
  'Almoco',
  'Lanche da tarde',
  'Jantar',
  'Ceia',
  'Pre-treino',
  'Pos-treino',
];

export const TREINO_CATEGORIAS = [
  'Musculação',
  'Funcional',
  'Cardio',
  'HIIT',
  'Yoga',
  'Pilates',
  'Alongamento',
  'Reabilitação',
];

export const ALIMENTO_CATEGORIAS = [
  'Cereais e derivados',
  'Verduras, hortaliças e derivados',
  'Frutas e derivados',
  'Gorduras e óleos',
  'Pescados e frutos do mar',
  'Carnes e derivados',
  'Leite e derivados',
  'Bebidas',
  'Ovos e derivados',
  'Produtos açucarados',
  'Miscelâneas',
  'Outros alimentos industrializados',
  'Alimentos preparados',
  'Leguminosas e derivados',
  'Nozes e sementes',
  'Tubérculos, raízes e derivados',
  'Suplementos',
];

// ─── Helper: recalcula valor nutricional por gramatura ─────────────────────────
export function calcNutri(basePer100g: number | undefined | null, grams: string | number | undefined): number | null {
  if (basePer100g == null) return null;
  const g = typeof grams === 'number' ? grams : parseFloat(String(grams ?? ''));
  if (isNaN(g) || g <= 0) return null;
  return Math.round((basePer100g / 100) * g * 10) / 10;
}

// ─── Helper: formata data curta (DD/MM/YYYY) ──────────────────────────────────
export function formatShortDate(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function getInitial(name: string): string {
  return (name?.trim()?.[0] ?? '?').toUpperCase();
}
