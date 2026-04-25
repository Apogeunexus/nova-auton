/**
 * Mock gateway client for the /cadastro screen.
 *
 * Intercepts cadastro-specific endpoints with in-memory seed data so the
 * tabs render without any backend. Unknown endpoints fall through to the
 * shared mock at '@/lib/gatewayClient', preserving behavior elsewhere.
 */

import { gatewayClient as realGatewayClient, type GatewayResponse } from '@/lib/gatewayClient';

type AnyObj = Record<string, any>;

function now() { return new Date().toISOString(); }
function uid(prefix: string) { return `${prefix}-${Math.random().toString(36).slice(2, 10)}`; }

function paginate<T>(list: T[], page: number, limit: number) {
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / Math.max(1, limit)));
  const start = (page - 1) * limit;
  return { items: list.slice(start, start + limit), pagination: { page, limit, total, totalPages } };
}

function qs(endpoint: string) {
  const [, q = ''] = endpoint.split('?');
  return new URLSearchParams(q);
}

// ─── SEED DATA ───────────────────────────────────────────────

const DOCTOR_ID = 'mock-medico-1';

const refeicoes: AnyObj[] = [
  {
    id: 'r1', doctor_id: DOCTOR_ID, nome: 'Cafe da manha proteico', categoria: 'cafe',
    descricao: 'Opcao rica em proteina para comecar o dia', favorito: true, tags: ['proteico', 'energia'],
    created_at: now(), updated_at: now(),
    alimentos: [],
  },
  {
    id: 'r2', doctor_id: DOCTOR_ID, nome: 'Almoco leve', categoria: 'almoco',
    descricao: 'Salada com proteina magra', favorito: false, tags: ['low-carb'],
    created_at: now(), updated_at: now(),
    alimentos: [],
  },
  {
    id: 'r3', doctor_id: DOCTOR_ID, nome: 'Lanche pre-treino', categoria: 'lanche',
    descricao: 'Carboidrato de rapida absorcao', favorito: false, tags: ['treino'],
    created_at: now(), updated_at: now(),
    alimentos: [],
  },
];

const alimentos: AnyObj[] = [
  { id: 'a1', doctor_id: DOCTOR_ID, nome: 'Frango grelhado', categoria: 'proteinas', descricao: 'Peito de frango sem pele', porcao: '100g', calorias: 165, proteinas: 31, carboidratos: 0, gorduras: 3.6, fibras: 0, favorito: true, tags: ['proteico'] },
  { id: 'a2', doctor_id: DOCTOR_ID, nome: 'Arroz integral', categoria: 'carboidratos', descricao: 'Arroz integral cozido', porcao: '100g', calorias: 124, proteinas: 2.6, carboidratos: 25.8, gorduras: 1, fibras: 2.7, favorito: false, tags: ['carboidrato', 'fibra'] },
  { id: 'a3', doctor_id: DOCTOR_ID, nome: 'Ovo cozido', categoria: 'proteinas', descricao: 'Ovo de galinha inteiro', porcao: '1 unid (50g)', calorias: 78, proteinas: 6, carboidratos: 0.6, gorduras: 5, fibras: 0, favorito: false, tags: ['proteico'] },
];

const exercicios: AnyObj[] = [
  { id: 'e1', doctor_id: DOCTOR_ID, nome: 'Supino reto', grupo_muscular: 'peito', descricao: 'Exercicio composto para peitoral', url_tutorial: '', equipamento: 'Barra', favorito: true, tags: ['forca'] },
  { id: 'e2', doctor_id: DOCTOR_ID, nome: 'Agachamento livre', grupo_muscular: 'pernas', descricao: 'Agachamento com barra', url_tutorial: '', equipamento: 'Barra', favorito: false, tags: ['forca', 'pernas'] },
  { id: 'e3', doctor_id: DOCTOR_ID, nome: 'Remada curvada', grupo_muscular: 'costas', descricao: 'Remada com barra livre', url_tutorial: '', equipamento: 'Barra', favorito: false, tags: ['costas'] },
  { id: 'e4', doctor_id: DOCTOR_ID, nome: 'Desenvolvimento', grupo_muscular: 'ombros', descricao: 'Desenvolvimento com halteres', url_tutorial: '', equipamento: 'Halteres', favorito: false, tags: ['ombros'] },
  { id: 'e5', doctor_id: DOCTOR_ID, nome: 'Leg press', grupo_muscular: 'pernas', descricao: 'Maquina leg press 45 graus', url_tutorial: '', equipamento: 'Maquina', favorito: false, tags: ['pernas'] },
];

const treinos: AnyObj[] = [
  {
    id: 't1', doctor_id: DOCTOR_ID, nome: 'Treino A - Peito e Triceps', categoria: 'Hipertrofia',
    descricao: 'Foco em membros superiores', favorito: true, tags: ['hipertrofia'],
    created_at: now(), updated_at: now(),
    exercicios: [
      { id: 'te1', treino_id: 't1', exercicio_id: 'e1', series: 4, repeticoes: '10-12', descanso: '90s', observacao: '', ordem: 0, cadastro_exercicios: exercicios[0] },
    ],
  },
  {
    id: 't2', doctor_id: DOCTOR_ID, nome: 'Treino B - Pernas', categoria: 'Hipertrofia',
    descricao: 'Inferior completo', favorito: false, tags: ['pernas'],
    created_at: now(), updated_at: now(),
    exercicios: [
      { id: 'te2', treino_id: 't2', exercicio_id: 'e2', series: 4, repeticoes: '8-10', descanso: '2min', observacao: '', ordem: 0, cadastro_exercicios: exercicios[1] },
      { id: 'te3', treino_id: 't2', exercicio_id: 'e5', series: 3, repeticoes: '12', descanso: '90s', observacao: '', ordem: 1, cadastro_exercicios: exercicios[4] },
    ],
  },
  {
    id: 't3', doctor_id: DOCTOR_ID, nome: 'Treino C - Costas', categoria: 'Hipertrofia',
    descricao: 'Foco em costas e posterior', favorito: false, tags: ['costas'],
    created_at: now(), updated_at: now(),
    exercicios: [],
  },
];

const prescricoesSup: AnyObj[] = [
  { id: 's1', doctor_id: DOCTOR_ID, catalogo_id: 'cat-s1', nome: 'Whey Protein', dosagem: '30g', horarios: ['Pos-treino'], descricao: 'Isolado', favorito: true, tags: ['pos-treino'], created_at: now(), updated_at: now() },
  { id: 's2', doctor_id: DOCTOR_ID, catalogo_id: 'cat-s2', nome: 'Creatina', dosagem: '5g', horarios: ['Diario'], descricao: 'Monohidratada', favorito: false, tags: ['performance'], created_at: now(), updated_at: now() },
];
const prescricoesFito: AnyObj[] = [
  { id: 'f1', doctor_id: DOCTOR_ID, catalogo_id: 'cat-f1', nome: 'Valeriana', dosagem: '300mg', horarios: ['Noite'], descricao: 'Sono', favorito: false, tags: ['sono'], created_at: now(), updated_at: now() },
];

const catalogoSuplementos: AnyObj[] = [
  { id: 'cat-s1', nome: 'Whey Protein Isolado', categoria: 'proteina' },
  { id: 'cat-s2', nome: 'Creatina Monohidratada', categoria: 'performance' },
  { id: 'cat-s3', nome: 'BCAA', categoria: 'aminoacidos' },
  { id: 'cat-s4', nome: 'Glutamina', categoria: 'aminoacidos' },
];
const catalogoFitoterapicos: AnyObj[] = [
  { id: 'cat-f1', nome: 'Valeriana', categoria: 'sono' },
  { id: 'cat-f2', nome: 'Passiflora', categoria: 'ansiolitico' },
  { id: 'cat-f3', nome: 'Ginkgo Biloba', categoria: 'cognicao' },
];

const alimentosNutricionais: AnyObj[] = [
  { table_id: 1, nome: 'Arroz branco cozido', categoria: 'cereais', energia_kcal: '128', proteina_g: '2.5', lipideos_g: '0.2', carboidrato_g: '28.1', fibra_alimentar_g: '1.6' },
  { table_id: 2, nome: 'Feijao preto cozido', categoria: 'leguminosas', energia_kcal: '77', proteina_g: '4.5', lipideos_g: '0.5', carboidrato_g: '14', fibra_alimentar_g: '8.4' },
  { table_id: 3, nome: 'Banana prata', categoria: 'frutas', energia_kcal: '98', proteina_g: '1.3', lipideos_g: '0.1', carboidrato_g: '26', fibra_alimentar_g: '2' },
  { table_id: 4, nome: 'Maca fuji', categoria: 'frutas', energia_kcal: '56', proteina_g: '0.3', lipideos_g: '0.4', carboidrato_g: '15.2', fibra_alimentar_g: '1.3' },
  { table_id: 5, nome: 'Peito de frango grelhado', categoria: 'carnes', energia_kcal: '159', proteina_g: '32', lipideos_g: '3', carboidrato_g: '0', fibra_alimentar_g: '0' },
  { table_id: 6, nome: 'Ovo de galinha inteiro', categoria: 'ovos', energia_kcal: '143', proteina_g: '13', lipideos_g: '9.5', carboidrato_g: '1.6', fibra_alimentar_g: '0' },
];

// ─── ROUTING HELPERS ─────────────────────────────────────────

function listByQuery(list: AnyObj[], endpoint: string, options?: { favFilter?: boolean }) {
  const params = qs(endpoint);
  const page = parseInt(params.get('page') || '1');
  const limit = parseInt(params.get('limit') || '50');
  const search = (params.get('search') || '').toLowerCase();
  const favoritos = params.get('favoritos');
  let filtered = list.slice();
  if (search) filtered = filtered.filter(x => (x.nome || '').toLowerCase().includes(search));
  if (options?.favFilter !== false && favoritos === 'true') filtered = filtered.filter(x => x.favorito);
  const { items, pagination } = paginate(filtered, page, limit);
  return { items, pagination };
}

function ok<T>(payload: T): GatewayResponse<T> {
  return { success: true as const, status: 200, ...(payload as AnyObj) } as GatewayResponse<T>;
}

function find(list: AnyObj[], id: string): AnyObj | undefined {
  return list.find(x => x.id === id);
}

// ─── ROUTE HANDLER ───────────────────────────────────────────

function handleCadastro(method: string, endpoint: string, body?: any): any | undefined {
  const [pathOnly] = endpoint.split('?');
  const path = pathOnly.replace(/^\/+/, '');

  // ── Refeicoes ──
  if (path === 'cadastro-refeicoes') {
    if (method === 'GET') {
      const { items, pagination } = listByQuery(refeicoes, endpoint);
      return { refeicoes: items, pagination };
    }
    if (method === 'POST') {
      const nova = {
        id: uid('r'), doctor_id: DOCTOR_ID,
        nome: body?.nome || 'Nova refeicao',
        categoria: body?.categoria || '',
        descricao: body?.descricao || '',
        favorito: false, tags: body?.tags || [],
        created_at: now(), updated_at: now(), alimentos: [],
      };
      refeicoes.unshift(nova);
      return { refeicao: nova };
    }
  }
  let m = path.match(/^cadastro-refeicoes\/([^/]+)$/);
  if (m) {
    const id = m[1];
    if (method === 'GET') {
      const r = find(refeicoes, id); return r ? { refeicao: r } : undefined;
    }
    if (method === 'PUT') {
      const idx = refeicoes.findIndex(x => x.id === id);
      if (idx < 0) return undefined;
      refeicoes[idx] = { ...refeicoes[idx], ...body, updated_at: now() };
      return { refeicao: refeicoes[idx] };
    }
    if (method === 'DELETE') {
      const idx = refeicoes.findIndex(x => x.id === id);
      if (idx >= 0) refeicoes.splice(idx, 1);
      return { success: true };
    }
  }
  m = path.match(/^cadastro-refeicoes\/([^/]+)\/favorito$/);
  if (m && method === 'PATCH') {
    const r = find(refeicoes, m[1]); if (r) r.favorito = !r.favorito;
    return { refeicao: r };
  }
  m = path.match(/^cadastro-refeicoes\/([^/]+)\/alimentos$/);
  if (m && method === 'POST') {
    const refeicao = find(refeicoes, m[1]); if (!refeicao) return undefined;
    const alimento = find(alimentos, body?.alimento_id);
    const item = {
      id: uid('ra'), refeicao_id: refeicao.id, alimento_id: body?.alimento_id,
      porcao_customizada: body?.porcao_customizada || '',
      ordem: (refeicao.alimentos?.length || 0),
      observacao: body?.observacao || '',
      cadastro_alimentos: alimento ? { id: alimento.id, nome: alimento.nome, ...alimento } : undefined,
    };
    refeicao.alimentos = [...(refeicao.alimentos || []), item];
    return { item };
  }
  m = path.match(/^cadastro-refeicoes\/([^/]+)\/alimentos\/([^/]+)$/);
  if (m) {
    const refeicao = find(refeicoes, m[1]); if (!refeicao) return undefined;
    const itemId = m[2];
    if (method === 'PUT') {
      const items = refeicao.alimentos || [];
      const idx = items.findIndex((it: AnyObj) => it.id === itemId);
      if (idx >= 0) items[idx] = { ...items[idx], ...body };
      return { item: items[idx] };
    }
    if (method === 'DELETE') {
      refeicao.alimentos = (refeicao.alimentos || []).filter((it: AnyObj) => it.id !== itemId);
      return { success: true };
    }
  }

  // ── Treinos ──
  if (path === 'cadastro-treinos') {
    if (method === 'GET') {
      const { items, pagination } = listByQuery(treinos, endpoint);
      return { treinos: items, pagination };
    }
    if (method === 'POST') {
      const novo = {
        id: uid('t'), doctor_id: DOCTOR_ID,
        nome: body?.nome || 'Novo treino',
        categoria: body?.categoria || '',
        descricao: body?.descricao || '',
        favorito: false, tags: body?.tags || [],
        created_at: now(), updated_at: now(), exercicios: [],
      };
      treinos.unshift(novo);
      return { treino: novo };
    }
  }
  m = path.match(/^cadastro-treinos\/([^/]+)$/);
  if (m) {
    const id = m[1];
    if (method === 'GET') {
      const t = find(treinos, id); return t ? { treino: t } : undefined;
    }
    if (method === 'PUT') {
      const idx = treinos.findIndex(x => x.id === id);
      if (idx < 0) return undefined;
      treinos[idx] = { ...treinos[idx], ...body, updated_at: now() };
      return { treino: treinos[idx] };
    }
    if (method === 'DELETE') {
      const idx = treinos.findIndex(x => x.id === id);
      if (idx >= 0) treinos.splice(idx, 1);
      return { success: true };
    }
  }
  m = path.match(/^cadastro-treinos\/([^/]+)\/favorito$/);
  if (m && method === 'PATCH') {
    const t = find(treinos, m[1]); if (t) t.favorito = !t.favorito;
    return { treino: t };
  }
  m = path.match(/^cadastro-treinos\/([^/]+)\/exercicios$/);
  if (m && method === 'POST') {
    const treino = find(treinos, m[1]); if (!treino) return undefined;
    const exercicio = find(exercicios, body?.exercicio_id);
    const item = {
      id: uid('te'), treino_id: treino.id, exercicio_id: body?.exercicio_id,
      series: body?.series || 3, repeticoes: body?.repeticoes || '10', descanso: body?.descanso || '60s',
      observacao: body?.observacao || '', ordem: (treino.exercicios?.length || 0),
      cadastro_exercicios: exercicio,
    };
    treino.exercicios = [...(treino.exercicios || []), item];
    return { item };
  }
  m = path.match(/^cadastro-treinos\/([^/]+)\/exercicios\/([^/]+)$/);
  if (m) {
    const treino = find(treinos, m[1]); if (!treino) return undefined;
    const itemId = m[2];
    if (method === 'PUT') {
      const items = treino.exercicios || [];
      const idx = items.findIndex((it: AnyObj) => it.id === itemId);
      if (idx >= 0) items[idx] = { ...items[idx], ...body };
      return { item: items[idx] };
    }
    if (method === 'DELETE') {
      treino.exercicios = (treino.exercicios || []).filter((it: AnyObj) => it.id !== itemId);
      return { success: true };
    }
  }

  // ── Exercicios ──
  if (path === 'cadastro-exercicios' && method === 'GET') {
    const { items } = listByQuery(exercicios, endpoint);
    return { exercicios: items };
  }
  if (path === 'cadastro-exercicios' && method === 'POST') {
    const novo = {
      id: uid('e'), doctor_id: DOCTOR_ID,
      nome: body?.nome || 'Novo exercicio',
      grupo_muscular: body?.grupo_muscular || '',
      descricao: body?.descricao || '',
      url_tutorial: body?.url_tutorial || '',
      equipamento: body?.equipamento || '',
      favorito: false, tags: body?.tags || [],
    };
    exercicios.unshift(novo);
    return { exercicio: novo };
  }

  // ── Alimentos (CRUD proprio do medico) ──
  if (path === 'cadastro-alimentos' && method === 'GET') {
    const { items } = listByQuery(alimentos, endpoint);
    return { alimentos: items };
  }
  if (path === 'cadastro-alimentos' && method === 'POST') {
    const novo = {
      id: uid('a'), doctor_id: DOCTOR_ID,
      nome: body?.nome || 'Novo alimento',
      categoria: body?.categoria || '',
      descricao: body?.descricao || '',
      porcao: body?.porcao || '100g',
      calorias: Number(body?.calorias) || 0,
      proteinas: Number(body?.proteinas) || 0,
      carboidratos: Number(body?.carboidratos) || 0,
      gorduras: Number(body?.gorduras) || 0,
      fibras: Number(body?.fibras) || 0,
      favorito: false, tags: body?.tags || [],
    };
    alimentos.unshift(novo);
    return { alimento: novo };
  }
  // Aliases: /cadastro/alimentos (tab generico)
  if (path === 'cadastro/alimentos') {
    if (method === 'GET') {
      const { items, pagination } = listByQuery(alimentos, endpoint);
      return { alimentos: items, pagination };
    }
    if (method === 'POST') {
      const novo = {
        id: uid('a'), doctor_id: DOCTOR_ID,
        nome: body?.nome || 'Novo alimento',
        categoria: body?.categoria || '',
        descricao: body?.descricao || '',
        porcao: body?.porcao || '100g',
        calorias: Number(body?.calorias) || 0,
        proteinas: Number(body?.proteinas) || 0,
        carboidratos: Number(body?.carboidratos) || 0,
        gorduras: Number(body?.gorduras) || 0,
        fibras: Number(body?.fibras) || 0,
        favorito: false, tags: body?.tags || [],
      };
      alimentos.unshift(novo);
      return { alimento: novo };
    }
  }
  m = path.match(/^cadastro\/alimentos\/([^/]+)$/);
  if (m) {
    const id = m[1];
    if (method === 'PUT') {
      const idx = alimentos.findIndex(x => x.id === id);
      if (idx < 0) return undefined;
      alimentos[idx] = { ...alimentos[idx], ...body };
      return { alimento: alimentos[idx] };
    }
    if (method === 'DELETE') {
      const idx = alimentos.findIndex(x => x.id === id);
      if (idx >= 0) alimentos.splice(idx, 1);
      return { success: true };
    }
  }
  m = path.match(/^cadastro\/alimentos\/([^/]+)\/favorito$/);
  if (m && method === 'PATCH') {
    const a = find(alimentos, m[1]); if (a) a.favorito = !a.favorito;
    return { alimento: a };
  }
  // /cadastro/:tipo (genérico do CadastroTabContent para listagem)
  m = path.match(/^cadastro\/([^/]+)$/);
  if (m && method === 'GET') {
    const tipo = m[1];
    if (tipo === 'refeicoes') {
      const { items, pagination } = listByQuery(refeicoes, endpoint);
      return { refeicoes: items, pagination };
    }
    if (tipo === 'treinos') {
      const { items, pagination } = listByQuery(treinos, endpoint);
      return { treinos: items, pagination };
    }
    if (tipo === 'alimentos') {
      const { items, pagination } = listByQuery(alimentos, endpoint);
      return { alimentos: items, pagination };
    }
  }

  // ── Alimentos nutricionais (TACO) ──
  if (path === 'alimentos-nutricionais' && method === 'GET') {
    const params = qs(endpoint);
    const search = (params.get('search') || '').toLowerCase();
    const limit = parseInt(params.get('limit') || '15');
    let list = alimentosNutricionais.slice();
    if (search) list = list.filter(x => x.nome.toLowerCase().includes(search));
    return { alimentos: list.slice(0, limit) };
  }

  // ── Prescricoes (suplementos + fitoterapicos) ──
  m = path.match(/^cadastro-prescricoes\/(suplementos|fitoterapicos)$/);
  if (m) {
    const tipo = m[1];
    const list = tipo === 'suplementos' ? prescricoesSup : prescricoesFito;
    if (method === 'GET') {
      const { items, pagination } = listByQuery(list, endpoint);
      return { prescricoes: items, pagination };
    }
    if (method === 'POST') {
      const catalogo = tipo === 'suplementos' ? catalogoSuplementos : catalogoFitoterapicos;
      const cat = catalogo.find(c => c.id === body?.catalogo_id);
      const nova = {
        id: uid(tipo === 'suplementos' ? 's' : 'f'),
        doctor_id: DOCTOR_ID,
        catalogo_id: body?.catalogo_id || '',
        nome: cat?.nome || body?.nome || 'Nova prescricao',
        dosagem: body?.dosagem || '',
        horarios: body?.horarios || [],
        descricao: body?.descricao || '',
        favorito: false,
        tags: body?.tags || [],
        created_at: now(), updated_at: now(),
      };
      list.unshift(nova);
      return { prescricao: nova };
    }
  }
  m = path.match(/^cadastro-prescricoes\/(suplementos|fitoterapicos)\/([^/]+)$/);
  if (m) {
    const list = m[1] === 'suplementos' ? prescricoesSup : prescricoesFito;
    const id = m[2];
    if (method === 'PUT') {
      const idx = list.findIndex(x => x.id === id);
      if (idx < 0) return undefined;
      list[idx] = { ...list[idx], ...body, updated_at: now() };
      return { prescricao: list[idx] };
    }
    if (method === 'DELETE') {
      const idx = list.findIndex(x => x.id === id);
      if (idx >= 0) list.splice(idx, 1);
      return { success: true };
    }
  }
  m = path.match(/^cadastro-prescricoes\/(suplementos|fitoterapicos)\/([^/]+)\/favorito$/);
  if (m && method === 'PATCH') {
    const list = m[1] === 'suplementos' ? prescricoesSup : prescricoesFito;
    const p = find(list, m[2]); if (p) p.favorito = !p.favorito;
    return { prescricao: p };
  }
  // Busca em catalogo (suplementos/fitoterapicos)
  m = path.match(/^catalogo-(suplementos|fitoterapicos)$/);
  if (m && method === 'GET') {
    const src = m[1] === 'suplementos' ? catalogoSuplementos : catalogoFitoterapicos;
    const params = qs(endpoint);
    const search = (params.get('search') || '').toLowerCase();
    let list = src.slice();
    if (search) list = list.filter(x => x.nome.toLowerCase().includes(search));
    return { catalogo: list };
  }

  return undefined;
}

// ─── EXPORTED CLIENT ─────────────────────────────────────────

async function route<T>(method: string, endpoint: string, body?: any): Promise<GatewayResponse<T>> {
  await new Promise(r => setTimeout(r, 80));
  const data = handleCadastro(method, endpoint, body);
  if (data !== undefined) return ok<T>(data as T);
  // fallback ao client real (ja mockado) para endpoints nao cobertos
  switch (method) {
    case 'GET': return realGatewayClient.get<T>(endpoint);
    case 'POST': return realGatewayClient.post<T>(endpoint, body);
    case 'PUT': return realGatewayClient.put<T>(endpoint, body);
    case 'PATCH': return realGatewayClient.patch<T>(endpoint, body);
    case 'DELETE': return realGatewayClient.delete<T>(endpoint);
  }
  return ok<T>({ data: null } as T);
}

export const gatewayClient = {
  get: <T = any>(endpoint: string, _options?: any) => route<T>('GET', endpoint),
  post: <T = any>(endpoint: string, body?: any, _options?: any) => route<T>('POST', endpoint, body),
  put: <T = any>(endpoint: string, body?: any, _options?: any) => route<T>('PUT', endpoint, body),
  patch: <T = any>(endpoint: string, body?: any, _options?: any) => route<T>('PATCH', endpoint, body),
  delete: <T = any>(endpoint: string, _options?: any) => route<T>('DELETE', endpoint),
};

export default gatewayClient;
