import { api } from '@/lib/axios';
import type {
  AppointmentStatus,
  DashboardAppointment,
  DashboardSummaryData,
} from '@/features/dashboard/types/dashboard.types';
import type { BadgeVariant } from '@/shared/components/Badge';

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

function extractList(payload: unknown): unknown[] {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (!isRecord(payload)) {
    return [];
  }
  for (const key of ['data', 'items', 'results', 'rows'] as const) {
    const candidate = payload[key];
    if (Array.isArray(candidate)) {
      return candidate;
    }
  }
  return [];
}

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

function getStatusMeta(status: AppointmentStatus): {
  label: string;
  variant: BadgeVariant;
} {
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

function getLocalIsoDate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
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

function parseAppointment(
  item: unknown,
  index: number,
  petsById: Map<number, ParsedPet>,
  clientsById: Map<number, ParsedClient>
): DashboardAppointment | null {
  if (!isRecord(item)) {
    return null;
  }

  const rawId = item.id;
  const id =
    typeof rawId === 'string' || typeof rawId === 'number'
      ? String(rawId)
      : `cita-${index}`;

  const fecha = (readString(item, ['fecha', 'date']) ?? '').slice(0, 10);
  const hora = formatTime(readString(item, ['hora', 'horaInicio', 'time']));
  const estado = normalizeStatus(readString(item, ['estado', 'status']));
  const { label: statusLabel, variant: statusVariant } = getStatusMeta(estado);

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

  const petDetail =
    (nestedPet ? readString(nestedPet, ['raza', 'especie']) : undefined) ??
    linkedPet?.raza ??
    linkedPet?.especie;

  const petTitle = petDetail ? `${petName} · ${petDetail}` : petName;

  const clienteId =
    readNumber(item, ['clienteId', 'cliente_id']) ?? linkedPet?.clienteId;
  const ownerName =
    (nestedClient ? readString(nestedClient, ['nombre', 'name']) : undefined) ??
    (clienteId !== undefined ? clientsById.get(clienteId)?.nombre : undefined);

  const reason =
    readString(item, ['motivo', 'notas']) ?? 'Consulta veterinaria';

  const subtitle = ownerName ? `${reason} · ${ownerName}` : reason;

  return {
    id,
    fecha,
    hora,
    petTitle,
    subtitle,
    estado,
    statusLabel,
    statusVariant,
  };
}

export const dashboardService = {
  getSummary: async (veterinariaId: number): Promise<DashboardSummaryData> => {
    const [clientsRes, petsRes, appointmentsRes] = await Promise.all([
      api.get<unknown>(`/api/veterinarias/${veterinariaId}/clientes`),
      api.get<unknown>(`/api/veterinarias/${veterinariaId}/mascotas`),
      api.get<unknown>(`/api/veterinarias/${veterinariaId}/citas`),
    ]);

    const rawClients = extractList(clientsRes.data);
    const rawPets = extractList(petsRes.data);
    const rawAppointments = extractList(appointmentsRes.data);

    const clientsById = parseClients(rawClients);
    const petsById = parsePets(rawPets);

    const parsedAppointments = rawAppointments
      .map((item, index) => parseAppointment(item, index, petsById, clientsById))
      .filter((item): item is DashboardAppointment => item !== null);

    const todayIso = getLocalIsoDate();
    const activeAppointments = parsedAppointments.filter(
      (item) => item.estado !== 'cancelada' && item.estado !== 'no_asistio'
    );

    const todayAppointments = activeAppointments.filter(
      (item) => item.fecha === todayIso
    );

    const waitingAppointments = (
      todayAppointments.length > 0 ? todayAppointments : activeAppointments
    ).filter((item) => item.estado === 'pendiente');

    const sortedCandidates = [...(todayAppointments.length > 0 ? todayAppointments : activeAppointments)].sort(
      (a, b) => `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`)
    );

    return {
      todayAppointmentsCount: todayAppointments.length,
      waitingAppointmentsCount: waitingAppointments.length,
      activeCampaignsCount: 0,
      scheduledMessagesCount: 0,
      activeClientsCount: rawClients.length,
      registeredPetsCount: rawPets.length,
      upcomingAppointments: sortedCandidates.slice(0, 3),
    };
  },
};
