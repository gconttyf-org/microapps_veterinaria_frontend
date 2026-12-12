export function isPlainRecord(
  value: unknown
): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const KNOWN_LIST_KEYS = [
  'usuarios',
  'users',
  'citas',
  'mascotas',
  'clientes',
  'items',
  'results',
  'rows',
  'registros',
  'listado',
  'data',
] as const;

const KNOWN_WRAPPER_KEYS = ['data', 'result', 'payload', 'response'] as const;

export function extractApiList(payload: unknown, depth = 0): unknown[] {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (!isPlainRecord(payload) || depth > 3) {
    return [];
  }

  for (const key of KNOWN_LIST_KEYS) {
    const candidate = payload[key];
    if (Array.isArray(candidate)) {
      return candidate;
    }
  }

  for (const key of KNOWN_WRAPPER_KEYS) {
    const nested = payload[key];
    if (isPlainRecord(nested)) {
      const nestedList = extractApiList(nested, depth + 1);
      if (nestedList.length > 0) {
        return nestedList;
      }
    }
  }

  for (const value of Object.values(payload)) {
    if (Array.isArray(value)) {
      return value;
    }
  }

  for (const value of Object.values(payload)) {
    if (isPlainRecord(value)) {
      const nestedList = extractApiList(value, depth + 1);
      if (nestedList.length > 0) {
        return nestedList;
      }
    }
  }

  return [];
}

export function extractApiRecord(
  payload: unknown,
  preferredKeys: readonly string[] = ['data', 'usuario', 'user', 'item']
): Record<string, unknown> | null {
  if (!isPlainRecord(payload)) {
    return null;
  }

  for (const key of preferredKeys) {
    const candidate = payload[key];
    if (isPlainRecord(candidate)) {
      return candidate;
    }
  }

  return payload;
}
