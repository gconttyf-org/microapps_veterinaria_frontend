import { api } from '@/lib/axios';
import type {
  ClinicUser,
  CreateUserInput,
  UpdateUserInput,
  UserRole,
} from '@/features/users/types/user.types';
import {
  extractApiList,
  extractApiRecord,
  isPlainRecord,
} from '@/shared/utils/apiPayload';

const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrador',
  veterinario: 'Veterinario',
  recepcion: 'Recepción',
};

function readString(
  records: readonly Record<string, unknown>[],
  keys: readonly string[]
): string | undefined {
  for (const record of records) {
    for (const key of keys) {
      const value = record[key];
      if (typeof value === 'string' && value.trim().length > 0) {
        return value.trim();
      }
    }
  }
  return undefined;
}

function readNumber(
  records: readonly Record<string, unknown>[],
  keys: readonly string[]
): number | undefined {
  for (const record of records) {
    for (const key of keys) {
      const value = record[key];
      if (typeof value === 'number' && Number.isFinite(value)) {
        return value;
      }
      if (typeof value === 'string' && value.trim().length > 0) {
        const parsed = Number(value.trim());
        if (Number.isFinite(parsed)) {
          return parsed;
        }
      }
    }
  }
  return undefined;
}

function readBoolean(
  records: readonly Record<string, unknown>[],
  keys: readonly string[]
): boolean | undefined {
  for (const record of records) {
    for (const key of keys) {
      const value = record[key];
      if (typeof value === 'boolean') {
        return value;
      }
      if (typeof value === 'number') {
        if (value === 1) {
          return true;
        }
        if (value === 0) {
          return false;
        }
      }
    }
  }
  return undefined;
}

function collectUserRecords(
  root: Record<string, unknown>
): Record<string, unknown>[] {
  const records: Record<string, unknown>[] = [root];
  const nestedKeys = [
    'usuario',
    'user',
    'authUser',
    'auth_user',
    'perfil',
    'profile',
    'user_metadata',
  ] as const;

  for (const key of nestedKeys) {
    const nested = root[key];
    if (isPlainRecord(nested)) {
      records.push(nested);
    }
  }

  return records;
}

function normalizeRole(raw: string | undefined): UserRole {
  const normalized = (raw ?? 'recepcion').toLowerCase().trim();
  if (
    normalized === 'admin' ||
    normalized === 'administrador' ||
    normalized === 'administrator'
  ) {
    return 'admin';
  }
  if (
    normalized === 'veterinario' ||
    normalized === 'veterinaria' ||
    normalized === 'vet'
  ) {
    return 'veterinario';
  }
  return 'recepcion';
}

function resolveActiveStatus(records: readonly Record<string, unknown>[]): boolean {
  const explicitActive = readBoolean(records, [
    'activo',
    'isActive',
    'is_active',
    'active',
    'habilitado',
  ]);
  if (explicitActive !== undefined) {
    return explicitActive;
  }

  const explicitBlocked = readBoolean(records, [
    'bloqueado',
    'isBlocked',
    'is_blocked',
    'blocked',
  ]);
  if (explicitBlocked !== undefined) {
    return !explicitBlocked;
  }

  const estado = readString(records, ['estado', 'status'])?.toLowerCase();
  if (
    estado === 'bloqueado' ||
    estado === 'inactivo' ||
    estado === 'blocked' ||
    estado === 'inactive' ||
    estado === 'disabled'
  ) {
    return false;
  }

  return true;
}

function formatCreatedAt(raw: string | undefined): string | undefined {
  if (!raw) {
    return undefined;
  }
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) {
    return raw.slice(0, 10);
  }
  return new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function parseClinicUser(item: unknown, index: number): ClinicUser | null {
  if (!isPlainRecord(item) || Object.keys(item).length === 0) {
    return null;
  }

  const records = collectUserRecords(item);

  const rawId =
    item.id ??
    item.usuarioId ??
    item.usuario_id ??
    item.userId ??
    item.user_id ??
    item.authUserId ??
    item.auth_user_id;
  const id =
    typeof rawId === 'number' ||
    (typeof rawId === 'string' && rawId.trim().length > 0)
      ? rawId
      : `usr-${index + 1}`;

  const nombre = readString(records, [
    'nombreCompleto',
    'nombre_completo',
    'fullName',
    'full_name',
    'nombre',
    'name',
  ]);

  const correo =
    readString(records, [
      'correo',
      'email',
      'correoElectronico',
      'correo_electronico',
      'userEmail',
      'user_email',
      'username',
    ]) ??
    nombre ??
    `Usuario #${id}`;

  const rol = normalizeRole(readString(records, ['rol', 'role', 'tipo']));
  const activo = resolveActiveStatus(records);
  const veterinariaId = readNumber(records, ['veterinariaId', 'veterinaria_id']);
  const createdAt = formatCreatedAt(
    readString(records, [
      'createdAt',
      'created_at',
      'creadoEn',
      'creado_en',
      'fechaRegistro',
      'fecha_registro',
    ])
  );

  return {
    id,
    nombre,
    correo,
    rol,
    rolLabel: ROLE_LABELS[rol],
    activo,
    veterinariaId,
    createdAt,
  };
}

export const usersService = {
  getAll: async (veterinariaId: number): Promise<ClinicUser[]> => {
    const response = await api.get<unknown>(
      `/api/veterinarias/${veterinariaId}/usuarios`
    );

    return extractApiList(response.data)
      .map((item, index) => parseClinicUser(item, index))
      .filter((item): item is ClinicUser => item !== null)
      .sort((a, b) => a.correo.localeCompare(b.correo));
  },

  getById: async (
    veterinariaId: number,
    userId: number | string
  ): Promise<ClinicUser | null> => {
    const response = await api.get<unknown>(
      `/api/veterinarias/${veterinariaId}/usuarios/${userId}`
    );

    const record = extractApiRecord(response.data, ['data', 'usuario', 'user']);
    return parseClinicUser(record, 0);
  },

  create: async (
    veterinariaId: number,
    input: CreateUserInput
  ): Promise<void> => {
    await api.post<unknown>('/api/auth/registro', {
      veterinariaId,
      correo: input.correo.trim(),
      clave: input.clave,
      rol: input.rol,
    });
  },

  update: async (
    veterinariaId: number,
    userId: number | string,
    input: UpdateUserInput
  ): Promise<void> => {
    const payload: UpdateUserInput = {
      ...(input.correo !== undefined ? { correo: input.correo.trim() } : {}),
      ...(input.clave !== undefined && input.clave.length > 0
        ? { clave: input.clave }
        : {}),
      ...(input.rol !== undefined ? { rol: input.rol } : {}),
      ...(input.activo !== undefined ? { activo: input.activo } : {}),
    };

    await api.patch<unknown>(
      `/api/veterinarias/${veterinariaId}/usuarios/${userId}`,
      payload
    );
  },

  block: async (
    veterinariaId: number,
    userId: number | string
  ): Promise<void> => {
    await api.patch<unknown>(
      `/api/veterinarias/${veterinariaId}/usuarios/${userId}/bloquear`
    );
  },

  unblock: async (
    veterinariaId: number,
    userId: number | string
  ): Promise<void> => {
    await api.patch<unknown>(
      `/api/veterinarias/${veterinariaId}/usuarios/${userId}/desbloquear`
    );
  },
};
