export interface NavItem {
  id: string;
  label: string;
  to: string;
  icon: string;
  end?: boolean;
}

export const APP_NAV_ITEMS: readonly NavItem[] = [
  {
    id: 'inicio',
    label: 'Inicio',
    to: '/',
    icon: 'dashboard',
    end: true,
  },
  {
    id: 'clientes',
    label: 'Clientes',
    to: '/clientes',
    icon: 'group_add',
  },
  {
    id: 'mascotas',
    label: 'Mascotas',
    to: '/mascotas',
    icon: 'pets',
  },
  {
    id: 'horario',
    label: 'Horario',
    to: '/horario',
    icon: 'schedule',
  },
  {
    id: 'citas',
    label: 'Citas',
    to: '/citas',
    icon: 'calendar_month',
  },
  {
    id: 'campanas',
    label: 'Campañas',
    to: '/campanas',
    icon: 'campaign',
  },
  {
    id: 'mensajes',
    label: 'Mensajes',
    to: '/mensajes',
    icon: 'chat',
  },
  {
    id: 'usuarios',
    label: 'Usuarios',
    to: '/usuarios',
    icon: 'manage_accounts',
  },
];
