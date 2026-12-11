import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  isLoading?: boolean;
  loadingText?: string;
  children: ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:outline-light-primary',
  secondary:
    'bg-light-secondary-container text-light-on-secondary-container hover:bg-light-surface-variant focus-visible:outline-light-secondary',
  ghost:
    'bg-transparent text-light-on-surface hover:bg-light-surface-container-low focus-visible:outline-light-primary',
  danger:
    'bg-light-error text-light-on-error hover:opacity-90 focus-visible:outline-light-error',
};

export function Button({
  variant = 'primary',
  isLoading = false,
  loadingText,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      className={cn(
        'inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-[44px] rounded-md font-label text-label-lg',
        'cursor-pointer transition-colors duration-state-change ease-state-change',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
        'disabled:cursor-not-allowed disabled:opacity-60',
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>{loadingText ?? children}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
