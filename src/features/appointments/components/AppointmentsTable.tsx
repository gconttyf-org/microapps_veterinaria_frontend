import type { AppointmentItem } from '@/features/appointments/types/appointment.types';
import { Badge } from '@/shared/components/Badge';
import { Button } from '@/shared/components/Button';
import { getLocalIsoDate } from '@/shared/utils/dateFormat';

export interface AppointmentsTableProps {
  appointments: readonly AppointmentItem[];
  totalCount: number;
  isLoading: boolean;
  hasActiveFilters: boolean;
  onSelectAppointment: (appointment: AppointmentItem) => void;
  onResetFilters: () => void;
  onOpenNewAppointment: () => void;
}

const SKELETON_ROWS = [0, 1, 2, 3, 4] as const;

export function AppointmentsTable({
  appointments,
  totalCount,
  isLoading,
  hasActiveFilters,
  onSelectAppointment,
  onResetFilters,
  onOpenNewAppointment,
}: AppointmentsTableProps) {
  const todayIso = getLocalIsoDate();

  return (
    <section
      aria-label="Listado de citas reservadas"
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
                Hora
              </th>
              <th
                scope="col"
                className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant"
              >
                Mascota
              </th>
              <th
                scope="col"
                className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant"
              >
                Propietario
              </th>
              <th
                scope="col"
                className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant"
              >
                Motivo de consulta
              </th>
              <th
                scope="col"
                className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant"
              >
                Estado
              </th>
              <th
                scope="col"
                className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant text-right"
              >
                Acción
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-light-outline-variant/40">
            {isLoading ? (
              SKELETON_ROWS.map((row) => (
                <tr key={row}>
                  <td className="px-gutter-lg py-gutter-md">
                    <div className="h-5 w-12 rounded-sm bg-light-surface-container animate-pulse" />
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <div className="flex flex-col gap-1.5">
                      <div className="h-4 w-24 rounded-sm bg-light-surface-container animate-pulse" />
                      <div className="h-3.5 w-36 rounded-sm bg-light-surface-container-low animate-pulse" />
                    </div>
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <div className="h-4 w-28 rounded-sm bg-light-surface-container animate-pulse" />
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <div className="h-4 w-40 rounded-sm bg-light-surface-container animate-pulse" />
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <div className="h-6 w-24 rounded-full bg-light-surface-container animate-pulse" />
                  </td>
                  <td className="px-gutter-lg py-gutter-md text-right">
                    <div className="ml-auto h-4 w-16 rounded-sm bg-light-surface-container animate-pulse" />
                  </td>
                </tr>
              ))
            ) : appointments.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-gutter-lg py-section text-center">
                  <div className="mx-auto flex max-w-md flex-col items-center gap-gutter-sm">
                    <div className="w-12 h-12 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
                      <span
                        className="material-symbols-outlined text-[24px]"
                        aria-hidden="true"
                      >
                        {totalCount === 0 ? 'event_available' : 'search_off'}
                      </span>
                    </div>

                    <h2 className="font-headline text-title-lg text-light-on-surface">
                      {totalCount === 0
                        ? 'Aún no hay citas reservadas'
                        : 'No se encontraron citas'}
                    </h2>

                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {totalCount === 0
                        ? 'Programa la primera consulta veterinaria para empezar a gestionar la agenda clínica.'
                        : 'Prueba ajustando el filtro de estado o buscando por otro nombre de mascota o propietario.'}
                    </p>

                    <div className="pt-gutter-xs">
                      {hasActiveFilters && totalCount > 0 ? (
                        <Button variant="secondary" onClick={onResetFilters}>
                          Limpiar filtros
                        </Button>
                      ) : (
                        <Button variant="primary" onClick={onOpenNewAppointment}>
                          <span
                            className="material-symbols-outlined text-[20px]"
                            aria-hidden="true"
                          >
                            add
                          </span>
                          <span>Nueva cita</span>
                        </Button>
                      )}
                    </div>
                  </div>
                </td>
              </tr>
            ) : (
              appointments.map((appointment) => {
                const actionLabel =
                  appointment.estado === 'pendiente' ? 'Atender' : 'Ver ficha';
                const showDate =
                  appointment.fecha.length > 0 && appointment.fecha !== todayIso;

                return (
                  <tr
                    key={appointment.id}
                    className="hover:bg-light-surface-container-low/60 transition-colors duration-state-change"
                  >
                    <td className="px-gutter-lg py-gutter-md whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                          {appointment.hora}
                        </span>
                        {showDate ? (
                          <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                            {appointment.fecha}
                          </span>
                        ) : null}
                      </div>
                    </td>

                    <td className="px-gutter-lg py-gutter-md">
                      <div className="flex flex-col">
                        <span className="text-title-md text-light-on-surface">
                          {appointment.petName}
                        </span>
                        <span className="text-body-sm text-light-on-surface-variant">
                          {appointment.petDetails}
                        </span>
                      </div>
                    </td>

                    <td className="px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface">
                      {appointment.ownerName}
                    </td>

                    <td className="px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface-variant">
                      {appointment.reason}
                    </td>

                    <td className="px-gutter-lg py-gutter-md">
                      <Badge
                        variant={appointment.badgeVariant}
                        className="whitespace-nowrap"
                      >
                        {appointment.badgeLabel}
                      </Badge>
                    </td>

                    <td className="px-gutter-lg py-gutter-md text-right">
                      <button
                        type="button"
                        onClick={() => onSelectAppointment(appointment)}
                        className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded-sm"
                      >
                        {actionLabel}
                      </button>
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
