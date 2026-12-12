import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AppointmentDetailModal } from '@/features/appointments/components/AppointmentDetailModal';
import { AppointmentFiltersBar } from '@/features/appointments/components/AppointmentFiltersBar';
import { AppointmentsTable } from '@/features/appointments/components/AppointmentsTable';
import { NewAppointmentModal } from '@/features/appointments/components/NewAppointmentModal';
import { useAppointments } from '@/features/appointments/hooks/useAppointments';
import type { AppointmentItem } from '@/features/appointments/types/appointment.types';
import { Alert } from '@/shared/components/Alert';
import { Button } from '@/shared/components/Button';
import { PageHeader } from '@/shared/components/layout/PageHeader';
import { formatCurrentSpanishDate } from '@/shared/utils/dateFormat';

export function AppointmentsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    appointments,
    filteredAppointments,
    pets,
    counts,
    filter,
    searchQuery,
    isLoading,
    error,
    setFilter,
    setSearchQuery,
    resetFilters,
    refetch,
    createAppointment,
    updateAppointmentStatus,
    getAvailableSlots,
  } = useAppointments();

  const [isNewModalOpen, setIsNewModalOpen] = useState(
    () => searchParams.get('nueva') === '1'
  );
  const [selectedAppointment, setSelectedAppointment] =
    useState<AppointmentItem | null>(null);

  useEffect(() => {
    document.title = 'Citas Reservadas — Huella Clínica Veterinaria';
  }, []);

  const handleCloseNewModal = () => {
    setIsNewModalOpen(false);
    if (searchParams.has('nueva')) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('nueva');
      setSearchParams(nextParams, { replace: true });
    }
  };

  const todayLabel = formatCurrentSpanishDate();
  const totalLabel = `${counts.all} ${counts.all === 1 ? 'consulta programada' : 'consultas programadas'}`;
  const hasActiveFilters = filter !== 'all' || searchQuery.trim().length > 0;

  return (
    <div
      aria-labelledby="appointments-heading"
      className="flex flex-col gap-gutter-lg"
    >
      <PageHeader
        headingId="appointments-heading"
        title="Visualizar citas reservadas"
        subtitle={`${todayLabel} · ${totalLabel}`}
        pendingNotificationsCount={counts.waiting}
        action={
          <Button
            variant="primary"
            onClick={() => setIsNewModalOpen(true)}
            className="shrink-0"
          >
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              add
            </span>
            <span>Nueva cita</span>
          </Button>
        }
      />

      {error ? (
        <Alert variant="error" title="No se pudieron cargar las citas">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span>{error}</span>
            <button
              type="button"
              onClick={refetch}
              className="font-label text-label-md underline cursor-pointer"
            >
              Reintentar
            </button>
          </div>
        </Alert>
      ) : null}

      <AppointmentFiltersBar
        activeFilter={filter}
        counts={counts}
        searchQuery={searchQuery}
        onFilterChange={setFilter}
        onSearchChange={setSearchQuery}
      />

      <AppointmentsTable
        appointments={filteredAppointments}
        totalCount={appointments.length}
        isLoading={isLoading}
        hasActiveFilters={hasActiveFilters}
        onSelectAppointment={setSelectedAppointment}
        onResetFilters={resetFilters}
        onOpenNewAppointment={() => setIsNewModalOpen(true)}
      />

      <NewAppointmentModal
        isOpen={isNewModalOpen}
        pets={pets}
        onClose={handleCloseNewModal}
        onCreate={createAppointment}
        onLoadAvailability={getAvailableSlots}
      />

      <AppointmentDetailModal
        appointment={selectedAppointment}
        onClose={() => setSelectedAppointment(null)}
        onUpdateStatus={updateAppointmentStatus}
      />
    </div>
  );
}
