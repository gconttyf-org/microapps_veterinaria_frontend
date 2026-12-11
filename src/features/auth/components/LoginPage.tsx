import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LoginForm } from '@/features/auth/components/LoginForm';
import { LoginShowcase } from '@/features/auth/components/LoginShowcase';
import { BrandLogo } from '@/shared/components/BrandLogo';

interface LocationState {
  from?: {
    pathname?: string;
  };
}

function getRedirectTarget(state: unknown): string {
  if (typeof state === 'object' && state !== null && 'from' in state) {
    const candidate = (state as LocationState).from?.pathname;
    if (
      typeof candidate === 'string' &&
      candidate.startsWith('/') &&
      candidate !== '/login'
    ) {
      return candidate;
    }
  }
  return '/';
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    document.title = 'Iniciar sesión — Huella Clínica Veterinaria';
  }, []);

  const handleLoginSuccess = () => {
    const target = getRedirectTarget(location.state);
    navigate(target, { replace: true });
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12">
      <main className="lg:col-span-6 bg-light-surface-container-lowest flex flex-col justify-between px-page-margin-mobile sm:px-gutter-xl py-gutter-xl">
        <header>
          <BrandLogo />
        </header>

        <section
          aria-labelledby="login-heading"
          className="w-full max-w-md mx-auto py-gutter-xl flex flex-col gap-gutter-lg"
        >
          <div className="flex flex-col gap-gutter-xs">
            <h1
              id="login-heading"
              className="font-headline text-display-md-mobile sm:text-display-md text-light-on-surface text-balance"
            >
              Iniciar sesión
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              Ingresa tus credenciales para gestionar clientes, mascotas, citas y
              campañas.
            </p>
          </div>

          <LoginForm onSuccess={handleLoginSuccess} />
        </section>

        <footer className="flex items-center justify-between gap-gutter-md text-light-on-surface-variant">
          <span className="text-body-sm">
            Acceso exclusivo para personal clínico
          </span>
          <span className="font-mono text-mono-md tabular-nums">v1.0</span>
        </footer>
      </main>

      <LoginShowcase />
    </div>
  );
}
