import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { appointmentsService } from '@/features/appointments/api/appointmentsService';
import type {
  AppointmentFilterCounts,
  AppointmentFilterKey,
  AppointmentItem,
  AppointmentsCollection,
  AppointmentStatus,
  CreateAppointmentPayload,
  PetSelectOption,
} from '@/features/appointments/types/appointment.types';
import { extractVeterinariaIdFromJwt } from '@/lib/jwt';
import { getApiErrorMessage } from '@/shared/types/api.types';

export interface UseAppointmentsResult {
  appointments: readonly AppointmentItem[];
  filteredAppointments: readonly AppointmentItem[];
  pets: readonly PetSelectOption[];
  counts: AppointmentFilterCounts;
  filter: AppointmentFilterKey;
  searchQuery: string;
  isLoading: boolean;
  error: string | null;
  setFilter: (next: AppointmentFilterKey) => void;
  setSearchQuery: (value: string) => void;
  resetFilters: () => void;
  refetch: () => void;
  createAppointment: (payload: CreateAppointmentPayload) => Promise<void>;
  updateAppointmentStatus: (
    appointmentId: number | string,
    estado: AppointmentStatus
  ) => Promise<void>;
  getAvailableSlots: (fecha: string) => Promise<string[]>;
}

const EMPTY_COLLECTION: AppointmentsCollection = {
  appointments: [],
  pets: [],
};

interface FetchState {
  requestKey: string | null;
  collection: AppointmentsCollection;
  error: string | null;
}

export function useAppointments(): UseAppointmentsResult {
  const { token, user, session } = useAuth();
  const veterinariaId =
    session?.veterinariaId ??
    extractVeterinariaIdFromJwt(token) ??
    user?.veterinariaId;

  const [reloadTick, setReloadTick] = useState(0);
  const [filter, setFilter] = useState<AppointmentFilterKey>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const activeRequestKey =
    veterinariaId !== undefined ? `${veterinariaId}:${reloadTick}` : null;

  const [state, setState] = useState<FetchState>({
    requestKey: null,
    collection: EMPTY_COLLECTION,
    error: null,
  });

  useEffect(() => {
    if (veterinariaId === undefined || activeRequestKey === null) {
      return;
    }

    let cancelled = false;

    appointmentsService
      .getAll(veterinariaId)
      .then((collection) => {
        if (cancelled) {
          return;
        }
        setState({
          requestKey: activeRequestKey,
          collection,
          error: null,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) {
          return;
        }
        setState((prev) => ({
          requestKey: activeRequestKey,
          collection: prev.collection,
          error: getApiErrorMessage(
            err,
            'No se pudo cargar el listado de citas reservadas.'
          ),
        }));
      });

    return () => {
      cancelled = true;
    };
  }, [activeRequestKey, veterinariaId]);

  const refetch = useCallback(() => {
    setReloadTick((prev) => prev + 1);
  }, []);

  const createAppointment = useCallback(
    async (payload: CreateAppointmentPayload): Promise<void> => {
      if (veterinariaId === undefined) {
        throw new Error('No se identificó la veterinaria asociada a tu cuenta.');
      }
      await appointmentsService.create(veterinariaId, payload);
      setReloadTick((prev) => prev + 1);
    },
    [veterinariaId]
  );

  const updateAppointmentStatus = useCallback(
    async (
      appointmentId: number | string,
      estado: AppointmentStatus
    ): Promise<void> => {
      if (veterinariaId === undefined) {
        throw new Error('No se identificó la veterinaria asociada a tu cuenta.');
      }
      await appointmentsService.updateStatus(veterinariaId, appointmentId, estado);
      setReloadTick((prev) => prev + 1);
    },
    [veterinariaId]
  );

  const getAvailableSlots = useCallback(
    async (fecha: string): Promise<string[]> => {
      if (veterinariaId === undefined || !fecha) {
        return [];
      }
      return appointmentsService.getAvailability(veterinariaId, fecha);
    },
    [veterinariaId]
  );

  const resetFilters = useCallback(() => {
    setFilter('all');
    setSearchQuery('');
  }, []);

  const appointments =
    activeRequestKey === null
      ? EMPTY_COLLECTION.appointments
      : state.collection.appointments;
  const pets =
    activeRequestKey === null ? EMPTY_COLLECTION.pets : state.collection.pets;

  const counts = useMemo<AppointmentFilterCounts>(() => {
    let confirmed = 0;
    let waiting = 0;
    let completed = 0;

    for (const item of appointments) {
      if (item.estado === 'confirmada') {
        confirmed += 1;
      } else if (item.estado === 'pendiente' || item.estado === 'en_curso') {
        waiting += 1;
      } else if (item.estado === 'completada') {
        completed += 1;
      }
    }

    return {
      all: appointments.length,
      confirmed,
      waiting,
      completed,
    };
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return appointments.filter((item) => {
      if (filter === 'confirmed' && item.estado !== 'confirmada') {
        return false;
      }
      if (
        filter === 'waiting' &&
        item.estado !== 'pendiente' &&
        item.estado !== 'en_curso'
      ) {
        return false;
      }
      if (filter === 'completed' && item.estado !== 'completada') {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      return (
        item.petName.toLowerCase().includes(normalizedQuery) ||
        item.petDetails.toLowerCase().includes(normalizedQuery) ||
        item.ownerName.toLowerCase().includes(normalizedQuery) ||
        item.reason.toLowerCase().includes(normalizedQuery) ||
        item.hora.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [appointments, filter, searchQuery]);

  const isLoading =
    activeRequestKey !== null && state.requestKey !== activeRequestKey;

  return {
    appointments,
    filteredAppointments,
    pets,
    counts,
    filter,
    searchQuery,
    isLoading,
    error: activeRequestKey === null ? null : state.error,
    setFilter,
    setSearchQuery,
    resetFilters,
    refetch,
    createAppointment,
    updateAppointmentStatus,
    getAvailableSlots,
  };
}
