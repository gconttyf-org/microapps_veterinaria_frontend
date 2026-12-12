import type { StoredAuthUser, StoredSessionContext } from '@/lib/storage';

export interface LoginCredentials {
  correo: string;
  clave: string;
}

export type AuthUser = StoredAuthUser;
export type UserSessionContext = StoredSessionContext;

export interface AuthSession {
  token: string;
  user: AuthUser;
  session: UserSessionContext;
}

export type AuthStatus = 'checking' | 'authenticated' | 'unauthenticated';

export interface AuthContextValue {
  status: AuthStatus;
  token: string | null;
  user: AuthUser | null;
  session: UserSessionContext | null;
  sessionNotice: string | null;
  isAuthenticated: boolean;
  isChecking: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  clearSessionNotice: () => void;
}
