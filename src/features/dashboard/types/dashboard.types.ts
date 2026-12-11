import type { BadgeVariant } from '@/shared/components/Badge';

export type AppointmentStatus =
  | 'pendiente'
  | 'confirmada'
  | 'en_curso'
  | 'completada'
  | 'cancelada'
  | 'no_asistio';

export interface DashboardAppointment {
  id: string;
  fecha: string;
  hora: string;
  petTitle: string;
  subtitle: string;
  estado: AppointmentStatus;
  statusLabel: string;
  statusVariant: BadgeVariant;
}

export interface DashboardSummaryData {
  todayAppointmentsCount: number;
  waitingAppointmentsCount: number;
  activeCampaignsCount: number;
  scheduledMessagesCount: number;
  activeClientsCount: number;
  registeredPetsCount: number;
  upcomingAppointments: readonly DashboardAppointment[];
}
