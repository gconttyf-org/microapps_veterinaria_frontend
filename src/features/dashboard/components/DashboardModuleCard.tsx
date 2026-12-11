import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

export interface DashboardModuleCardProps {
  to: string;
  icon: string;
  title: string;
  description: string;
  footerText: string;
  colSpanClassName: string;
  iconTone?: 'secondary' | 'accent';
  footerTone?: 'primary' | 'tertiary';
  footerMono?: boolean;
  isLoading?: boolean;
}

export function DashboardModuleCard({
  to,
  icon,
  title,
  description,
  footerText,
  colSpanClassName,
  iconTone = 'secondary',
  footerTone = 'primary',
  footerMono = false,
  isLoading = false,
}: DashboardModuleCardProps) {
  return (
    <Link
      to={to}
      className={cn(
        'h-full group bg-light-surface-container-lowest rounded-xl border border-light-outline-variant/60 p-gutter-lg shadow-[0_8px_24px_-4px_rgba(0,33,18,0.06)]',
        'hover:border-light-primary hover:-translate-y-0.5 transition-[transform,border-color] duration-state-change ease-state-change',
        'flex flex-col justify-between gap-gutter-md',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary',
        colSpanClassName
      )}
    >
      <header className="flex items-start justify-between gap-gutter-md">
        <div
          className={cn(
            'w-11 h-11 rounded-md flex items-center justify-center shrink-0',
            iconTone === 'accent'
              ? 'bg-accent-container text-on-accent-container'
              : 'bg-light-secondary-container text-light-on-secondary-container'
          )}
        >
          <span
            className="material-symbols-outlined text-[22px]"
            aria-hidden="true"
          >
            {icon}
          </span>
        </div>

        <span
          className="material-symbols-outlined text-[20px] text-light-on-surface-variant group-hover:text-light-primary transition-colors duration-state-change"
          aria-hidden="true"
        >
          arrow_forward
        </span>
      </header>

      <div className="flex flex-col gap-gutter-xs">
        <h3 className="font-headline text-title-lg text-light-on-surface">
          {title}
        </h3>
        <p className="text-body-md text-light-on-surface-variant">
          {description}
        </p>

        {isLoading ? (
          <span
            aria-hidden="true"
            className="mt-gutter-xs h-4 w-32 rounded-sm bg-light-surface-container animate-pulse"
          />
        ) : (
          <span
            className={cn(
              'pt-gutter-xs tabular-nums',
              footerMono
                ? 'font-mono text-mono-md'
                : 'font-label text-label-md',
              footerTone === 'tertiary'
                ? 'text-light-tertiary'
                : 'text-light-primary'
            )}
          >
            {footerText}
          </span>
        )}
      </div>
    </Link>
  );
}
