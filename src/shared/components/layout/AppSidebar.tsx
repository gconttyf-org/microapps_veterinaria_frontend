import { Link } from 'react-router-dom';
import type { AuthUser } from '@/features/auth/types/auth.types';
import { BrandLogo } from '@/shared/components/BrandLogo';
import { SidebarNav } from '@/shared/components/layout/SidebarNav';
import { SidebarUserFooter } from '@/shared/components/layout/SidebarUserFooter';

export interface AppSidebarProps {
  user: AuthUser | null;
  clinicName?: string;
  onLogout: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export function AppSidebar({
  user,
  clinicName,
  onLogout,
  isMobileOpen,
  onCloseMobile,
}: AppSidebarProps) {
  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex w-[260px] shrink-0 bg-light-surface-container-lowest border-r border-light-outline-variant/60 p-gutter-lg flex-col justify-between lg:sticky lg:top-0 lg:h-screen overflow-y-auto">
        <div className="flex flex-col gap-gutter-xl">
          <Link
            to="/"
            className="rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <BrandLogo subtitle={clinicName} />
          </Link>
          <SidebarNav />
        </div>

        <SidebarUserFooter user={user} onLogout={onLogout} />
      </aside>

      {/* Mobile Drawer Sidebar */}
      {isMobileOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menú de navegación"
        >
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
          />

          <aside className="relative z-10 flex w-[280px] max-w-[85vw] flex-col justify-between bg-light-surface-container-lowest border-r border-light-outline-variant/60 p-gutter-lg shadow-xl overflow-y-auto">
            <div className="flex flex-col gap-gutter-xl">
              <div className="flex items-center justify-between gap-gutter-sm">
                <Link
                  to="/"
                  onClick={onCloseMobile}
                  className="rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary min-w-0"
                >
                  <BrandLogo subtitle={clinicName} />
                </Link>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Cerrar menú lateral"
                  className="p-gutter-xs rounded-md text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface cursor-pointer"
                >
                  <span
                    className="material-symbols-outlined text-[20px]"
                    aria-hidden="true"
                  >
                    close
                  </span>
                </button>
              </div>

              <SidebarNav onNavigate={onCloseMobile} />
            </div>

            <SidebarUserFooter
              user={user}
              onLogout={() => {
                onCloseMobile();
                onLogout();
              }}
            />
          </aside>
        </div>
      ) : null}
    </>
  );
}
