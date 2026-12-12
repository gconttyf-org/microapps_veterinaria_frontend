import { useState, type ReactNode } from 'react';

export interface PageHeaderProps {
  headingId?: string;
  title: string;
  subtitle: string;
  pendingNotificationsCount?: number;
  notificationsMessage?: string;
  action?: ReactNode;
}

export function PageHeader({
  headingId = 'page-heading',
  title,
  subtitle,
  pendingNotificationsCount = 0,
  notificationsMessage,
  action,
}: PageHeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);

  const defaultNotificationMessage =
    pendingNotificationsCount > 0
      ? `Tienes ${pendingNotificationsCount} ${pendingNotificationsCount === 1 ? 'cita pendiente' : 'citas pendientes'} por confirmar.`
      : 'No tienes notificaciones pendientes por el momento.';

  return (
    <header className="flex flex-wrap items-center justify-between gap-gutter-md">
      <div className="flex flex-col gap-gutter-xs">
        <h1
          id={headingId}
          className="font-headline text-headline-lg text-light-on-surface"
        >
          {title}
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          {subtitle}
        </p>
      </div>

      <div className="relative flex items-center gap-gutter-sm shrink-0">
        <button
          type="button"
          onClick={() => setShowNotifications((prev) => !prev)}
          aria-label="Notificaciones"
          aria-expanded={showNotifications}
          aria-haspopup="dialog"
          className="relative inline-flex items-center justify-center w-11 h-11 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low cursor-pointer transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary shrink-0"
        >
          <span
            className="material-symbols-outlined text-[20px]"
            aria-hidden="true"
          >
            notifications
          </span>
          {pendingNotificationsCount > 0 ? (
            <span
              aria-hidden="true"
              className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-accent"
            />
          ) : null}
        </button>

        {showNotifications ? (
          <div
            role="dialog"
            aria-label="Notificaciones recientes"
            className="absolute right-0 top-14 z-20 w-72 rounded-xl border border-light-outline-variant/60 bg-light-surface-container-lowest p-gutter-md shadow-[0_8px_24px_-4px_rgba(0,33,18,0.12)]"
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-light-outline-variant/40">
              <span className="font-label text-label-md text-light-on-surface">
                Notificaciones
              </span>
              <button
                type="button"
                onClick={() => setShowNotifications(false)}
                className="font-label text-label-sm text-light-primary hover:underline cursor-pointer"
              >
                Cerrar
              </button>
            </div>
            <p className="pt-2 text-body-sm text-light-on-surface-variant">
              {notificationsMessage ?? defaultNotificationMessage}
            </p>
          </div>
        ) : null}

        {action}
      </div>
    </header>
  );
}
