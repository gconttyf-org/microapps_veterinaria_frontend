import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { dashboardService } from '@/features/dashboard/api/dashboardService';
import type { DashboardSummaryData } from '@/features/dashboard/types/dashboard.types';
import { extractVeterinariaIdFromJwt } from '@/lib/jwt';
import { getApiErrorMessage } from '@/shared/types/api.types';

export interface UseDashboardSummaryResult {
  data: DashboardSummaryData;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

const EMPTY_SUMMARY: DashboardSummaryData = {
  todayAppointmentsCount: 0,
  waitingAppointmentsCount: 0,
  activeCampaignsCount: 0,
  scheduledMessagesCount: 0,
  activeClientsCount: 0,
  registeredPetsCount: 0,
  upcomingAppointments: [],
};

interface FetchState {
  requestKey: string | null;
  data: DashboardSummaryData;
  error: string | null;
}

export function useDashboardSummary(): UseDashboardSummaryResult {
  const { token, user, session } = useAuth();
  const veterinariaId =
    session?.veterinariaId ??
    extractVeterinariaIdFromJwt(token) ??
    user?.veterinariaId;
  const [reloadTick, setReloadTick] = useState(0);

  const activeRequestKey =
    veterinariaId !== undefined ? `${veterinariaId}:${reloadTick}` : null;

  const [state, setState] = useState<FetchState>({
    requestKey: null,
    data: EMPTY_SUMMARY,
    error: null,
  });

  useEffect(() => {
    if (veterinariaId === undefined || activeRequestKey === null) {
      return;
    }

    let cancelled = false;

    dashboardService
      .getSummary(veterinariaId)
      .then((summary) => {
        if (cancelled) {
          return;
        }
        setState({
          requestKey: activeRequestKey,
          data: summary,
          error: null,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) {
          return;
        }
        setState((prev) => ({
          requestKey: activeRequestKey,
          data: prev.data,
          error: getApiErrorMessage(
            err,
            'No se pudo cargar el resumen operativo de la clínica.'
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

  const isLoading =
    activeRequestKey !== null && state.requestKey !== activeRequestKey;

  return {
    data: activeRequestKey === null ? EMPTY_SUMMARY : state.data,
    isLoading,
    error: activeRequestKey === null ? null : state.error,
    refetch,
  };
}
