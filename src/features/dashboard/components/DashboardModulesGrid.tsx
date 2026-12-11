import type { DashboardSummaryData } from '@/features/dashboard/types/dashboard.types';
import { DashboardModuleCard } from '@/features/dashboard/components/DashboardModuleCard';
import { UpcomingAppointmentsCard } from '@/features/dashboard/components/UpcomingAppointmentsCard';

export interface DashboardModulesGridProps {
  data: DashboardSummaryData;
  isLoading: boolean;
}

export function DashboardModulesGrid({
  data,
  isLoading,
}: DashboardModulesGridProps) {
  return (
    <section
      aria-labelledby="dashboard-options-heading"
      className="flex flex-col gap-gutter-md"
    >
      <h2
        id="dashboard-options-heading"
        className="font-headline text-headline-md text-light-on-surface"
      >
        Opciones disponibles
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-stretch">
        <UpcomingAppointmentsCard
          appointments={data.upcomingAppointments}
          isLoading={isLoading}
        />

        <DashboardModuleCard
          to="/clientes"
          icon="group_add"
          title="Registro de clientes"
          description="Alta de propietarios, teléfonos de contacto e historial."
          footerText={`${data.activeClientsCount} clientes activos`}
          colSpanClassName="md:col-span-3"
          isLoading={isLoading}
        />

        <DashboardModuleCard
          to="/mascotas"
          icon="pets"
          title="Registro de mascotas"
          description="Fichas clínicas, especie, raza, peso y vacunas."
          footerText={`${data.registeredPetsCount} mascotas registradas`}
          colSpanClassName="md:col-span-3"
          isLoading={isLoading}
        />

        <DashboardModuleCard
          to="/horario"
          icon="schedule"
          title="Horario de atención"
          description="Configura turnos médicos, días festivos y disponibilidad por consultorio."
          footerText="Hoy: 08:30 — 19:00"
          colSpanClassName="md:col-span-4"
          footerMono
        />

        <DashboardModuleCard
          to="/campanas"
          icon="campaign"
          title="Creación de campañas"
          description="Lanza jornadas de vacunación, desparasitación y chequeos preventivos."
          footerText="Campaña antirrábica en curso"
          colSpanClassName="md:col-span-4"
          iconTone="accent"
          footerTone="tertiary"
        />

        <DashboardModuleCard
          to="/mensajes"
          icon="chat"
          title="Programación de mensajes"
          description="Programa recordatorios de citas y vacunas para clientes con mascotas."
          footerText={`${data.scheduledMessagesCount} envíos programados`}
          colSpanClassName="md:col-span-4"
          isLoading={isLoading}
        />
      </div>
    </section>
  );
}
