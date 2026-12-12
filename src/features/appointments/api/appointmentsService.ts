import { api } from '@/lib/axios';
import type {
  AppointmentItem,
  AppointmentsCollection,
  AppointmentStatus,
  CreateAppointmentPayload,
  PetSelectOption,
} from '@/features/appointments/types/appointment.types';
import type { BadgeVariant } from '@/shared/components/Badge';
import { extractApiList } from '@/shared/utils/apiPayload';

interface ParsedClient {
  id: number;
  nombre: string;
}

interface ParsedPet {
  id: number;
  clienteId?: number;
  nombre: string;
  especie?: string;
  raza?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

const extractList = extractApiList;

function readString(
  record: Record<string, unknown>,
  keys: readonly string[]
): string | undefined {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return undefined;
}

function readNumber(
  record: Record<string, unknown>,
  keys: readonly string[]
): number | undefined {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }
    if (typeof value === 'string' && value.trim().length > 0) {
      const parsed = Number(value);
      if (Number.isFinite(parsed)) {
        return parsed;
      }
    }
  }
  return undefined;
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function formatTime(rawTime: string | undefined): string {
  if (!rawTime) {
    return '--:--';
  }
  const match = rawTime.match(/^(\d{2}:\d{2})/);
  return match ? match[1] : rawTime;
}

function normalizeStatus(raw: string | undefined): AppointmentStatus {
  const normalized = (raw ?? 'pendiente').toLowerCase().trim();
  switch (normalized) {
    case 'confirmada':
    case 'en_curso':
    case 'completada':
    case 'cancelada':
    case 'no_asistio':
    case 'pendiente':
      return normalized;
    default:
      return 'pendiente';
  }
}

function getBadgeMeta(
  status: AppointmentStatus,
  hasCampaign: boolean
): { label: string; variant: BadgeVariant } {
  if (hasCampaign && (status === 'confirmada' || status === 'pendiente')) {
    return { label: 'Campaña', variant: 'accent' };
  }

  switch (status) {
    case 'confirmada':
      return { label: 'Confirmada', variant: 'success' };
    case 'en_curso':
      return { label: 'En curso', variant: 'accent' };
    case 'completada':
      return { label: 'Completada', variant: 'success' };
    case 'cancelada':
      return { label: 'Cancelada', variant: 'error' };
    case 'no_asistio':
      return { label: 'No asistió', variant: 'neutral' };
    case 'pendiente':
    default:
      return { label: 'En espera', variant: 'warning' };
  }
}

function parseClients(rawItems: unknown[]): Map<number, ParsedClient> {
  const map = new Map<number, ParsedClient>();
  for (const item of rawItems) {
    if (!isRecord(item)) {
      continue;
    }
    const id = readNumber(item, ['id', 'clienteId', 'cliente_id']);
    const nombre = readString(item, ['nombre', 'nombreCompleto', 'name']);
    if (id !== undefined && nombre) {
      map.set(id, { id, nombre });
    }
  }
  return map;
}

function parsePets(rawItems: unknown[]): Map<number, ParsedPet> {
  const map = new Map<number, ParsedPet>();
  for (const item of rawItems) {
    if (!isRecord(item)) {
      continue;
    }
    const id = readNumber(item, ['id', 'mascotaId', 'mascota_id']);
    const nombre = readString(item, ['nombre', 'name']);
    if (id !== undefined && nombre) {
      map.set(id, {
        id,
        clienteId: readNumber(item, ['clienteId', 'cliente_id']),
        nombre,
        especie: readString(item, ['especie']),
        raza: readString(item, ['raza']),
      });
    }
  }
  return map;
}

function buildPetDetails(especie?: string, raza?: string): string {
  const parts: string[] = [];
  if (especie) {
    parts.push(capitalize(especie));
  }
  if (raza) {
    parts.push(raza);
  }
  return parts.length > 0 ? parts.join(' · ') : 'Mascota registrada';
}

function parseAppointment(
  item: unknown,
  index: number,
  petsById: Map<number, ParsedPet>,
  clientsById: Map<number, ParsedClient>
): AppointmentItem | null {
  if (!isRecord(item)) {
    return null;
  }

  const rawId = item.id;
  const id =
    typeof rawId === 'number' || typeof rawId === 'string'
      ? rawId
      : `cita-${index}`;

  const fecha = (readString(item, ['fecha', 'date']) ?? '').slice(0, 10);
  const hora = formatTime(readString(item, ['hora', 'horaInicio', 'time']));
  const estado = normalizeStatus(readString(item, ['estado', 'status']));
  const promocionId = readNumber(item, ['promocionId', 'promocion_id']);

  const nestedPet = isRecord(item.mascota) ? item.mascota : undefined;
  const nestedClient = isRecord(item.cliente)
    ? item.cliente
    : nestedPet && isRecord(nestedPet.cliente)
      ? nestedPet.cliente
      : undefined;

  const mascotaId = readNumber(item, ['mascotaId', 'mascota_id']);
  const linkedPet = mascotaId !== undefined ? petsById.get(mascotaId) : undefined;

  const petName =
    (nestedPet ? readString(nestedPet, ['nombre', 'name']) : undefined) ??
    linkedPet?.nombre ??
    (mascotaId !== undefined ? `Mascota #${mascotaId}` : 'Paciente');

  const especie =
    (nestedPet ? readString(nestedPet, ['especie']) : undefined) ??
    linkedPet?.especie;
  const raza =
    (nestedPet ? readString(nestedPet, ['raza']) : undefined) ??
    linkedPet?.raza;
  const petDetails = buildPetDetails(especie, raza);

  const clienteId =
    readNumber(item, ['clienteId', 'cliente_id']) ?? linkedPet?.clienteId;
  const ownerName =
    (nestedClient ? readString(nestedClient, ['nombre', 'name']) : undefined) ??
    (clienteId !== undefined ? clientsById.get(clienteId)?.nombre : undefined) ??
    'Propietario sin especificar';

  const reason =
    readString(item, ['motivo']) ??
    readString(item, ['notas']) ??
    'Consulta veterinaria';
  const notes = readString(item, ['notas']);

  const { label: badgeLabel, variant: badgeVariant } = getBadgeMeta(
    estado,
    promocionId !== undefined
  );

  return {
    id,
    fecha,
    hora,
    mascotaId,
    petName,
    petDetails,
    ownerName,
    reason,
    notes,
    promocionId,
    estado,
    badgeLabel,
    badgeVariant,
  };
}

function extractAvailableSlots(payload: unknown): string[] {
  const candidates: unknown[] = [];

  if (Array.isArray(payload)) {
    candidates.push(...payload);
  } else if (isRecord(payload)) {
    for (const key of [
      'horariosDisponibles',
      'horarios_disponibles',
      'horarios',
      'disponibles',
      'slots',
      'data',
    ] as const) {
      const value = payload[key];
      if (Array.isArray(value)) {
        candidates.push(...value);
        break;
      }
      if (isRecord(value)) {
        return extractAvailableSlots(value);
      }
    }
  }

  const slots: string[] = [];
  for (const item of candidates) {
    if (typeof item === 'string' && item.trim().length > 0) {
      slots.push(formatTime(item.trim()));
      continue;
    }
    if (isRecord(item)) {
      const disponible = item.disponible;
      if (disponible === false) {
        continue;
      }
      const time = readString(item, ['hora', 'horaInicio', 'slot', 'time']);
      if (time) {
        slots.push(formatTime(time));
      }
    }
  }

  return Array.from(new Set(slots)).sort((a, b) => a.localeCompare(b));
}

export const appointmentsService = {
  getAll: async (veterinariaId: number): Promise<AppointmentsCollection> => {
    const [appointmentsRes, petsRes, clientsRes] = await Promise.all([
      api.get<unknown>(`/api/veterinarias/${veterinariaId}/citas`),
      api.get<unknown>(`/api/veterinarias/${veterinariaId}/mascotas`),
      api.get<unknown>(`/api/veterinarias/${veterinariaId}/clientes`),
    ]);

    const clientsById = parseClients(extractList(clientsRes.data));
    const petsById = parsePets(extractList(petsRes.data));

    const appointments = extractList(appointmentsRes.data)
      .map((item, index) => parseAppointment(item, index, petsById, clientsById))
      .filter((item): item is AppointmentItem => item !== null)
      .sort((a, b) => `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`));

    const pets: PetSelectOption[] = Array.from(petsById.values())
      .map((pet) => ({
        id: pet.id,
        nombre: pet.nombre,
        especie: pet.especie,
        raza: pet.raza,
        ownerName:
          pet.clienteId !== undefined
            ? clientsById.get(pet.clienteId)?.nombre
            : undefined,
      }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre));

    return { appointments, pets };
  },

  getAvailability: async (
    veterinariaId: number,
    fecha: string
  ): Promise<string[]> => {
    const response = await api.get<unknown>(
      `/api/veterinarias/${veterinariaId}/citas/disponibilidad`,
      { params: { fecha } }
    );
    return extractAvailableSlots(response.data);
  },

  create: async (
    veterinariaId: number,
    payload: CreateAppointmentPayload
  ): Promise<void> => {
    await api.post<unknown>(`/api/veterinarias/${veterinariaId}/citas`, payload);
  },

  updateStatus: async (
    veterinariaId: number,
    appointmentId: number | string,
    estado: AppointmentStatus
  ): Promise<void> => {
    await api.patch<unknown>(
      `/api/veterinarias/${veterinariaId}/citas/${appointmentId}`,
      { estado }
    );
  },
};
