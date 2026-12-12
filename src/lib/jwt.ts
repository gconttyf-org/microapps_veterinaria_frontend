export interface DecodedJwtUserClaims {
  id?: string | number;
  nombre?: string;
  correo?: string;
  rol?: string;
  veterinariaId?: number;
  veterinariaNombre?: string;
}

const GENERIC_AUTH_ROLES = new Set(['authenticated', 'anon', 'service_role']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function decodeBase64Url(segment: string): string | null {
  try {
    const base64 = segment.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      '='
    );
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index);
    }
    return new TextDecoder('utf-8').decode(bytes);
  } catch {
    return null;
  }
}

export function decodeJwtPayload(
  token: string | null | undefined
): Record<string, unknown> | null {
  if (!token) {
    return null;
  }

  const parts = token.split('.');
  if (parts.length < 2 || !parts[1]) {
    return null;
  }

  const decoded = decodeBase64Url(parts[1]);
  if (!decoded) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(decoded);
    return isRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function readPositiveInteger(
  record: Record<string, unknown>,
  keys: readonly string[]
): number | undefined {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'number' && Number.isInteger(value) && value > 0) {
      return value;
    }
    if (typeof value === 'string' && value.trim().length > 0) {
      const parsed = Number(value.trim());
      if (Number.isInteger(parsed) && parsed > 0) {
        return parsed;
      }
    }
  }
  return undefined;
}

function readNonEmptyString(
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

function collectCandidateRecords(
  root: Record<string, unknown>,
  depth = 0,
  visited = new Set<Record<string, unknown>>()
): Record<string, unknown>[] {
  if (depth > 3 || visited.has(root)) {
    return [];
  }
  visited.add(root);

  const candidates: Record<string, unknown>[] = [];
  const nestedPriorityKeys = [
    'app_metadata',
    'user_metadata',
    'usuario',
    'user',
    'veterinaria',
    'clinica',
    'session',
    'claims',
    'data',
  ] as const;

  for (const key of nestedPriorityKeys) {
    const nested = root[key];
    if (isRecord(nested) && !visited.has(nested)) {
      candidates.push(...collectCandidateRecords(nested, depth + 1, visited));
    }
  }

  for (const value of Object.values(root)) {
    if (isRecord(value) && !visited.has(value)) {
      candidates.push(...collectCandidateRecords(value, depth + 1, visited));
    }
  }

  candidates.push(root);
  return candidates;
}

export function extractClaimsFromJwt(
  token: string | null | undefined
): DecodedJwtUserClaims {
  const payload = decodeJwtPayload(token);
  if (!payload) {
    return {};
  }

  const candidates = collectCandidateRecords(payload);

  let id: string | number | undefined;
  let nombre: string | undefined;
  let correo: string | undefined;
  let rol: string | undefined;
  let veterinariaId: number | undefined;
  let veterinariaNombre: string | undefined;

  for (const candidate of candidates) {
    if (veterinariaId === undefined) {
      veterinariaId = readPositiveInteger(candidate, [
        'veterinariaId',
        'veterinaria_id',
        'clinicaId',
        'clinica_id',
        'tenantId',
        'tenant_id',
      ]);

      if (veterinariaId === undefined && isRecord(candidate.veterinaria)) {
        veterinariaId = readPositiveInteger(candidate.veterinaria, [
          'id',
          'veterinariaId',
          'veterinaria_id',
        ]);
      }
    }

    if (veterinariaNombre === undefined) {
      veterinariaNombre = readNonEmptyString(candidate, [
        'veterinariaNombre',
        'veterinaria_nombre',
        'clinicaNombre',
        'clinica_nombre',
      ]);

      if (veterinariaNombre === undefined && isRecord(candidate.veterinaria)) {
        veterinariaNombre = readNonEmptyString(candidate.veterinaria, [
          'nombre',
          'name',
          'veterinariaNombre',
        ]);
      }
    }

    if (id === undefined) {
      const rawId =
        candidate.usuarioId ??
        candidate.usuario_id ??
        candidate.id ??
        candidate.sub;
      if (typeof rawId === 'string' || typeof rawId === 'number') {
        id = rawId;
      }
    }

    if (nombre === undefined) {
      nombre = readNonEmptyString(candidate, [
        'nombreCompleto',
        'nombre_completo',
        'full_name',
        'fullName',
        'nombre',
        'name',
      ]);
    }

    if (correo === undefined) {
      correo = readNonEmptyString(candidate, [
        'correo',
        'email',
        'correoElectronico',
        'correo_electronico',
      ]);
    }

    if (rol === undefined) {
      const candidateRole = readNonEmptyString(candidate, ['rol', 'role']);
      if (
        candidateRole &&
        !GENERIC_AUTH_ROLES.has(candidateRole.toLowerCase())
      ) {
        rol = candidateRole;
      }
    }
  }

  return {
    id,
    nombre,
    correo,
    rol,
    veterinariaId,
    veterinariaNombre,
  };
}

export function extractVeterinariaIdFromJwt(
  token: string | null | undefined
): number | undefined {
  return extractClaimsFromJwt(token).veterinariaId;
}
