import { useCallback, useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { LoginCredentials } from '@/features/auth/types/auth.types';
import { authStorage } from '@/lib/storage';
import { getApiErrorMessage } from '@/shared/types/api.types';

interface LoginFormErrors {
  correo?: string;
  clave?: string;
  veterinariaId?: string;
}

export interface SubmitLoginInput {
  correo: string;
  clave: string;
  veterinariaIdInput?: string;
  rememberSession?: boolean;
}

export interface UseLoginResult {
  initialEmail: string;
  initialRememberSession: boolean;
  isLoading: boolean;
  error: string | null;
  fieldErrors: LoginFormErrors;
  submitLogin: (input: SubmitLoginInput) => Promise<boolean>;
  clearError: () => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function useLogin(): UseLoginResult {
  const { login, clearSessionNotice } = useAuth();
  const [initialEmail] = useState<string>(
    () => authStorage.getRememberedEmail() ?? ''
  );
  const [initialRememberSession] = useState<boolean>(
    () => authStorage.getRememberedEmail() !== null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<LoginFormErrors>({});

  const clearError = useCallback(() => {
    setError(null);
    clearSessionNotice();
  }, [clearSessionNotice]);

  const submitLogin = useCallback(
    async ({
      correo,
      clave,
      veterinariaIdInput = '',
      rememberSession = false,
    }: SubmitLoginInput): Promise<boolean> => {
      const nextErrors: LoginFormErrors = {};
      const trimmedCorreo = correo.trim();
      const trimmedVetId = veterinariaIdInput.trim();

      if (!trimmedCorreo) {
        nextErrors.correo = 'Ingresa tu correo electrónico.';
      } else if (!EMAIL_REGEX.test(trimmedCorreo)) {
        nextErrors.correo = 'Ingresa un correo electrónico válido.';
      }

      if (!clave) {
        nextErrors.clave = 'Ingresa tu contraseña.';
      }

      let parsedVeterinariaId: number | undefined;
      if (trimmedVetId.length > 0) {
        const numericValue = Number(trimmedVetId);
        if (!Number.isInteger(numericValue) || numericValue <= 0) {
          nextErrors.veterinariaId =
            'El ID de veterinaria debe ser un número entero positivo.';
        } else {
          parsedVeterinariaId = numericValue;
        }
      }

      setFieldErrors(nextErrors);
      if (Object.keys(nextErrors).length > 0) {
        return false;
      }

      setIsLoading(true);
      setError(null);
      clearSessionNotice();

      try {
        const credentials: LoginCredentials = {
          correo: trimmedCorreo,
          clave,
          ...(parsedVeterinariaId !== undefined
            ? { veterinariaId: parsedVeterinariaId }
            : {}),
        };
        await login(credentials);

        if (rememberSession) {
          authStorage.setRememberedEmail(trimmedCorreo);
        } else {
          authStorage.clearRememberedEmail();
        }

        return true;
      } catch (err: unknown) {
        setError(
          getApiErrorMessage(
            err,
            'No se pudo iniciar sesión. Verifica tus credenciales.'
          )
        );
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [clearSessionNotice, login]
  );

  return {
    initialEmail,
    initialRememberSession,
    isLoading,
    error,
    fieldErrors,
    submitLogin,
    clearError,
  };
}
