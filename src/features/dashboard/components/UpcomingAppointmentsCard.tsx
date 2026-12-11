import { Link } from 'react-router-dom';
import type { DashboardAppointment } from '@/features/dashboard/types/dashboard.types';
import { Badge } from '@/shared/components/Badge';

export interface UpcomingAppointmentsCardProps {
  appointments: readonly DashboardAppointment[];
  isLoading: boolean;
}

export function UpcomingAppointmentsCard({
  appointments,
  isLoading,
}: UpcomingAppointmentsCardProps) {
  return (
    <article className="md:col-span-6 h-full bg-light-surface-container-lowest rounded-xl border border-light-outline-variant/60 p-gutter-lg shadow-[0_8px_24px_-4px_rgba(0,33,18,0.06)] flex flex-col justify-between gap-gutter-md">
      <header className="flex items-start justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <div className="w-11 h-11 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
            <span
              className="material-symbols-outlined text-[22px]"
              aria-hidden="true"
            >
              calendar_month
            </span>
          </div>
          <div>
            <h3 className="font-headline text-title-lg text-light-on-surface">
              Visualizar citas reservadas
            </h3>
            <p className="text-body-sm text-light-on-surface-variant">
              Próximas consultas del día
            </p>
          </div>
        </div>

        <Link
          to="/citas"
          className="font-label text-label-md text-light-primary hover:underline shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded-sm"
        >
          Ver todas
        </Link>
      </header>

      <div className="flex flex-col gap-gutter-sm">
        {isLoading ? (
          <>
            <div className="h-[60px] rounded-md bg-light-surface-container-low animate-pulse" />
            <div className="h-[60px] rounded-md bg-light-surface-container-low animate-pulse" />
          </>
        ) : appointments.length === 0 ? (
          <div className="flex flex-col items-start gap-gutter-xs p-gutter-md rounded-md bg-light-surface-container-low">
            <span className="text-title-md text-light-on-surface">
              No hay citas reservadas registradas
            </span>
            <p className="text-body-sm text-light-on-surface-variant">
              Cuando se agenden nuevas consultas para la clínica aparecerán aquí
              con su estado actualizado.
            </p>
          </div>
        ) : (
          appointments.map((appointment) => (
            <div
              key={appointment.id}
              className="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container-low"
            >
              <div className="flex items-center gap-gutter-sm min-w-0">
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums shrink-0">
                  {appointment.hora}
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="text-title-md text-light-on-surface truncate">
                    {appointment.petTitle}
                  </span>
                  <span className="text-body-sm text-light-on-surface-variant truncate">
                    {appointment.subtitle}
                  </span>
                </div>
              </div>
              <Badge variant={appointment.statusVariant}>
                {appointment.statusLabel}
              </Badge>
            </div>
          ))
        )}
      </div>
    </article>
  );
}
