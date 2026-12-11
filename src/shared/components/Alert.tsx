import type { ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

type AlertVariant = 'error' | 'info' | 'success';

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  className?: string;
}

const variantStyles: Record<AlertVariant, string> = {
  error:
    'border-light-error/30 bg-light-error-container text-light-on-error-container',
  info: 'border-light-secondary/25 bg-light-secondary-container/70 text-light-on-secondary-container',
  success:
    'border-success/25 bg-success-container text-on-success-container',
};

export function Alert({
  variant = 'info',
  title,
  children,
  className,
}: AlertProps) {
  const Icon =
    variant === 'error'
      ? AlertCircle
      : variant === 'success'
        ? CheckCircle2
        : Info;

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-3 rounded-md border px-gutter-md py-3 text-body-sm',
        variantStyles[variant],
        className
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="space-y-0.5">
        {title ? (
          <p className="font-label text-label-md">{title}</p>
        ) : null}
        <div>{children}</div>
      </div>
    </div>
  );
}
