import type { DashboardSummaryData } from '@/features/dashboard/types/dashboard.types';
import { Badge, type BadgeVariant } from '@/shared/components/Badge';

export interface DashboardMetricsStripProps {
  data: DashboardSummaryData;
  isLoading: boolean;
}

interface MetricCardItem {
  id: string;
  label: string;
  value: number;
  badgeText: string;
  badgeVariant: BadgeVariant;
  tabularBadge?: boolean;
}

export function DashboardMetricsStrip({
  data,
  isLoading,
}: DashboardMetricsStripProps) {
  const metrics: readonly MetricCardItem[] = [
    {
      id: 'citas-hoy',
      label: 'Citas para hoy',
      value: data.todayAppointmentsCount,
      badgeText: `${data.waitingAppointmentsCount} en espera`,
      badgeVariant: 'warning',
    },
    {
      id: 'campanas-activas',
      label: 'Campañas activas',
      value: data.activeCampaignsCount,
      badgeText: 'Vacunación',
      badgeVariant: 'accent',
    },
    {
      id: 'mensajes-programados',
      label: 'Mensajes programados',
      value: data.scheduledMessagesCount,
      badgeText: 'Envío 16:00',
      badgeVariant: 'success',
      tabularBadge: true,
    },
  ];

  return (
    <section
      aria-label="Resumen operativo"
      className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch"
    >
      {metrics.map((metric) => (
        <article
          key={metric.id}
          className="h-full bg-light-surface-container-lowest rounded-xl border border-light-outline-variant/60 p-gutter-lg shadow-[0_8px_24px_-4px_rgba(0,33,18,0.06)] flex items-center justify-between gap-gutter-md"
        >
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-variant">
              {metric.label}
            </span>
            {isLoading ? (
              <span
                aria-hidden="true"
                className="h-[34px] w-14 rounded-sm bg-light-surface-container animate-pulse"
              />
            ) : (
              <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                {metric.value}
              </span>
            )}
          </div>

          <Badge
            variant={metric.badgeVariant}
            role="status"
            className={metric.tabularBadge ? 'tabular-nums' : undefined}
          >
            {metric.badgeText}
          </Badge>
        </article>
      ))}
    </section>
  );
}
