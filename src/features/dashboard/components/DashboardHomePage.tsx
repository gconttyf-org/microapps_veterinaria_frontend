import { useEffect } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { DashboardHeader } from '@/features/dashboard/components/DashboardHeader';
import { DashboardMetricsStrip } from '@/features/dashboard/components/DashboardMetricsStrip';
import { DashboardModulesGrid } from '@/features/dashboard/components/DashboardModulesGrid';
import { useDashboardSummary } from '@/features/dashboard/hooks/useDashboardSummary';
import { Alert } from '@/shared/components/Alert';

export function DashboardHomePage() {
  const { user } = useAuth();
  const { data, isLoading, error, refetch } = useDashboardSummary();

  useEffect(() => {
    document.title = 'Panel Principal — Huella Clínica Veterinaria';
  }, []);

  return (
    <div
      aria-labelledby="dashboard-heading"
      className="flex flex-col gap-gutter-xl"
    >
      <DashboardHeader
        user={user}
        waitingAppointmentsCount={data.waitingAppointmentsCount}
      />

      {error ? (
        <Alert variant="error" title="No se pudieron actualizar los indicadores">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void refetch()}
              className="font-label text-label-md underline cursor-pointer"
            >
              Reintentar
            </button>
          </div>
        </Alert>
      ) : null}

      <DashboardMetricsStrip data={data} isLoading={isLoading} />

      <DashboardModulesGrid data={data} isLoading={isLoading} />
    </div>
  );
}
