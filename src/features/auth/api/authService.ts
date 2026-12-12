import { api } from '@/lib/axios';
import { extractClaimsFromJwt } from '@/lib/jwt';
import type {
  AuthSession,
  AuthUser,
  LoginCredentials,
  UserSessionContext,
} from '@/features/auth/types/auth.types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function getNonEmptyString(
  record: Record<string, unknown>,
  keys: readonly string[]
): string | null {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return null;
}

function getPositiveInteger(
  record: Record<string, unknown>,
  keys: readonly string[]
): number | undefined {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'number' && Number.isInteger(value) && value > 0) {
      return value;
    }
    if (typeof value === 'string' && value.trim().length > 0) {
      const parsed = Number(value.trim());
      if (Number.isInteger(parsed) && parsed > 0) {
        return parsed;
      }
    }
  }
  return undefined;
}

function extractToken(payload: unknown): string | null {
  if (!isRecord(payload)) {
    return null;
  }

  const directToken = getNonEmptyString(payload, [
    'accessToken',
    'access_token',
    'token',
    'jwt',
  ]);
  if (directToken) {
    return directToken;
  }

  const nestedKeys = ['session', 'data', 'auth'] as const;
  for (const key of nestedKeys) {
    const nested = payload[key];
    if (isRecord(nested)) {
      const nestedToken = extractToken(nested);
      if (nestedToken) {
        return nestedToken;
      }
    }
  }

  return null;
}

function extractUserAndSession(
  payload: unknown,
  token: string,
  fallbackCorreo: string
): { user: AuthUser; session: UserSessionContext } {
  const jwtClaims = extractClaimsFromJwt(token);
  const candidates: Record<string, unknown>[] = [];

  if (isRecord(payload)) {
    candidates.push(payload);
    for (const key of ['usuario', 'user', 'data', 'session'] as const) {
      const nested = payload[key];
      if (isRecord(nested)) {
        candidates.push(nested);
        if (isRecord(nested.usuario)) {
          candidates.push(nested.usuario);
        }
        if (isRecord(nested.user)) {
          candidates.push(nested.user);
        }
      }
    }
  }

  let id: string | number | undefined = jwtClaims.id;
  let nombre: string | undefined = jwtClaims.nombre;
  let correo = jwtClaims.correo ?? fallbackCorreo;
  let rol: string | undefined = jwtClaims.rol;
  let veterinariaId: number | undefined = jwtClaims.veterinariaId;
  let veterinariaNombre: string | undefined = jwtClaims.veterinariaNombre;

  for (const candidate of candidates) {
    if (id === undefined) {
      const rawId = candidate.id ?? candidate.usuarioId ?? candidate.usuario_id;
      if (typeof rawId === 'string' || typeof rawId === 'number') {
        id = rawId;
      }
    }

    if (nombre === undefined) {
      const foundNombre = getNonEmptyString(candidate, [
        'nombreCompleto',
        'nombre_completo',
        'nombre',
        'name',
        'fullName',
      ]);
      if (foundNombre) {
        nombre = foundNombre;
      }
    }

    const foundCorreo = getNonEmptyString(candidate, ['correo', 'email']);
    if (foundCorreo) {
      correo = foundCorreo;
    }

    if (rol === undefined) {
      const foundRol = getNonEmptyString(candidate, ['rol', 'role']);
      if (foundRol) {
        rol = foundRol;
      }
    }

    if (veterinariaId === undefined) {
      veterinariaId = getPositiveInteger(candidate, [
        'veterinariaId',
        'veterinaria_id',
      ]);

      if (veterinariaId === undefined && isRecord(candidate.veterinaria)) {
        veterinariaId = getPositiveInteger(candidate.veterinaria, [
          'id',
          'veterinariaId',
          'veterinaria_id',
        ]);
      }
    }

    if (veterinariaNombre === undefined) {
      const foundVetName = getNonEmptyString(candidate, [
        'veterinariaNombre',
        'veterinaria_nombre',
      ]);
      if (foundVetName) {
        veterinariaNombre = foundVetName;
      } else if (isRecord(candidate.veterinaria)) {
        const nestedVetName = getNonEmptyString(candidate.veterinaria, [
          'nombre',
          'name',
        ]);
        if (nestedVetName) {
          veterinariaNombre = nestedVetName;
        }
      }
    }
  }

  const session: UserSessionContext = {
    veterinariaId,
    veterinariaNombre,
    rol,
  };

  const user: AuthUser = {
    id,
    nombre,
    correo,
    rol,
    veterinariaId,
    veterinariaNombre,
  };

  return { user, session };
}

export const authService = {
  login: async (credentials: LoginCredentials): Promise<AuthSession> => {
    const payload: LoginCredentials = {
      correo: credentials.correo.trim(),
      clave: credentials.clave,
    };

    const response = await api.post<unknown>('/api/auth/login', payload);
    const token = extractToken(response.data);

    if (!token) {
      throw new Error(
        'El servidor no devolvió un token de acceso válido. Contacta al administrador.'
      );
    }

    const { user, session } = extractUserAndSession(
      response.data,
      token,
      payload.correo
    );

    return { token, user, session };
  },

  verifyToken: async (): Promise<void> => {
    await api.get<unknown>('/api/health');
  },
};
