import type { ClinicUser, UserRole } from '@/features/users/types/user.types';
import { Badge, type BadgeVariant } from '@/shared/components/Badge';
import { Button } from '@/shared/components/Button';

export interface UsersTableProps {
  users: readonly ClinicUser[];
  totalCount: number;
  currentUserEmail?: string;
  isLoading: boolean;
  hasError?: boolean;
  togglingUserId: number | string | null;
  hasActiveFilters: boolean;
  onEditUser: (user: ClinicUser) => void;
  onToggleBlock: (user: ClinicUser) => void;
  onResetFilters: () => void;
  onOpenNewUser: () => void;
  onRetry?: () => void;
}

const SKELETON_ROWS = [0, 1, 2, 3] as const;

function getRoleBadgeVariant(role: UserRole): BadgeVariant {
  switch (role) {
    case 'admin':
      return 'accent';
    case 'veterinario':
      return 'success';
    case 'recepcion':
    default:
      return 'neutral';
  }
}

function getEmailInitials(email: string, nombre?: string): string {
  const source = nombre && nombre.trim().length > 0 ? nombre : email.split('@')[0] ?? '';
  const parts = source.split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase() || 'US';
}

export function UsersTable({
  users,
  totalCount,
  currentUserEmail,
  isLoading,
  hasError = false,
  togglingUserId,
  hasActiveFilters,
  onEditUser,
  onToggleBlock,
  onResetFilters,
  onOpenNewUser,
  onRetry,
}: UsersTableProps) {
  const normalizedCurrentEmail = currentUserEmail?.trim().toLowerCase();

  return (
    <section
      aria-label="Relación de usuarios registrados"
      className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant/60 shadow-[0_8px_24px_-4px_rgba(0,33,18,0.06)] overflow-hidden"
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-light-outline-variant/60 bg-light-surface-container-low">
              <th
                scope="col"
                className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant"
              >
                ID
              </th>
              <th
                scope="col"
                className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant"
              >
                Usuario
              </th>
              <th
                scope="col"
                className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant"
              >
                Rol
              </th>
              <th
                scope="col"
                className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant"
              >
                Estado
              </th>
              <th
                scope="col"
                className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant"
              >
                Registro
              </th>
              <th
                scope="col"
                className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant text-right"
              >
                Acciones
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-light-outline-variant/40">
            {isLoading ? (
              SKELETON_ROWS.map((row) => (
                <tr key={row}>
                  <td className="px-gutter-lg py-gutter-md">
                    <div className="h-4 w-10 rounded-sm bg-light-surface-container animate-pulse" />
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <div className="flex items-center gap-gutter-sm">
                      <div className="h-9 w-9 rounded-full bg-light-surface-container animate-pulse" />
                      <div className="h-4 w-44 rounded-sm bg-light-surface-container animate-pulse" />
                    </div>
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <div className="h-6 w-24 rounded-full bg-light-surface-container animate-pulse" />
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <div className="h-6 w-20 rounded-full bg-light-surface-container animate-pulse" />
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <div className="h-4 w-24 rounded-sm bg-light-surface-container animate-pulse" />
                  </td>
                  <td className="px-gutter-lg py-gutter-md text-right">
                    <div className="ml-auto h-4 w-28 rounded-sm bg-light-surface-container animate-pulse" />
                  </td>
                </tr>
              ))
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-gutter-lg py-section text-center">
                  <div className="mx-auto flex max-w-md flex-col items-center gap-gutter-sm">
                    <div className="w-12 h-12 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
                      <span
                        className="material-symbols-outlined text-[24px]"
                        aria-hidden="true"
                      >
                        {hasError && totalCount === 0
                          ? 'cloud_off'
                          : totalCount === 0
                            ? 'manage_accounts'
                            : 'search_off'}
                      </span>
                    </div>

                    <h2 className="font-headline text-title-lg text-light-on-surface">
                      {hasError && totalCount === 0
                        ? 'No se pudo obtener la relación de usuarios'
                        : totalCount === 0
                          ? 'No hay usuarios registrados'
                          : 'No se encontraron usuarios'}
                    </h2>

                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {hasError && totalCount === 0
                        ? 'Revisa el mensaje de error superior o intenta consultar nuevamente al servidor.'
                        : totalCount === 0
                          ? 'Registra a los integrantes del equipo clínico para gestionar sus accesos y roles.'
                          : 'Prueba cambiando el filtro de estado o buscando con otro correo o rol.'}
                    </p>

                    <div className="pt-gutter-xs">
                      {hasError && totalCount === 0 && onRetry ? (
                        <Button variant="secondary" onClick={onRetry}>
                          Reintentar
                        </Button>
                      ) : hasActiveFilters && totalCount > 0 ? (
                        <Button variant="secondary" onClick={onResetFilters}>
                          Limpiar filtros
                        </Button>
                      ) : (
                        <Button variant="primary" onClick={onOpenNewUser}>
                          <span
                            className="material-symbols-outlined text-[20px]"
                            aria-hidden="true"
                          >
                            person_add
                          </span>
                          <span>Nuevo usuario</span>
                        </Button>
                      )}
                    </div>
                  </div>
                </td>
              </tr>
            ) : (
              users.map((item) => {
                const isCurrentUser =
                  normalizedCurrentEmail !== undefined &&
                  item.correo.toLowerCase() === normalizedCurrentEmail;
                const isToggling = togglingUserId === item.id;

                return (
                  <tr
                    key={item.id}
                    className="hover:bg-light-surface-container-low/60 transition-colors duration-state-change"
                  >
                    <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-on-surface-variant tabular-nums whitespace-nowrap">
                      #{item.id}
                    </td>

                    <td className="px-gutter-lg py-gutter-md">
                      <div className="flex items-center gap-gutter-sm min-w-0">
                        <div
                          aria-hidden="true"
                          className="w-9 h-9 rounded-full bg-light-secondary-container text-light-on-secondary-container font-headline text-label-md flex items-center justify-center shrink-0 select-none"
                        >
                          {getEmailInitials(item.correo, item.nombre)}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <div className="flex flex-wrap items-center gap-gutter-xs min-w-0">
                            <span className="text-title-md text-light-on-surface truncate">
                              {item.nombre && item.nombre !== item.correo
                                ? item.nombre
                                : item.correo}
                            </span>
                            {isCurrentUser ? (
                              <span className="px-2 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-label-sm">
                                Tú
                              </span>
                            ) : null}
                          </div>
                          {item.nombre && item.nombre !== item.correo ? (
                            <span className="text-body-sm text-light-on-surface-variant truncate">
                              {item.correo}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </td>

                    <td className="px-gutter-lg py-gutter-md">
                      <Badge
                        variant={getRoleBadgeVariant(item.rol)}
                        className="whitespace-nowrap"
                      >
                        {item.rolLabel}
                      </Badge>
                    </td>

                    <td className="px-gutter-lg py-gutter-md">
                      <Badge
                        variant={item.activo ? 'success' : 'error'}
                        className="whitespace-nowrap"
                      >
                        {item.activo ? 'Activo' : 'Bloqueado'}
                      </Badge>
                    </td>

                    <td className="px-gutter-lg py-gutter-md font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">
                      {item.createdAt ?? '—'}
                    </td>

                    <td className="px-gutter-lg py-gutter-md text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-gutter-md">
                        <button
                          type="button"
                          onClick={() => onEditUser(item)}
                          disabled={isToggling}
                          className="font-label text-label-md text-light-primary hover:underline cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded-sm"
                        >
                          Editar
                        </button>

                        {!isCurrentUser ? (
                          <button
                            type="button"
                            onClick={() => onToggleBlock(item)}
                            disabled={togglingUserId !== null}
                            className={`font-label text-label-md hover:underline cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 rounded-sm ${
                              item.activo
                                ? 'text-light-error focus-visible:outline-light-error'
                                : 'text-success focus-visible:outline-success'
                            }`}
                          >
                            {isToggling
                              ? 'Procesando...'
                              : item.activo
                                ? 'Bloquear'
                                : 'Desbloquear'}
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
