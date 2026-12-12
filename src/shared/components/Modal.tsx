import { useEffect, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  maxWidthClassName?: string;
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxWidthClassName = 'max-w-lg',
}: ModalProps) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-page-margin-mobile sm:p-gutter-lg"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <button
        type="button"
        aria-label="Cerrar ventana"
        onClick={onClose}
        className="fixed inset-0 bg-black/45 backdrop-blur-[1px] cursor-default"
      />

      <div
        className={cn(
          'relative z-10 w-full rounded-xl border border-light-outline-variant/60 bg-light-surface-container-lowest p-gutter-lg shadow-xl max-h-[90vh] overflow-y-auto',
          maxWidthClassName
        )}
      >
        <header className="flex items-start justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant/50">
          <div className="flex flex-col gap-gutter-xs">
            <h2
              id="modal-title"
              className="font-headline text-headline-md text-light-on-surface"
            >
              {title}
            </h2>
            {description ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {description}
              </p>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar diálogo"
            className="p-gutter-xs rounded-md text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface cursor-pointer transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary shrink-0"
          >
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              close
            </span>
          </button>
        </header>

        <div className="pt-gutter-md">{children}</div>
      </div>
    </div>
  );
}
