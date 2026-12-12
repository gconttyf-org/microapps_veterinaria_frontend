import { Link } from 'react-router-dom';
import type { AuthUser } from '@/features/auth/types/auth.types';
import { PageHeader } from '@/shared/components/layout/PageHeader';
import { formatCurrentSpanishDate } from '@/shared/utils/dateFormat';
import { getUserGreetingName } from '@/shared/utils/userDisplay';

export interface DashboardHeaderProps {
  user: AuthUser | null;
  waitingAppointmentsCount: number;
}

export function DashboardHeader({
  user,
  waitingAppointmentsCount,
}: DashboardHeaderProps) {
  const greetingName = getUserGreetingName(user);
  const dateLabel = formatCurrentSpanishDate();

  return (
    <PageHeader
      headingId="dashboard-heading"
      title={`Bienvenida, ${greetingName}`}
      subtitle={`${dateLabel} · Turno mañana y tarde`}
      pendingNotificationsCount={waitingAppointmentsCount}
      action={
        <Link
          to="/citas?nueva=1"
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary shrink-0"
        >
          <span
            className="material-symbols-outlined text-[20px]"
            aria-hidden="true"
          >
            add
          </span>
          <span>Nueva cita</span>
        </Link>
      }
    />
  );
}
