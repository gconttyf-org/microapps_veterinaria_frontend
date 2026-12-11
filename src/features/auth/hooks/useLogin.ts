import { useCallback, useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { LoginCredentials } from '@/features/auth/types/auth.types';
import { getApiErrorMessage } from '@/shared/types/api.types';

interface LoginFormErrors {
  correo?: string;
  clave?: string;
  veterinariaId?: string;
}

export interface UseLoginResult {
  isLoading: boolean;
  error: string | null;
  fieldErrors: LoginFormErrors;
  submitLogin: (input: {
    correo: string;
    clave: string;
    veterinariaIdInput: string;
  }) => Promise<boolean>;
  clearError: () => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function useLogin(): UseLoginResult {
  const { login, clearSessionNotice } = useAuth();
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
      veterinariaIdInput,
    }: {
      correo: string;
      clave: string;
      veterinariaIdInput: string;
    }): Promise<boolean> => {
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
    isLoading,
    error,
    fieldErrors,
    submitLogin,
    clearError,
  };
}
