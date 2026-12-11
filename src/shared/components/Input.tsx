import type { InputHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightSlot?: ReactNode;
  containerClassName?: string;
}

export function Input({
  id,
  label,
  error,
  hint,
  leftIcon,
  rightSlot,
  className,
  containerClassName,
  ...props
}: InputProps) {
  const errorId = error ? `${id}-error` : undefined;
  const hintId = !error && hint ? `${id}-hint` : undefined;
  const describedBy = errorId ?? hintId;

  return (
    <div className={cn('flex flex-col gap-gutter-xs', containerClassName)}>
      <label
        htmlFor={id}
        className="font-label text-label-md text-light-on-surface"
      >
        {label}
      </label>

      <div className="relative flex items-center">
        {leftIcon ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-gutter-md flex items-center text-light-on-surface-variant"
          >
            {leftIcon}
          </span>
        ) : null}

        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={cn(
            'w-full min-h-[44px] py-gutter-sm rounded-md bg-light-surface-container-lowest border text-body-md text-light-on-surface placeholder:text-light-on-surface-variant',
            'focus:outline-none focus:ring-2 transition-colors duration-state-change ease-state-change',
            leftIcon ? 'pl-11' : 'pl-gutter-md',
            rightSlot ? 'pr-11' : 'pr-gutter-md',
            error
              ? 'border-light-error focus:border-light-error focus:ring-light-error/20'
              : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary/20',
            'disabled:cursor-not-allowed disabled:bg-light-surface-container-low disabled:text-light-on-surface-variant',
            className
          )}
          {...props}
        />

        {rightSlot ? (
          <div className="absolute right-gutter-sm flex items-center">
            {rightSlot}
          </div>
        ) : null}
      </div>

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="font-label text-label-md text-light-error"
        >
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-body-sm text-light-on-surface-variant">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
