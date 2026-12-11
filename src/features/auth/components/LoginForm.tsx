import { useState, type FormEvent } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useLogin } from '@/features/auth/hooks/useLogin';
import { Alert } from '@/shared/components/Alert';
import { Button } from '@/shared/components/Button';
import { Input } from '@/shared/components/Input';

interface LoginFormProps {
  onSuccess: () => void;
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const { sessionNotice } = useAuth();
  const {
    initialEmail,
    initialRememberSession,
    isLoading,
    error,
    fieldErrors,
    submitLogin,
    clearError,
  } = useLogin();

  const [correo, setCorreo] = useState(initialEmail);
  const [clave, setClave] = useState('');
  const [rememberSession, setRememberSession] = useState(initialRememberSession);
  const [showPassword, setShowPassword] = useState(false);
  const [showRecoveryHelp, setShowRecoveryHelp] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setShowRecoveryHelp(false);
    const ok = await submitLogin({
      correo,
      clave,
      rememberSession,
    });
    if (ok) {
      onSuccess();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-gutter-md"
    >
      {error ? (
        <Alert variant="error" title="No se pudo iniciar sesión">
          {error}
        </Alert>
      ) : sessionNotice ? (
        <Alert variant="info" title="Sesión requerida">
          {sessionNotice}
        </Alert>
      ) : showRecoveryHelp ? (
        <Alert variant="info" title="Recuperación de acceso">
          Solicita el restablecimiento de tu contraseña al administrador de tu
          clínica veterinaria.
        </Alert>
      ) : null}

      <Input
        id="login-email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        label="Correo electrónico"
        placeholder="dra.sofia@huellavet.com"
        required
        value={correo}
        onChange={(event) => {
          setCorreo(event.target.value);
          clearError();
        }}
        error={fieldErrors.correo}
        disabled={isLoading}
        leftIcon={
          <span className="material-symbols-outlined text-[20px]">mail</span>
        }
      />

      <Input
        id="login-password"
        name="password"
        type={showPassword ? 'text' : 'password'}
        autoComplete="current-password"
        label="Contraseña"
        placeholder="••••••••"
        required
        value={clave}
        onChange={(event) => {
          setClave(event.target.value);
          clearError();
        }}
        error={fieldErrors.clave}
        disabled={isLoading}
        leftIcon={
          <span className="material-symbols-outlined text-[20px]">lock</span>
        }
        rightSlot={
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            disabled={isLoading}
            aria-label={
              showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
            }
            aria-pressed={showPassword}
            className="p-1 text-light-on-surface-variant hover:text-light-on-surface cursor-pointer transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary rounded-sm disabled:cursor-not-allowed"
          >
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              {showPassword ? 'visibility_off' : 'visibility'}
            </span>
          </button>
        }
      />

      <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs">
        <label
          htmlFor="login-remember"
          className="inline-flex items-center gap-gutter-sm cursor-pointer select-none"
        >
          <input
            id="login-remember"
            name="rememberSession"
            type="checkbox"
            checked={rememberSession}
            onChange={(event) => setRememberSession(event.target.checked)}
            disabled={isLoading}
            className="h-4 w-4 rounded-sm border-light-outline-variant accent-light-primary text-light-primary focus:ring-light-primary"
          />
          <span className="text-body-sm text-light-on-surface-variant">
            Recordar sesión
          </span>
        </label>

        <button
          type="button"
          onClick={() => {
            clearError();
            setShowRecoveryHelp((prev) => !prev);
          }}
          className="font-label text-label-md text-light-primary hover:underline cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded-sm"
        >
          ¿Olvidaste tu contraseña?
        </button>
      </div>

      <div className="pt-gutter-sm">
        <Button
          type="submit"
          variant="primary"
          isLoading={isLoading}
          loadingText="Verificando credenciales..."
          className="w-full"
        >
          <span>Iniciar sesión</span>
          <span
            className="material-symbols-outlined text-[20px]"
            aria-hidden="true"
          >
            arrow_forward
          </span>
        </Button>
      </div>
    </form>
  );
}
