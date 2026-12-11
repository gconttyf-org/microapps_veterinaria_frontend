import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type BadgeVariant = 'warning' | 'accent' | 'success' | 'neutral' | 'error';

export interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
  role?: 'status';
}

const variantStyles: Record<BadgeVariant, string> = {
  warning: 'bg-warning-container text-on-warning-container',
  accent: 'bg-accent-container text-on-accent-container',
  success: 'bg-success-container text-on-success-container',
  neutral: 'bg-light-surface-container text-light-on-surface-variant',
  error: 'bg-light-error-container text-light-on-error-container',
};

export function Badge({
  variant = 'neutral',
  children,
  className,
  role,
}: BadgeProps) {
  return (
    <span
      role={role}
      className={cn(
        'inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full font-label text-label-md shrink-0',
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
