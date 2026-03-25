import { useState, useEffect } from 'react';
import { User, Session, AuthError } from '@supabase/supabase-js';

const MOCK_STORAGE_KEY = 'mock_auth_user';

function createMockUser(email: string): User {
  return {
    id: 'mock-user-id-001',
    aud: 'authenticated',
    role: 'authenticated',
    email,
    email_confirmed_at: new Date().toISOString(),
    phone: '',
    confirmed_at: new Date().toISOString(),
    last_sign_in_at: new Date().toISOString(),
    app_metadata: { provider: 'email', providers: ['email'] },
    user_metadata: { name: 'Dr. Demo', role: 'doctor' },
    identities: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  } as unknown as User;
}

function createMockSession(user: User): Session {
  return {
    access_token: 'mock-access-token',
    refresh_token: 'mock-refresh-token',
    expires_in: 3600,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    token_type: 'bearer',
    user,
  } as Session;
}

export interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
}

export interface AuthActions {
  signUp: (email: string, password: string, name?: string, role?: string) => Promise<{ error: AuthError | null }>;
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signInWithGoogle: () => Promise<{ error: AuthError | null }>;
  signOut: () => Promise<{ error: AuthError | null }>;
  resetPassword: (email: string) => Promise<{ error: AuthError | null }>;
}

export function getSubscriptionMessage(event: string | null): string {
  switch (event) {
    case 'PAYMENT_OVERDUE':
      return 'Seu pagamento está em atraso. Regularize sua situação para continuar acessando a plataforma.';
    case 'PAYMENT_DELETED':
      return 'Seu pagamento foi cancelado. Entre em contato com o suporte para mais informações.';
    case 'PAYMENT_REFUNDED':
    case 'PAYMENT_REFUND_IN_PROGRESS':
      return 'Seu pagamento foi estornado. Entre em contato com o suporte para mais informações.';
    case 'PAYMENT_CHARGEBACK_REQUESTED':
      return 'Foi solicitado um chargeback na sua assinatura. Entre em contato com o suporte.';
    case 'SUBSCRIPTION_DELETED':
      return 'Sua assinatura foi cancelada. Entre em contato com o suporte para reativar.';
    case 'SUBSCRIPTION_INACTIVE':
      return 'Sua assinatura está inativa. Entre em contato com o suporte para reativar.';
    default:
      return 'Sua assinatura está inativa. Entre em contato com o suporte para reativar o acesso.';
  }
}

export function useAuth(): AuthState & AuthActions {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(MOCK_STORAGE_KEY);
      if (stored) {
        const email = JSON.parse(stored);
        const mockUser = createMockUser(email);
        setUser(mockUser);
        setSession(createMockSession(mockUser));
      }
    } catch {
      // ignore
    }
    setLoading(false);
  }, []);

  const signUp = async (email: string, _password: string, name?: string) => {
    try {
      const mockUser = createMockUser(email);
      if (name) mockUser.user_metadata = { ...mockUser.user_metadata, name };
      localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(email));
      setUser(mockUser);
      setSession(createMockSession(mockUser));
      return { error: null };
    } catch (error) {
      return { error: error as AuthError };
    }
  };

  const signIn = async (email: string, _password: string) => {
    try {
      const mockUser = createMockUser(email);
      localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(email));
      setUser(mockUser);
      setSession(createMockSession(mockUser));
      return { error: null };
    } catch (error) {
      return { error: error as AuthError };
    }
  };

  const signOut = async () => {
    try {
      localStorage.removeItem(MOCK_STORAGE_KEY);
      setUser(null);
      setSession(null);
      return { error: null };
    } catch (error) {
      return { error: error as AuthError };
    }
  };

  const resetPassword = async (_email: string) => {
    return { error: null };
  };

  const signInWithGoogle = async () => {
    const mockUser = createMockUser('demo@google.com');
    localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify('demo@google.com'));
    setUser(mockUser);
    setSession(createMockSession(mockUser));
    return { error: null };
  };

  return {
    user,
    session,
    loading,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
    resetPassword,
  };
}
