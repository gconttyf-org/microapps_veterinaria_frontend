import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, LogIn } from 'lucide-react';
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
  const { isLoading, error, fieldErrors, submitLogin, clearError } = useLogin();

  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [veterinariaIdInput, setVeterinariaIdInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ok = await submitLogin({ correo, clave, veterinariaIdInput });
    if (ok) {
      onSuccess();
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {error ? (
        <Alert variant="error" title="No se pudo iniciar sesión">
          {error}
        </Alert>
      ) : sessionNotice ? (
        <Alert variant="info" title="Sesión requerida">
          {sessionNotice}
        </Alert>
      ) : null}

      <Input
        id="login-correo"
        name="correo"
        type="email"
        label="Correo electrónico"
        placeholder="dra.lopez@sanroque.vet"
        autoComplete="email"
        required
        value={correo}
        onChange={(event) => {
          setCorreo(event.target.value);
          clearError();
        }}
        error={fieldErrors.correo}
        disabled={isLoading}
      />

      <div className="space-y-1.5">
        <label
          htmlFor="login-clave"
          className="block text-sm font-medium text-slate-700"
        >
          Contraseña
        </label>
        <div className="relative">
          <input
            id="login-clave"
            name="clave"
            type={showPassword ? 'text' : 'password'}
            placeholder="Ingresa tu contraseña"
            autoComplete="current-password"
            required
            value={clave}
            onChange={(event) => {
              setClave(event.target.value);
              clearError();
            }}
            disabled={isLoading}
            aria-invalid={Boolean(fieldErrors.clave)}
            aria-describedby={fieldErrors.clave ? 'login-clave-error' : undefined}
            className="block w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-3.5 pr-11 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-light disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 aria-[invalid=true]:border-red-400 aria-[invalid=true]:focus:border-red-500 aria-[invalid=true]:focus:ring-red-200"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            disabled={isLoading}
            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-slate-700 focus-visible:outline-none focus-visible:text-brand-primary"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {fieldErrors.clave ? (
          <p
            id="login-clave-error"
            role="alert"
            className="text-xs font-medium text-red-600"
          >
            {fieldErrors.clave}
          </p>
        ) : null}
      </div>

      <Input
        id="login-veterinaria-id"
        name="veterinariaId"
        type="number"
        inputMode="numeric"
        min={1}
        label="ID de veterinaria (opcional)"
        placeholder="Ej. 1"
        hint="Solo necesario si tu correo pertenece a más de una veterinaria."
        value={veterinariaIdInput}
        onChange={(event) => {
          setVeterinariaIdInput(event.target.value);
          clearError();
        }}
        error={fieldErrors.veterinariaId}
        disabled={isLoading}
      />

      <Button
        type="submit"
        isLoading={isLoading}
        loadingText="Verificando credenciales..."
        className="w-full"
      >
        <LogIn className="h-4 w-4" aria-hidden="true" />
        <span>Iniciar sesión</span>
      </Button>
    </form>
  );
}
