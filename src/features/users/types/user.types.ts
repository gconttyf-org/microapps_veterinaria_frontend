export type UserRole = 'admin' | 'veterinario' | 'recepcion';

export type UserFilterKey = 'all' | 'active' | 'blocked';

export interface ClinicUser {
  id: number | string;
  nombre?: string;
  correo: string;
  rol: UserRole;
  rolLabel: string;
  activo: boolean;
  veterinariaId?: number;
  createdAt?: string;
}

export interface UserFilterCounts {
  all: number;
  active: number;
  blocked: number;
}

export interface CreateUserInput {
  correo: string;
  clave: string;
  rol: UserRole;
}

export interface UpdateUserInput {
  correo?: string;
  clave?: string;
  rol?: UserRole;
  activo?: boolean;
}
