import { useState, type FormEvent } from 'react';
import type {
  ClinicUser,
  CreateUserInput,
  UpdateUserInput,
  UserRole,
} from '@/features/users/types/user.types';
import { Alert } from '@/shared/components/Alert';
import { Button } from '@/shared/components/Button';
import { Input } from '@/shared/components/Input';
import { Modal } from '@/shared/components/Modal';
import { getApiErrorMessage } from '@/shared/types/api.types';

export interface UserFormModalProps {
  isOpen: boolean;
  editingUser: ClinicUser | null;
  isCurrentUser?: boolean;
  onClose: () => void;
  onCreate: (input: CreateUserInput) => Promise<void>;
  onUpdate: (
    userId: number | string,
    input: UpdateUserInput
  ) => Promise<void>;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ROLE_OPTIONS: readonly { value: UserRole; label: string }[] = [
  { value: 'admin', label: 'Administrador' },
  { value: 'veterinario', label: 'Veterinario' },
  { value: 'recepcion', label: 'Recepción' },
];

export function UserFormModal({
  isOpen,
  editingUser,
  isCurrentUser = false,
  onClose,
  onCreate,
  onUpdate,
}: UserFormModalProps) {
  const isEditMode = editingUser !== null;

  const [correo, setCorreo] = useState(editingUser?.correo ?? '');
  const [rol, setRol] = useState<UserRole>(editingUser?.rol ?? 'recepcion');
  const [activo, setActivo] = useState<boolean>(editingUser?.activo ?? true);
  const [clave, setClave] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const trimmedEmail = correo.trim();
    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }

    if (!isEditMode && clave.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    if (isEditMode && clave.length > 0 && clave.length < 8) {
      setError('Si cambias la contraseña, debe tener al menos 8 caracteres.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEditMode) {
        const emailChanged =
          trimmedEmail.toLowerCase() !== editingUser.correo.trim().toLowerCase();
        const roleChanged = rol !== editingUser.rol;
        const activeChanged = !isCurrentUser && activo !== editingUser.activo;
        const passwordChanged = clave.length > 0;

        if (
          !emailChanged &&
          !roleChanged &&
          !activeChanged &&
          !passwordChanged
        ) {
          setError('Realiza al menos un cambio antes de guardar.');
          setIsSubmitting(false);
          return;
        }

        const payload: UpdateUserInput = {
          ...(emailChanged ? { correo: trimmedEmail } : {}),
          ...(roleChanged ? { rol } : {}),
          ...(activeChanged ? { activo } : {}),
          ...(passwordChanged ? { clave } : {}),
        };
        await onUpdate(editingUser.id, payload);
      } else {
        await onCreate({
          correo: trimmedEmail,
          clave,
          rol,
        });
      }
      onClose();
    } catch (err: unknown) {
      setError(
        getApiErrorMessage(
          err,
          isEditMode
            ? 'No se pudieron guardar los cambios del usuario.'
            : 'No se pudo registrar el nuevo usuario.'
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? 'Editar usuario' : 'Nuevo usuario'}
      description={
        isEditMode
          ? `Actualiza el correo, rol, estado o contraseña de ${editingUser.correo}.`
          : 'Registra un nuevo integrante del personal clínico en tu veterinaria.'
      }
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-gutter-md"
      >
        {error ? (
          <Alert variant="error" title="No se pudo completar la operación">
            {error}
          </Alert>
        ) : null}

        <Input
          id="user-form-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          label="Correo electrónico"
          placeholder="usuario@huellavet.com"
          value={correo}
          onChange={(event) => {
            setCorreo(event.target.value);
            setError(null);
          }}
          disabled={isSubmitting}
          required
          leftIcon={
            <span className="material-symbols-outlined text-[20px]">mail</span>
          }
        />

        <div className="flex flex-col gap-gutter-xs">
          <label
            htmlFor="user-form-role"
            className="font-label text-label-md text-light-on-surface"
          >
            Rol en la clínica
          </label>
          <select
            id="user-form-role"
            value={rol}
            onChange={(event) => {
              const value = event.target.value;
              if (
                value === 'admin' ||
                value === 'veterinario' ||
                value === 'recepcion'
              ) {
                setRol(value);
                setError(null);
              }
            }}
            disabled={isSubmitting}
            className="w-full min-h-[44px] px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors duration-state-change disabled:bg-light-surface-container-low"
          >
            {ROLE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {isEditMode && !isCurrentUser ? (
          <label
            htmlFor="user-form-active"
            className="inline-flex items-center justify-between gap-gutter-md rounded-md border border-light-outline-variant/60 bg-light-surface-container-low px-gutter-md py-3 cursor-pointer"
          >
            <div className="flex flex-col">
              <span className="font-label text-label-md text-light-on-surface">
                Usuario activo
              </span>
              <span className="text-body-sm text-light-on-surface-variant">
                Desmarca esta opción para impedir el acceso del usuario.
              </span>
            </div>
            <input
              id="user-form-active"
              type="checkbox"
              checked={activo}
              onChange={(event) => {
                setActivo(event.target.checked);
                setError(null);
              }}
              disabled={isSubmitting}
              className="h-4 w-4 rounded-sm border-light-outline-variant accent-light-primary text-light-primary focus:ring-light-primary"
            />
          </label>
        ) : null}

        <Input
          id="user-form-password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          label={
            isEditMode
              ? 'Nueva contraseña (opcional)'
              : 'Contraseña (mínimo 8 caracteres)'
          }
          placeholder="••••••••"
          hint={
            isEditMode
              ? 'Déjalo vacío si deseas mantener la contraseña actual.'
              : undefined
          }
          value={clave}
          onChange={(event) => {
            setClave(event.target.value);
            setError(null);
          }}
          disabled={isSubmitting}
          required={!isEditMode}
          leftIcon={
            <span className="material-symbols-outlined text-[20px]">lock</span>
          }
          rightSlot={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              disabled={isSubmitting}
              aria-label={
                showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
              }
              aria-pressed={showPassword}
              className="p-1 text-light-on-surface-variant hover:text-light-on-surface cursor-pointer rounded-sm"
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

        <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant/50">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
            loadingText={isEditMode ? 'Guardando...' : 'Registrando...'}
          >
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              {isEditMode ? 'save' : 'person_add'}
            </span>
            <span>{isEditMode ? 'Guardar cambios' : 'Registrar usuario'}</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
}
