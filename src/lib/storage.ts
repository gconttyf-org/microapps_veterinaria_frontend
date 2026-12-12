export interface StoredSessionContext {
  veterinariaId?: number;
  veterinariaNombre?: string;
  rol?: string;
}

export interface StoredAuthUser {
  id?: string | number;
  nombre?: string;
  correo: string;
  rol?: string;
  veterinariaId?: number;
  veterinariaNombre?: string;
}

const TOKEN_KEY = 'app_access_token';
const USER_KEY = 'app_auth_user';
const SESSION_CONTEXT_KEY = 'app_auth_session';
const REMEMBERED_EMAIL_KEY = 'app_remembered_email';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStoredSessionContext(value: unknown): value is StoredSessionContext {
  if (!isRecord(value)) {
    return false;
  }

  if (
    value.veterinariaId !== undefined &&
    typeof value.veterinariaId !== 'number'
  ) {
    return false;
  }

  if (
    value.veterinariaNombre !== undefined &&
    typeof value.veterinariaNombre !== 'string'
  ) {
    return false;
  }

  if (value.rol !== undefined && typeof value.rol !== 'string') {
    return false;
  }

  return true;
}

function isStoredAuthUser(value: unknown): value is StoredAuthUser {
  if (!isRecord(value)) {
    return false;
  }

  if (typeof value.correo !== 'string' || value.correo.trim() === '') {
    return false;
  }

  if (
    value.id !== undefined &&
    typeof value.id !== 'string' &&
    typeof value.id !== 'number'
  ) {
    return false;
  }

  if (value.nombre !== undefined && typeof value.nombre !== 'string') {
    return false;
  }

  if (value.rol !== undefined && typeof value.rol !== 'string') {
    return false;
  }

  if (
    value.veterinariaId !== undefined &&
    typeof value.veterinariaId !== 'number'
  ) {
    return false;
  }

  if (
    value.veterinariaNombre !== undefined &&
    typeof value.veterinariaNombre !== 'string'
  ) {
    return false;
  }

  return true;
}

export const authStorage = {
  getToken: (): string | null => {
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      return token && token.trim().length > 0 ? token : null;
    } catch {
      return null;
    }
  },
  setToken: (token: string): void => {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      // Storage unavailable (e.g. restricted browser privacy mode)
    }
  },
  clearToken: (): void => {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      // Storage unavailable
    }
  },
  getUser: (): StoredAuthUser | null => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      if (!raw) {
        return null;
      }
      const parsed: unknown = JSON.parse(raw);
      return isStoredAuthUser(parsed) ? parsed : null;
    } catch {
      return null;
    }
  },
  setUser: (user: StoredAuthUser): void => {
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch {
      // Storage unavailable
    }
  },
  clearUser: (): void => {
    try {
      localStorage.removeItem(USER_KEY);
    } catch {
      // Storage unavailable
    }
  },
  getSessionContext: (): StoredSessionContext | null => {
    try {
      const raw = localStorage.getItem(SESSION_CONTEXT_KEY);
      if (!raw) {
        return null;
      }
      const parsed: unknown = JSON.parse(raw);
      return isStoredSessionContext(parsed) ? parsed : null;
    } catch {
      return null;
    }
  },
  setSessionContext: (session: StoredSessionContext): void => {
    try {
      localStorage.setItem(SESSION_CONTEXT_KEY, JSON.stringify(session));
    } catch {
      // Storage unavailable
    }
  },
  clearSessionContext: (): void => {
    try {
      localStorage.removeItem(SESSION_CONTEXT_KEY);
    } catch {
      // Storage unavailable
    }
  },
  getRememberedEmail: (): string | null => {
    try {
      const email = localStorage.getItem(REMEMBERED_EMAIL_KEY);
      return email && email.trim().length > 0 ? email.trim() : null;
    } catch {
      return null;
    }
  },
  setRememberedEmail: (email: string): void => {
    try {
      localStorage.setItem(REMEMBERED_EMAIL_KEY, email.trim());
    } catch {
      // Storage unavailable
    }
  },
  clearRememberedEmail: (): void => {
    try {
      localStorage.removeItem(REMEMBERED_EMAIL_KEY);
    } catch {
      // Storage unavailable
    }
  },
  clearSession: (): void => {
    authStorage.clearToken();
    authStorage.clearUser();
    authStorage.clearSessionContext();
  },
};
