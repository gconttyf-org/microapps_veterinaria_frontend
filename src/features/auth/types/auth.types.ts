import type { StoredAuthUser } from '@/lib/storage';

export interface LoginCredentials {
  correo: string;
  clave: string;
  veterinariaId?: number;
}

export type AuthUser = StoredAuthUser;

export interface AuthSession {
  token: string;
  user: AuthUser;
}

export type AuthStatus = 'checking' | 'authenticated' | 'unauthenticated';

export interface AuthContextValue {
  status: AuthStatus;
  token: string | null;
  user: AuthUser | null;
  sessionNotice: string | null;
  isAuthenticated: boolean;
  isChecking: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  clearSessionNotice: () => void;
}
