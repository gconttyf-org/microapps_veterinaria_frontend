export interface StoredAuthUser {
  id?: string | number;
  nombre?: string;
  correo: string;
  rol?: string;
  veterinariaId?: number;
}

const TOKEN_KEY = 'app_access_token';
const USER_KEY = 'app_auth_user';
const REMEMBERED_EMAIL_KEY = 'app_remembered_email';

function isStoredAuthUser(value: unknown): value is StoredAuthUser {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  if (typeof candidate.correo !== 'string' || candidate.correo.trim() === '') {
    return false;
  }

  if (
    candidate.id !== undefined &&
    typeof candidate.id !== 'string' &&
    typeof candidate.id !== 'number'
  ) {
    return false;
  }

  if (candidate.nombre !== undefined && typeof candidate.nombre !== 'string') {
    return false;
  }

  if (candidate.rol !== undefined && typeof candidate.rol !== 'string') {
    return false;
  }

  if (
    candidate.veterinariaId !== undefined &&
    typeof candidate.veterinariaId !== 'number'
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
  },
};
