import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { usersService } from '@/features/users/api/usersService';
import type {
  ClinicUser,
  CreateUserInput,
  UpdateUserInput,
  UserFilterCounts,
  UserFilterKey,
} from '@/features/users/types/user.types';
import { extractVeterinariaIdFromJwt } from '@/lib/jwt';
import { getApiErrorMessage } from '@/shared/types/api.types';

export interface UseUsersResult {
  veterinariaId: number | undefined;
  veterinariaNombre: string | undefined;
  users: readonly ClinicUser[];
  filteredUsers: readonly ClinicUser[];
  counts: UserFilterCounts;
  filter: UserFilterKey;
  searchQuery: string;
  isLoading: boolean;
  error: string | null;
  actionError: string | null;
  successNotice: string | null;
  togglingUserId: number | string | null;
  setFilter: (next: UserFilterKey) => void;
  setSearchQuery: (value: string) => void;
  resetFilters: () => void;
  clearActionError: () => void;
  clearSuccessNotice: () => void;
  refetch: () => void;
  getUserDetail: (userId: number | string) => Promise<ClinicUser | null>;
  createUser: (input: CreateUserInput) => Promise<void>;
  updateUser: (
    userId: number | string,
    input: UpdateUserInput
  ) => Promise<void>;
  toggleUserBlock: (targetUser: ClinicUser) => Promise<void>;
}

interface FetchState {
  requestKey: string | null;
  users: readonly ClinicUser[];
  error: string | null;
}

const EMPTY_USERS: readonly ClinicUser[] = [];

const MISSING_VET_ID_ERROR =
  'No se encontró el identificador de la veterinaria (veterinariaId) en tu token JWT. Cierra sesión e ingresa nuevamente.';

export function useUsers(): UseUsersResult {
  const { token, user, session } = useAuth();
  const veterinariaId =
    session?.veterinariaId ??
    extractVeterinariaIdFromJwt(token) ??
    user?.veterinariaId;
  const veterinariaNombre =
    session?.veterinariaNombre ?? user?.veterinariaNombre;

  const [reloadTick, setReloadTick] = useState(0);
  const [filter, setFilter] = useState<UserFilterKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [togglingUserId, setTogglingUserId] = useState<number | string | null>(
    null
  );

  const activeRequestKey =
    veterinariaId !== undefined ? `${veterinariaId}:${reloadTick}` : null;

  const [state, setState] = useState<FetchState>({
    requestKey: null,
    users: EMPTY_USERS,
    error: null,
  });

  useEffect(() => {
    if (veterinariaId === undefined || activeRequestKey === null) {
      return;
    }

    let cancelled = false;

    usersService
      .getAll(veterinariaId)
      .then((list) => {
        if (cancelled) {
          return;
        }
        setState({
          requestKey: activeRequestKey,
          users: list,
          error: null,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) {
          return;
        }
        setState((prev) => ({
          requestKey: activeRequestKey,
          users: prev.users,
          error: getApiErrorMessage(
            err,
            'No se pudo cargar la relación de usuarios registrados.'
          ),
        }));
      });

    return () => {
      cancelled = true;
    };
  }, [activeRequestKey, veterinariaId]);

  const refetch = useCallback(() => {
    setActionError(null);
    setReloadTick((prev) => prev + 1);
  }, []);

  const getUserDetail = useCallback(
    async (userId: number | string): Promise<ClinicUser | null> => {
      if (veterinariaId === undefined) {
        return null;
      }
      return usersService.getById(veterinariaId, userId);
    },
    [veterinariaId]
  );

  const createUser = useCallback(
    async (input: CreateUserInput): Promise<void> => {
      if (veterinariaId === undefined) {
        throw new Error(MISSING_VET_ID_ERROR);
      }
      setActionError(null);
      await usersService.create(veterinariaId, input);
      setSuccessNotice(`Usuario ${input.correo.trim()} registrado correctamente.`);
      setReloadTick((prev) => prev + 1);
    },
    [veterinariaId]
  );

  const updateUser = useCallback(
    async (userId: number | string, input: UpdateUserInput): Promise<void> => {
      if (veterinariaId === undefined) {
        throw new Error(MISSING_VET_ID_ERROR);
      }
      setActionError(null);
      await usersService.update(veterinariaId, userId, input);
      setSuccessNotice('Usuario actualizado correctamente.');
      setReloadTick((prev) => prev + 1);
    },
    [veterinariaId]
  );

  const toggleUserBlock = useCallback(
    async (targetUser: ClinicUser): Promise<void> => {
      if (veterinariaId === undefined) {
        setActionError(MISSING_VET_ID_ERROR);
        return;
      }

      setTogglingUserId(targetUser.id);
      setActionError(null);
      setSuccessNotice(null);

      try {
        if (targetUser.activo) {
          await usersService.block(veterinariaId, targetUser.id);
          setSuccessNotice(`Usuario ${targetUser.correo} bloqueado correctamente.`);
        } else {
          await usersService.unblock(veterinariaId, targetUser.id);
          setSuccessNotice(
            `Usuario ${targetUser.correo} desbloqueado correctamente.`
          );
        }
        setReloadTick((prev) => prev + 1);
      } catch (err: unknown) {
        setActionError(
          getApiErrorMessage(
            err,
            targetUser.activo
              ? 'No se pudo bloquear al usuario.'
              : 'No se pudo desbloquear al usuario.'
          )
        );
      } finally {
        setTogglingUserId(null);
      }
    },
    [veterinariaId]
  );

  const resetFilters = useCallback(() => {
    setFilter('all');
    setSearchQuery('');
  }, []);

  const clearActionError = useCallback(() => {
    setActionError(null);
  }, []);

  const clearSuccessNotice = useCallback(() => {
    setSuccessNotice(null);
  }, []);

  const users = activeRequestKey === null ? EMPTY_USERS : state.users;

  const counts = useMemo<UserFilterCounts>(() => {
    let active = 0;
    let blocked = 0;
    for (const item of users) {
      if (item.activo) {
        active += 1;
      } else {
        blocked += 1;
      }
    }
    return {
      all: users.length,
      active,
      blocked,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return users.filter((item) => {
      if (filter === 'active' && !item.activo) {
        return false;
      }
      if (filter === 'blocked' && item.activo) {
        return false;
      }

      if (!query) {
        return true;
      }

      return (
        item.correo.toLowerCase().includes(query) ||
        (item.nombre?.toLowerCase().includes(query) ?? false) ||
        item.rolLabel.toLowerCase().includes(query) ||
        String(item.id).toLowerCase().includes(query)
      );
    });
  }, [filter, searchQuery, users]);

  const isLoading =
    activeRequestKey !== null && state.requestKey !== activeRequestKey;

  const error =
    activeRequestKey === null ? MISSING_VET_ID_ERROR : state.error;

  return {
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
  };
}
