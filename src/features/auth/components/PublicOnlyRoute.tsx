import { Navigate, Outlet } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/useAuth';

export function PublicOnlyRoute() {
  const { isAuthenticated, isChecking } = useAuth();

  if (isChecking) {
    return (
      <main
        aria-busy="true"
        className="flex min-h-screen flex-col items-center justify-center gap-3 bg-light-surface px-4 text-light-on-surface-variant"
      >
        <Loader2
          className="h-8 w-8 animate-spin text-light-primary"
          aria-hidden="true"
        />
        <p className="font-label text-label-md">Verificando sesión...</p>
      </main>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
