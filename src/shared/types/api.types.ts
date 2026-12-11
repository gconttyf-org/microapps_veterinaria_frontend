import axios from 'axios';

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  statusCode?: number;
  timestamp?: string;
  path?: string;
  message: string | string[];
  error?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

export function extractApiError(data: unknown): ApiError | null {
  if (!isRecord(data)) {
    return null;
  }

  const rawMessage = data.message;
  if (typeof rawMessage !== 'string' && !isStringArray(rawMessage)) {
    return null;
  }

  return {
    statusCode: typeof data.statusCode === 'number' ? data.statusCode : undefined,
    timestamp: typeof data.timestamp === 'string' ? data.timestamp : undefined,
    path: typeof data.path === 'string' ? data.path : undefined,
    message: rawMessage,
    error: typeof data.error === 'string' ? data.error : undefined,
  };
}

export function getApiErrorMessage(
  error: unknown,
  fallbackMessage = 'Ocurrió un error inesperado. Intenta nuevamente.'
): string {
  if (axios.isAxiosError(error)) {
    const parsed = extractApiError(error.response?.data);
    if (parsed) {
      return Array.isArray(parsed.message)
        ? parsed.message.join('. ')
        : parsed.message;
    }

    if (error.code === 'ECONNABORTED') {
      return 'La conexión tardó demasiado. Verifica tu red e intenta nuevamente.';
    }

    if (!error.response) {
      return 'No se pudo conectar con el servidor. Verifica tu conexión o el estado del backend.';
    }

    if (error.response.status === 401) {
      return 'Credenciales inválidas o sesión expirada.';
    }

    if (error.response.status === 403) {
      return 'Usuario bloqueado o sin clínica activa.';
    }
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallbackMessage;
}
