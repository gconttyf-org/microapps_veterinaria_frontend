import { Link } from 'react-router-dom';
import { BrandLogo } from '@/shared/components/BrandLogo';

export interface MobileTopBarProps {
  clinicName?: string;
  onOpenMenu: () => void;
  onLogout: () => void;
}

export function MobileTopBar({
  clinicName,
  onOpenMenu,
  onLogout,
}: MobileTopBarProps) {
  return (
    <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between gap-gutter-md bg-light-surface-container-lowest border-b border-light-outline-variant/60 px-page-margin-mobile py-3">
      <div className="flex items-center gap-gutter-sm min-w-0">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Abrir menú de navegación"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low cursor-pointer transition-colors duration-state-change shrink-0"
        >
          <span
            className="material-symbols-outlined text-[22px]"
            aria-hidden="true"
          >
            menu
          </span>
        </button>
        <Link to="/" className="rounded-md min-w-0">
          <BrandLogo subtitle={clinicName} />
        </Link>
      </div>

      <button
        type="button"
        onClick={onLogout}
        aria-label="Cerrar sesión"
        className="inline-flex h-10 w-10 items-center justify-center rounded-md text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface cursor-pointer transition-colors duration-state-change"
      >
        <span
          className="material-symbols-outlined text-[20px]"
          aria-hidden="true"
        >
          logout
        </span>
      </button>
    </header>
  );
}
