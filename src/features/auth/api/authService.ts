import { api } from '@/lib/axios';
import type {
  AuthSession,
  AuthUser,
  LoginCredentials,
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

function getFiniteNumber(
  record: Record<string, unknown>,
  keys: readonly string[]
): number | undefined {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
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

function extractUser(
  payload: unknown,
  fallbackCredentials: LoginCredentials
): AuthUser {
  const candidates: Record<string, unknown>[] = [];

  if (isRecord(payload)) {
    candidates.push(payload);
    for (const key of ['usuario', 'user', 'data'] as const) {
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

  let id: string | number | undefined;
  let nombre: string | undefined;
  let correo = fallbackCredentials.correo;
  let rol: string | undefined;
  let veterinariaId = fallbackCredentials.veterinariaId;

  for (const candidate of candidates) {
    if (id === undefined) {
      const rawId = candidate.id ?? candidate.usuarioId;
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
      veterinariaId = getFiniteNumber(candidate, [
        'veterinariaId',
        'veterinaria_id',
      ]);
    }
  }

  return {
    id,
    nombre,
    correo,
    rol,
    veterinariaId,
  };
}

export const authService = {
  login: async (credentials: LoginCredentials): Promise<AuthSession> => {
    const payload: LoginCredentials = {
      correo: credentials.correo.trim(),
      clave: credentials.clave,
      ...(credentials.veterinariaId !== undefined
        ? { veterinariaId: credentials.veterinariaId }
        : {}),
    };

    const response = await api.post<unknown>('/api/auth/login', payload);
    const token = extractToken(response.data);

    if (!token) {
      throw new Error(
        'El servidor no devolvió un token de acceso válido. Contacta al administrador.'
      );
    }

    const user = extractUser(response.data, payload);

    return { token, user };
  },

  verifyToken: async (): Promise<void> => {
    await api.get<unknown>('/api/health');
  },
};
