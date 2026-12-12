import type { BadgeVariant } from '@/shared/components/Badge';

export type AppointmentStatus =
  | 'pendiente'
  | 'confirmada'
  | 'en_curso'
  | 'completada'
  | 'cancelada'
  | 'no_asistio';

export type AppointmentFilterKey = 'all' | 'confirmed' | 'waiting' | 'completed';

export interface AppointmentItem {
  id: number | string;
  fecha: string;
  hora: string;
  mascotaId?: number;
  petName: string;
  petDetails: string;
  ownerName: string;
  reason: string;
  notes?: string;
  promocionId?: number;
  estado: AppointmentStatus;
  badgeLabel: string;
  badgeVariant: BadgeVariant;
}

export interface PetSelectOption {
  id: number;
  nombre: string;
  especie?: string;
  raza?: string;
  ownerName?: string;
}

export interface AppointmentsCollection {
  appointments: readonly AppointmentItem[];
  pets: readonly PetSelectOption[];
}

export interface AppointmentFilterCounts {
  all: number;
  confirmed: number;
  waiting: number;
  completed: number;
}

export interface CreateAppointmentPayload {
  mascotaId: number;
  fecha: string;
  hora: string;
  motivo?: string;
  notas?: string;
}
