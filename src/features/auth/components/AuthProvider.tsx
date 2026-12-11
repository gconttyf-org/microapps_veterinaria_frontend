import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { authService } from '@/features/auth/api/authService';
import { AuthContext } from '@/features/auth/hooks/authContext';
import type {
  AuthContextValue,
  AuthStatus,
  AuthUser,
  LoginCredentials,
} from '@/features/auth/types/auth.types';
import { onUnauthorized } from '@/lib/authEvents';
import { authStorage } from '@/lib/storage';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [token, setToken] = useState<string | null>(() => authStorage.getToken());
  const [user, setUser] = useState<AuthUser | null>(() => authStorage.getUser());
  const [status, setStatus] = useState<AuthStatus>(() =>
    authStorage.getToken() ? 'checking' : 'unauthenticated'
  );
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);

  useEffect(() => {
    const initialToken = authStorage.getToken();
    if (!initialToken) {
      return;
    }

    let cancelled = false;

    authService
      .verifyToken()
      .then(() => {
        if (cancelled) {
          return;
        }
        setToken(initialToken);
        setUser(authStorage.getUser());
        setStatus('authenticated');
      })
      .catch(() => {
        if (cancelled) {
          return;
        }
        authStorage.clearSession();
        setToken(null);
        setUser(null);
        setStatus('unauthenticated');
        setSessionNotice(
          'Tu sesión expiró o el token no es válido. Inicia sesión nuevamente.'
        );
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const unsubscribe = onUnauthorized(() => {
      authStorage.clearSession();
      setToken(null);
      setUser(null);
      setStatus('unauthenticated');
      setSessionNotice(
        'Tu sesión ya no es válida. Inicia sesión nuevamente para continuar.'
      );
    });

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key !== 'app_access_token' && event.key !== null) {
        return;
      }

      const nextToken = authStorage.getToken();
      if (!nextToken) {
        authStorage.clearSession();
        setToken(null);
        setUser(null);
        setStatus('unauthenticated');
        return;
      }

      setStatus('checking');
      authService
        .verifyToken()
        .then(() => {
          setToken(nextToken);
          setUser(authStorage.getUser());
          setStatus('authenticated');
        })
        .catch(() => {
          authStorage.clearSession();
          setToken(null);
          setUser(null);
          setStatus('unauthenticated');
          setSessionNotice(
            'Tu sesión expiró o el token no es válido. Inicia sesión nuevamente.'
          );
        });
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      unsubscribe();
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const session = await authService.login(credentials);
    authStorage.setToken(session.token);
    authStorage.setUser(session.user);
    setToken(session.token);
    setUser(session.user);
    setSessionNotice(null);
    setStatus('authenticated');
  }, []);

  const logout = useCallback(() => {
    authStorage.clearSession();
    setToken(null);
    setUser(null);
    setSessionNotice(null);
    setStatus('unauthenticated');
  }, []);

  const clearSessionNotice = useCallback(() => {
    setSessionNotice(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      token,
      user,
      sessionNotice,
      isAuthenticated: status === 'authenticated' && Boolean(token),
      isChecking: status === 'checking',
      login,
      logout,
      clearSessionNotice,
    }),
    [clearSessionNotice, login, logout, sessionNotice, status, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
