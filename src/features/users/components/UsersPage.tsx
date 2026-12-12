import { useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { UserFiltersBar } from '@/features/users/components/UserFiltersBar';
import { UserFormModal } from '@/features/users/components/UserFormModal';
import { UsersTable } from '@/features/users/components/UsersTable';
import { useUsers } from '@/features/users/hooks/useUsers';
import type { ClinicUser } from '@/features/users/types/user.types';
import { Alert } from '@/shared/components/Alert';
import { Button } from '@/shared/components/Button';
import { PageHeader } from '@/shared/components/layout/PageHeader';
import { formatCurrentSpanishDate } from '@/shared/utils/dateFormat';

export function UsersPage() {
  const { user: currentUser } = useAuth();
  const {
    veterinariaId,
    veterinariaNombre,
    users,
    filteredUsers,
    counts,
    filter,
    searchQuery,
    isLoading,
    error,
    actionError,
    successNotice,
    togglingUserId,
    setFilter,
    setSearchQuery,
    resetFilters,
    clearActionError,
    clearSuccessNotice,
    refetch,
    getUserDetail,
    createUser,
    updateUser,
    toggleUserBlock,
  } = useUsers();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<ClinicUser | null>(null);

  useEffect(() => {
    document.title = 'Usuarios — Huella Clínica Veterinaria';
  }, []);

  const handleOpenCreate = () => {
    clearActionError();
    clearSuccessNotice();
    setEditingUser(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = async (target: ClinicUser) => {
    clearActionError();
    clearSuccessNotice();
    setEditingUser(target);
    setIsModalOpen(true);

    try {
      const freshUser = await getUserDetail(target.id);
      if (freshUser) {
        setEditingUser(freshUser);
      }
    } catch {
      // Mantiene los datos de la fila ya cargada si falla el refresco de detalle
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
  };

  const todayLabel = formatCurrentSpanishDate();
  const totalLabel = `${counts.all} ${counts.all === 1 ? 'usuario registrado' : 'usuarios registrados'}`;
  const clinicLabel = veterinariaNombre
    ? ` · ${veterinariaNombre}`
    : veterinariaId !== undefined
      ? ` · Veterinaria #${veterinariaId}`
      : '';
  const hasActiveFilters = filter !== 'all' || searchQuery.trim().length > 0;
  const isEditingCurrentUser =
    editingUser !== null &&
    currentUser?.correo !== undefined &&
    editingUser.correo.toLowerCase() === currentUser.correo.toLowerCase();

  return (
    <div
      aria-labelledby="users-heading"
      className="flex flex-col gap-gutter-lg"
    >
      <PageHeader
        headingId="users-heading"
        title="Gestión de usuarios"
        subtitle={`${todayLabel} · ${totalLabel}${clinicLabel}`}
        pendingNotificationsCount={counts.blocked}
        notificationsMessage={
          counts.blocked > 0
            ? `Hay ${counts.blocked} ${counts.blocked === 1 ? 'usuario bloqueado' : 'usuarios bloqueados'} en la clínica.`
            : 'Todos los usuarios registrados se encuentran activos.'
        }
        action={
          <Button
            variant="primary"
            onClick={handleOpenCreate}
            disabled={veterinariaId === undefined}
            className="shrink-0"
          >
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              person_add
            </span>
            <span>Nuevo usuario</span>
          </Button>
        }
      />

      {error ? (
        <Alert variant="error" title="No se pudieron cargar los usuarios">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span>{error}</span>
            {veterinariaId !== undefined ? (
              <button
                type="button"
                onClick={refetch}
                className="font-label text-label-md underline cursor-pointer"
              >
                Reintentar
              </button>
            ) : null}
          </div>
        </Alert>
      ) : actionError ? (
        <Alert variant="error" title="No se pudo actualizar el usuario">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span>{actionError}</span>
            <button
              type="button"
              onClick={clearActionError}
              className="font-label text-label-md underline cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </Alert>
      ) : successNotice ? (
        <Alert variant="success" title="Operación completada">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span>{successNotice}</span>
            <button
              type="button"
              onClick={clearSuccessNotice}
              className="font-label text-label-md underline cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </Alert>
      ) : null}

      <UserFiltersBar
        activeFilter={filter}
        counts={counts}
        searchQuery={searchQuery}
        onFilterChange={setFilter}
        onSearchChange={setSearchQuery}
      />

      <UsersTable
        users={filteredUsers}
        totalCount={users.length}
        currentUserEmail={currentUser?.correo}
        isLoading={isLoading}
        hasError={Boolean(error)}
        togglingUserId={togglingUserId}
        hasActiveFilters={hasActiveFilters}
        onEditUser={(target) => void handleOpenEdit(target)}
        onToggleBlock={(target) => void toggleUserBlock(target)}
        onResetFilters={resetFilters}
        onOpenNewUser={handleOpenCreate}
        onRetry={veterinariaId !== undefined ? refetch : undefined}
      />

      {isModalOpen ? (
        <UserFormModal
          key={
            editingUser
              ? `edit-${editingUser.id}-${editingUser.correo}-${editingUser.rol}-${String(editingUser.activo)}`
              : 'create-user'
          }
          isOpen={isModalOpen}
          editingUser={editingUser}
          isCurrentUser={isEditingCurrentUser}
          onClose={handleCloseModal}
          onCreate={createUser}
          onUpdate={updateUser}
        />
      ) : null}
    </div>
  );
}
