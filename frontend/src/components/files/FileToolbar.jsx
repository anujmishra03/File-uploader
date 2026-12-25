import { LayoutList, LayoutGrid, Search, X } from 'lucide-react';
import { FORMAT_FILTERS, SORT_OPTIONS, MAX_SEARCH_LENGTH } from '../../constants/files';

export default function FileToolbar({
  search,
  onSearchChange,
  format,
  onFormatChange,
  sort,
  onSortChange,
  view,
  onViewChange,
}) {
  return (
    <div className="card-base flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value.slice(0, MAX_SEARCH_LENGTH))}
          placeholder="Search by filename..."
          aria-label="Search files by filename"
          className="input-base h-9 pl-9 pr-9"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-ink-muted hover:bg-surface-subtle hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <select
          value={format}
          onChange={(event) => onFormatChange(event.target.value)}
          aria-label="Filter by format"
          className="input-base h-9 w-auto min-w-[120px] cursor-pointer py-0 pr-8"
        >
          {FORMAT_FILTERS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(event) => onSortChange(event.target.value)}
          aria-label="Sort files"
          className="input-base h-9 w-auto min-w-[136px] cursor-pointer py-0 pr-8"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <div className="hidden items-center rounded-lg border border-line bg-surface-subtle/60 p-0.5 md:flex">
          <button
            type="button"
            onClick={() => onViewChange('table')}
            aria-label="Table view"
            aria-pressed={view === 'table'}
            className={`rounded-md p-1.5 transition-colors ${
              view === 'table'
                ? 'bg-surface text-ink shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <LayoutList className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onViewChange('grid')}
            aria-label="Grid view"
            aria-pressed={view === 'grid'}
            className={`rounded-md p-1.5 transition-colors ${
              view === 'grid'
                ? 'bg-surface text-ink shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
