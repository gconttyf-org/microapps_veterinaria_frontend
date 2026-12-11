import type { AuthUser } from '@/features/auth/types/auth.types';
import {
  getUserDisplayName,
  getUserInitials,
  getUserRoleLabel,
} from '@/shared/utils/userDisplay';

export interface SidebarUserFooterProps {
  user: AuthUser | null;
  onLogout: () => void;
}

export function SidebarUserFooter({ user, onLogout }: SidebarUserFooterProps) {
  const displayName = getUserDisplayName(user);
  const roleLabel = getUserRoleLabel(user);
  const initials = getUserInitials(user);

  return (
    <div className="pt-gutter-md border-t border-light-outline-variant/60 flex items-center justify-between gap-gutter-sm">
      <div
        className="flex items-center gap-gutter-sm min-w-0"
        title={user?.correo ?? displayName}
      >
        <div
          aria-hidden="true"
          className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary font-headline text-label-lg flex items-center justify-center shrink-0 select-none"
        >
          {initials}
        </div>
        <div className="flex flex-col min-w-0">
          <span className="font-label text-label-md text-light-on-surface truncate">
            {displayName}
          </span>
          <span className="text-body-sm text-light-on-surface-variant truncate">
            {roleLabel}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onLogout}
        aria-label="Cerrar sesión"
        title="Cerrar sesión"
        className="p-gutter-xs rounded-md text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface cursor-pointer transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary shrink-0"
      >
        <span
          className="material-symbols-outlined text-[20px]"
          aria-hidden="true"
        >
          logout
        </span>
      </button>
    </div>
  );
}
