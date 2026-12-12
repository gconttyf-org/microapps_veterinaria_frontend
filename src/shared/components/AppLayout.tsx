import { useCallback, useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { AppSidebar } from '@/shared/components/layout/AppSidebar';
import { MobileTopBar } from '@/shared/components/layout/MobileTopBar';

export function AppLayout() {
  const { user, session, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const clinicName = session?.veterinariaNombre ?? user?.veterinariaNombre;

  const handleLogout = useCallback(() => {
    logout();
    navigate('/login', { replace: true });
  }, [logout, navigate]);

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileMenuOpen]);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface text-light-on-surface">
      <MobileTopBar
        clinicName={clinicName}
        onOpenMenu={() => setIsMobileMenuOpen(true)}
        onLogout={handleLogout}
      />

      <AppSidebar
        user={user}
        clinicName={clinicName}
        onLogout={handleLogout}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <main className="flex-1 min-w-0 p-page-margin-mobile sm:p-gutter-lg lg:p-gutter-xl">
        <div className="max-w-[1180px] flex flex-col gap-gutter-xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
