import { cn } from '@/lib/utils';

export interface BrandLogoProps {
  subtitle?: string;
  className?: string;
}

export function BrandLogo({
  subtitle = 'Clínica Veterinaria',
  className,
}: BrandLogoProps) {
  return (
    <div className={cn('flex items-center gap-gutter-sm min-w-0', className)}>
      <div
        className="w-10 h-10 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shrink-0"
        aria-hidden="true"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="4" r="2" />
          <circle cx="18" cy="8" r="2" />
          <circle cx="4" cy="8" r="2" />
          <path d="M12 10c-3.5 0-6 2.5-6 5.5 0 2 1.5 3.5 3.5 3.5 1.2 0 2-.5 2.5-.5s1.3.5 2.5.5c2 0 3.5-1.5 3.5-3.5 0-3-2.5-5.5-6-5.5Z" />
        </svg>
      </div>
      <div className="flex flex-col min-w-0">
        <span className="font-headline text-title-md text-light-on-surface leading-tight truncate">
          Huella
        </span>
        <span className="font-label text-label-md text-light-on-surface-variant truncate">
          {subtitle}
        </span>
      </div>
    </div>
  );
}
