import { Outlet, useNavigate } from 'react-router-dom';
import { LogOut, Stethoscope, UserCircle2 } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { Button } from '@/shared/components/Button';

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-light text-brand-primary">
              <Stethoscope className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold leading-tight text-slate-900">
                Portal Veterinaria
              </p>
              <p className="text-xs text-slate-500">Panel de gestión</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <div className="hidden items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-xs text-slate-700 sm:flex">
                <UserCircle2
                  className="h-4 w-4 text-brand-primary"
                  aria-hidden="true"
                />
                <span className="font-medium">{user.correo}</span>
                {user.rol ? (
                  <span className="rounded bg-white px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-brand-dark">
                    {user.rol}
                  </span>
                ) : null}
              </div>
            ) : null}

            <Button
              variant="secondary"
              onClick={handleLogout}
              className="px-3 py-2 text-xs"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Cerrar sesión</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
