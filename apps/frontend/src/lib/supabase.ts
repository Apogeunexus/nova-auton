/**
 * Supabase Client - MOCK MODE
 * Provides a fake supabase object so components that import it don't crash.
 * All data is fictional.
 */

const MOCK_USER = {
  id: 'mock-user-id-001',
  email: 'demo@autonhealth.com',
  user_metadata: { name: 'Dr. Demo', role: 'doctor' },
};

const MOCK_SESSION = {
  user: MOCK_USER,
  access_token: 'mock-token',
  refresh_token: 'mock-refresh',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  token_type: 'bearer',
};

// Chainable query builder that always resolves with empty/mock data
function createQueryBuilder(tableName?: string) {
  const mockMedicoData = {
    id: 'mock-medico-1',
    name: 'Dr. Demo',
    email: 'demo@autonhealth.com',
    phone: '(11) 99999-0000',
    profile_pic: null,
    admin: true,
    clinica_admin: true,
    clinica_id: 'clinic-1',
    is_doctor: true,
    medico_deletado: false,
    user_auth: 'mock-user-id-001',
    specialty: 'Clinico Geral',
    crm: '123456-SP',
    cpf: '000.000.000-00',
    birth_date: '1980-05-10',
    subscription_type: 'PRO',
  };

  const tableDataMap: Record<string, any[]> = {
    medicos: [mockMedicoData],
    patients: [
      { id: 'p1', name: 'Joao Silva', email: 'joao@email.com', phone: '(11) 99999-0001', status: 'active', doctor_id: 'mock-medico-1', created_at: new Date().toISOString() },
      { id: 'p2', name: 'Maria Santos', email: 'maria@email.com', phone: '(11) 99999-0002', status: 'active', doctor_id: 'mock-medico-1', created_at: new Date().toISOString() },
      { id: 'p3', name: 'Pedro Oliveira', email: 'pedro@email.com', phone: '(31) 99999-0003', status: 'active', doctor_id: 'mock-medico-1', created_at: new Date().toISOString() },
    ],
    consultations: [],
    assinaturas: [{ id: 'a1', email: 'demo@autonhealth.com', assinatura_ativa: true, event: 'PAYMENT_CONFIRMED', doctor_id: 'mock-medico-1' }],
  };

  const data = tableName ? (tableDataMap[tableName] || []) : [];
  let isSingle = false;

  const builder: any = {
    select: () => builder,
    insert: () => builder,
    update: () => builder,
    upsert: () => builder,
    delete: () => builder,
    eq: () => builder,
    neq: () => builder,
    gt: () => builder,
    gte: () => builder,
    lt: () => builder,
    lte: () => builder,
    like: () => builder,
    ilike: () => builder,
    is: () => builder,
    in: () => builder,
    contains: () => builder,
    order: () => builder,
    limit: () => builder,
    range: () => builder,
    filter: () => builder,
    match: () => builder,
    textSearch: () => builder,
    or: () => builder,
    not: () => builder,
    single: () => { isSingle = true; return builder; },
    maybeSingle: () => { isSingle = true; return builder; },
    then: (resolve: any) => {
      const result = isSingle ? (data[0] || null) : data;
      resolve({ data: result, error: null, count: data.length });
    },
  };

  // Make it thenable (awaitable)
  builder[Symbol.toStringTag] = 'Promise';
  builder.catch = () => builder;
  builder.finally = () => builder;

  return builder;
}

// Mock storage
const mockStorage = {
  from: (_bucket: string) => ({
    upload: async () => ({ data: { path: 'mock/path.jpg' }, error: null }),
    download: async () => ({ data: new Blob(), error: null }),
    getPublicUrl: (path: string) => ({ data: { publicUrl: `/mock-storage/${path}` } }),
    remove: async () => ({ data: null, error: null }),
    list: async () => ({ data: [], error: null }),
  }),
};

export const supabase = {
  auth: {
    getSession: async () => ({ data: { session: null }, error: null }),
    getUser: async () => ({ data: { user: null }, error: null }),
    signInWithPassword: async () => ({ data: { user: MOCK_USER, session: MOCK_SESSION }, error: null }),
    signInWithOAuth: async () => ({ data: {}, error: null }),
    signUp: async () => ({ data: { user: MOCK_USER, session: MOCK_SESSION }, error: null }),
    signOut: async () => ({ error: null }),
    resetPasswordForEmail: async () => ({ error: null }),
    updateUser: async () => ({ data: { user: MOCK_USER }, error: null }),
    refreshSession: async () => ({ data: { session: MOCK_SESSION }, error: null }),
    onAuthStateChange: (_callback: any) => ({
      data: { subscription: { unsubscribe: () => {} } },
    }),
  },
  from: (table: string) => createQueryBuilder(table),
  storage: mockStorage,
  channel: () => ({
    on: () => ({ subscribe: () => ({}) }),
    subscribe: () => ({}),
    unsubscribe: () => {},
  }),
};

export const supabaseConfigDebug = {
  url: 'mock-mode',
  hasAnonKey: true,
};

export function waitForSupabaseConfig(): Promise<boolean> {
  return Promise.resolve(true);
}

export async function isAuthenticated(): Promise<boolean> {
  return true;
}

export async function getCurrentUser() {
  return MOCK_USER;
}

export async function getClientSession() {
  return { session: MOCK_SESSION, error: null };
}

export async function getPatients() {
  return [
    { id: 'p1', name: 'Joao Silva', email: 'joao@email.com', phone: '(11) 99999-0001', city: 'Sao Paulo', status: 'active' },
    { id: 'p2', name: 'Maria Santos', email: 'maria@email.com', phone: '(11) 99999-0002', city: 'Rio de Janeiro', status: 'active' },
    { id: 'p3', name: 'Pedro Oliveira', email: 'pedro@email.com', phone: '(31) 99999-0003', city: 'Belo Horizonte', status: 'active' },
  ];
}

export async function getPatientNameById(_patientId: string): Promise<string | null> {
  return 'Joao Silva';
}

export async function createConsultation(data: any) {
  return { id: 'mock-consultation-' + Date.now(), ...data, doctor_id: 'mock-medico-1' };
}
