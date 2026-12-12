import type {
  UserFilterCounts,
  UserFilterKey,
} from '@/features/users/types/user.types';
import { cn } from '@/lib/utils';

export interface UserFiltersBarProps {
  activeFilter: UserFilterKey;
  counts: UserFilterCounts;
  searchQuery: string;
  onFilterChange: (next: UserFilterKey) => void;
  onSearchChange: (value: string) => void;
}

interface FilterOption {
  key: UserFilterKey;
  label: string;
  count: number;
}

export function UserFiltersBar({
  activeFilter,
  counts,
  searchQuery,
  onFilterChange,
  onSearchChange,
}: UserFiltersBarProps) {
  const filterOptions: readonly FilterOption[] = [
    { key: 'all', label: 'Todos', count: counts.all },
    { key: 'active', label: 'Activos', count: counts.active },
    { key: 'blocked', label: 'Bloqueados', count: counts.blocked },
  ];

  return (
    <section
      aria-label="Filtros de usuarios"
      className="flex flex-wrap items-center justify-between gap-gutter-md"
    >
      <div className="flex flex-wrap items-center gap-gutter-sm">
        {filterOptions.map((option) => {
          const isActive = activeFilter === option.key;
          return (
            <button
              key={option.key}
              type="button"
              aria-pressed={isActive}
              onClick={() => onFilterChange(option.key)}
              className={cn(
                'px-gutter-md py-gutter-xs rounded-full font-label text-label-md tabular-nums cursor-pointer',
                'transition-colors duration-state-change ease-state-change',
                'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary',
                isActive
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
              )}
            >
              <span>
                {option.label} ({option.count})
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-gutter-sm w-full md:w-auto">
        <label className="relative flex items-center w-full md:w-64">
          <span
            aria-hidden="true"
            className="material-symbols-outlined text-[20px] text-light-on-surface-variant absolute left-gutter-md pointer-events-none"
          >
            search
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Buscar correo o rol"
            aria-label="Buscar correo o rol"
            className="w-full min-h-[44px] pl-11 pr-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors duration-state-change"
          />
        </label>
      </div>
    </section>
  );
}
