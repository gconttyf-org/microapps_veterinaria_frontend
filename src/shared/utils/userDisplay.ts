import type { AuthUser } from '@/features/auth/types/auth.types';

const ROLE_LABELS: Record<string, string> = {
  admin: 'Administrador clínico',
  veterinario: 'Veterinaria titular',
  recepcion: 'Recepción clínica',
};

function formatNameFromEmail(email: string): string {
  const localPart = email.split('@')[0] ?? '';
  const cleaned = localPart
    .replace(/[._-]+/g, ' ')
    .trim();

  if (!cleaned) {
    return email;
  }

  return cleaned
    .split(/\s+/)
    .map((segment) => {
      if (segment.toLowerCase() === 'dra' || segment.toLowerCase() === 'dr') {
        return `${segment.charAt(0).toUpperCase()}${segment.slice(1).toLowerCase()}.`;
      }
      return segment.charAt(0).toUpperCase() + segment.slice(1).toLowerCase();
    })
    .join(' ');
}

export function getUserDisplayName(user: AuthUser | null): string {
  if (!user) {
    return 'Personal clínico';
  }
  if (user.nombre && user.nombre.trim().length > 0) {
    return user.nombre.trim();
  }
  return formatNameFromEmail(user.correo);
}

export function getUserGreetingName(user: AuthUser | null): string {
  const fullName = getUserDisplayName(user);
  const parts = fullName.split(/\s+/);
  if (parts.length >= 2 && /^(dr\.?|dra\.?)$/i.test(parts[0] ?? '')) {
    return `${parts[0]} ${parts[1]}`;
  }
  return parts[0] || fullName;
}

export function getUserRoleLabel(user: AuthUser | null): string {
  if (!user?.rol) {
    return 'Personal clínico';
  }
  const normalized = user.rol.trim().toLowerCase();
  return ROLE_LABELS[normalized] ?? user.rol;
}

export function getUserInitials(user: AuthUser | null): string {
  const displayName = getUserDisplayName(user);
  const words = displayName
    .split(/\s+/)
    .filter((word) => word.length > 0 && !/^(dr\.?|dra\.?)$/i.test(word));

  if (words.length === 0) {
    return displayName.slice(0, 2).toUpperCase() || 'HC';
  }
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}
