import { Calendar, PawPrint, ShieldCheck, Users } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/useAuth';

interface UpcomingModule {
  title: string;
  description: string;
  icon: typeof Users;
}

const UPCOMING_MODULES: readonly UpcomingModule[] = [
  {
    title: 'Clientes',
    description: 'Registro, listado y actualización de propietarios.',
    icon: Users,
  },
  {
    title: 'Mascotas',
    description: 'Historial y gestión de pacientes activos de la clínica.',
    icon: PawPrint,
  },
  {
    title: 'Citas',
    description: 'Disponibilidad de horarios, reservas y seguimiento.',
    icon: Calendar,
  },
];

export function DashboardHomePage() {
  const { user } = useAuth();

  return (
    <section aria-labelledby="dashboard-heading" className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sesión autenticada</span>
            </div>
            <h1
              id="dashboard-heading"
              className="text-2xl font-bold tracking-tight text-slate-900"
            >
              Bienvenido{user?.correo ? `, ${user.correo}` : ''}
            </h1>
            <p className="text-sm text-slate-600">
              Tu token Bearer ha sido validado correctamente. Las páginas y
              módulos funcionales se irán habilitando sobre esta base protegida.
            </p>
          </div>

          {user?.veterinariaId !== undefined ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-right">
              <p className="text-xs font-medium text-slate-500">
                Veterinaria ID
              </p>
              <p className="text-lg font-bold text-slate-900">
                #{user.veterinariaId}
              </p>
            </div>
          ) : null}
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Próximos módulos
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {UPCOMING_MODULES.map((module) => {
            const Icon = module.icon;
            return (
              <article
                key={module.title}
                className="rounded-xl border border-dashed border-slate-300 bg-white p-5"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-brand-light text-brand-primary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-base font-semibold text-slate-900">
                  {module.title}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {module.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
