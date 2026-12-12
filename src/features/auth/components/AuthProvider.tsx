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
  UserSessionContext,
} from '@/features/auth/types/auth.types';
import { onUnauthorized } from '@/lib/authEvents';
import { extractClaimsFromJwt } from '@/lib/jwt';
import { authStorage } from '@/lib/storage';

interface AuthProviderProps {
  children: ReactNode;
}

function hydrateSessionState(
  token: string | null,
  storedUser: AuthUser | null,
  storedSession: UserSessionContext | null
): { user: AuthUser | null; session: UserSessionContext | null } {
  if (!token) {
    return { user: storedUser, session: storedSession };
  }

  const jwtClaims = extractClaimsFromJwt(token);
  const veterinariaId =
    jwtClaims.veterinariaId ??
    storedSession?.veterinariaId ??
    storedUser?.veterinariaId;
  const veterinariaNombre =
    jwtClaims.veterinariaNombre ??
    storedSession?.veterinariaNombre ??
    storedUser?.veterinariaNombre;
  const rol = jwtClaims.rol ?? storedSession?.rol ?? storedUser?.rol;

  const session: UserSessionContext = {
    veterinariaId,
    veterinariaNombre,
    rol,
  };

  const correo = storedUser?.correo ?? jwtClaims.correo;
  const user: AuthUser | null = correo
    ? {
        id: storedUser?.id ?? jwtClaims.id,
        nombre: storedUser?.nombre ?? jwtClaims.nombre,
        correo,
        rol,
        veterinariaId,
        veterinariaNombre,
      }
    : storedUser;

  return { user, session };
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [token, setToken] = useState<string | null>(() => authStorage.getToken());
  const [user, setUser] = useState<AuthUser | null>(
    () =>
      hydrateSessionState(
        authStorage.getToken(),
        authStorage.getUser(),
        authStorage.getSessionContext()
      ).user
  );
  const [session, setSession] = useState<UserSessionContext | null>(
    () =>
      hydrateSessionState(
        authStorage.getToken(),
        authStorage.getUser(),
        authStorage.getSessionContext()
      ).session
  );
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
        const hydrated = hydrateSessionState(
          initialToken,
          authStorage.getUser(),
          authStorage.getSessionContext()
        );
        if (hydrated.user) {
          authStorage.setUser(hydrated.user);
        }
        if (hydrated.session) {
          authStorage.setSessionContext(hydrated.session);
        }
        setToken(initialToken);
        setUser(hydrated.user);
        setSession(hydrated.session);
        setStatus('authenticated');
      })
      .catch(() => {
        if (cancelled) {
          return;
        }
        authStorage.clearSession();
        setToken(null);
        setUser(null);
        setSession(null);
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
      setSession(null);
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
        setSession(null);
        setStatus('unauthenticated');
        return;
      }

      setStatus('checking');
      authService
        .verifyToken()
        .then(() => {
          const hydrated = hydrateSessionState(
            nextToken,
            authStorage.getUser(),
            authStorage.getSessionContext()
          );
          if (hydrated.user) {
            authStorage.setUser(hydrated.user);
          }
          if (hydrated.session) {
            authStorage.setSessionContext(hydrated.session);
          }
          setToken(nextToken);
          setUser(hydrated.user);
          setSession(hydrated.session);
          setStatus('authenticated');
        })
        .catch(() => {
          authStorage.clearSession();
          setToken(null);
          setUser(null);
          setSession(null);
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
    const authSession = await authService.login(credentials);
    const hydrated = hydrateSessionState(
      authSession.token,
      authSession.user,
      authSession.session
    );
    const resolvedUser = hydrated.user ?? authSession.user;
    const resolvedSession = hydrated.session ?? authSession.session;

    authStorage.setToken(authSession.token);
    authStorage.setUser(resolvedUser);
    authStorage.setSessionContext(resolvedSession);
    setToken(authSession.token);
    setUser(resolvedUser);
    setSession(resolvedSession);
    setSessionNotice(null);
    setStatus('authenticated');
  }, []);

  const logout = useCallback(() => {
    authStorage.clearSession();
    setToken(null);
    setUser(null);
    setSession(null);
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
      session,
      sessionNotice,
      isAuthenticated: status === 'authenticated' && Boolean(token),
      isChecking: status === 'checking',
      login,
      logout,
      clearSessionNotice,
    }),
    [clearSessionNotice, login, logout, session, sessionNotice, status, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
