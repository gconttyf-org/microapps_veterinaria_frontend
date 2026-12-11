import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/shared/components/Badge';

export interface ModulePlaceholderPageProps {
  title: string;
  description: string;
  icon: string;
  badgeText?: string;
}

export function ModulePlaceholderPage({
  title,
  description,
  icon,
  badgeText = 'Módulo en preparación',
}: ModulePlaceholderPageProps) {
  useEffect(() => {
    document.title = `${title} — Huella Clínica Veterinaria`;
  }, [title]);

  return (
    <section className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            {title}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {description}
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-[44px] rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change"
        >
          <span
            className="material-symbols-outlined text-[20px]"
            aria-hidden="true"
          >
            arrow_back
          </span>
          <span>Volver al inicio</span>
        </Link>
      </header>

      <article className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant/60 p-gutter-xl shadow-[0_8px_24px_-4px_rgba(0,33,18,0.06)] flex flex-col items-start gap-gutter-md">
        <div className="w-12 h-12 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
          <span
            className="material-symbols-outlined text-[24px]"
            aria-hidden="true"
          >
            {icon}
          </span>
        </div>

        <Badge variant="accent">{badgeText}</Badge>

        <div className="max-w-xl flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Vista lista para integrar funcionalidades
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Esta sección utiliza la plantilla principal de Huella Clínica
            Veterinaria con navegación lateral persistente, sesión protegida por
            JWT y perfil de usuario autenticado.
          </p>
        </div>
      </article>
    </section>
  );
}
