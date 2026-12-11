import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { APP_NAV_ITEMS, type NavItem } from '@/shared/config/navigation';

export interface SidebarNavProps {
  items?: readonly NavItem[];
  onNavigate?: () => void;
}

export function SidebarNav({
  items = APP_NAV_ITEMS,
  onNavigate,
}: SidebarNavProps) {
  return (
    <nav aria-label="Navegación principal" className="flex flex-col gap-gutter-xs">
      {items.map((item) => (
        <NavLink
          key={item.id}
          to={item.to}
          end={item.end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-md font-label text-label-lg',
              'transition-colors duration-state-change ease-state-change',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary',
              isActive
                ? 'bg-light-secondary-container text-light-on-secondary-container'
                : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
            )
          }
        >
          <span
            className="material-symbols-outlined text-[20px]"
            aria-hidden="true"
          >
            {item.icon}
          </span>
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
