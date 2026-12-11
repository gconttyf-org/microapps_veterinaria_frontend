import { useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, Stethoscope } from 'lucide-react';
import { LoginForm } from '@/features/auth/components/LoginForm';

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

  const handleLoginSuccess = () => {
    const target = getRedirectTarget(location.state);
    navigate(target, { replace: true });
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-teal-50/40 to-slate-100 px-4 py-10">
      <section
        aria-labelledby="login-heading"
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"
      >
        <header className="mb-7 space-y-3 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-light text-brand-primary">
            <Stethoscope className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h1
              id="login-heading"
              className="text-2xl font-bold tracking-tight text-slate-900"
            >
              Portal Veterinaria
            </h1>
            <p className="text-sm text-slate-500">
              Inicia sesión con tu cuenta de clínica para acceder al sistema.
            </p>
          </div>
        </header>

        <LoginForm onSuccess={handleLoginSuccess} />

        <footer className="mt-6 flex items-center justify-center gap-1.5 border-t border-slate-100 pt-5 text-xs text-slate-500">
          <ShieldCheck className="h-4 w-4 text-brand-primary" aria-hidden="true" />
          <span>Acceso protegido con autenticación por token Bearer</span>
        </footer>
      </section>
    </main>
  );
}
