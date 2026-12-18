import { useEffect, useState } from 'react'
import { RotateCcw, Search } from 'lucide-react'
import AdminButton from '../../components/AdminButton'
import { RESERVATION_STATUSES } from '../../components/Badge'
import { SelectField, TextField } from '../../components/fields'
import { cn } from '../../../utils/cn'

// ========== Filters: period, date, status, search, order ==========

export const VIEWS = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'today', label: 'Today' },
  { value: 'past', label: 'Past' },
  { value: 'all', label: 'All' },
]

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  ...Object.entries(RESERVATION_STATUSES).map(([value, { label }]) => ({ value, label })),
]

const ORDER_OPTIONS = [
  { value: 'asc', label: 'Soonest first' },
  { value: 'desc', label: 'Latest first' },
]

export const DEFAULT_FILTERS = { view: 'upcoming', date: '', status: '', search: '', order: 'asc' }

export function defaultOrderFor(view) {
  return view === 'past' ? 'desc' : 'asc'
}

export default function ReservationFilters({ filters, onChange }) {
  const [searchText, setSearchText] = useState(filters.search)

  /* ---------- Search waits until typing pauses ---------- */
  useEffect(() => {
    if (searchText === filters.search) return undefined
    const timer = setTimeout(() => onChange({ search: searchText.trim() }), 350)
    return () => clearTimeout(timer)
  }, [searchText])

  useEffect(() => setSearchText(filters.search), [filters.search])

  const isFiltered =
    filters.view !== DEFAULT_FILTERS.view || filters.date || filters.status || filters.search || filters.order !== 'asc'

  return (
    <div className="mb-5 space-y-3 rounded-xl border border-line/80 bg-surface/50 p-3 sm:p-4">
      {/* ---------- Period tabs ---------- */}
      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Period" className="flex rounded-lg bg-canvas-deep/70 p-1">
          {VIEWS.map((view) => {
            const isActive = !filters.date && filters.view === view.value
            return (
              <button
                key={view.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => onChange({ view: view.value, date: '', order: defaultOrderFor(view.value) })}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-200',
                  isActive ? 'bg-accent text-on-accent' : 'text-muted hover:text-ink',
                )}
              >
                {view.label}
              </button>
            )
          })}
        </div>

        {isFiltered && (
          <AdminButton size="sm" variant="ghost" icon={RotateCcw} onClick={() => onChange(DEFAULT_FILTERS)}>
            Reset
          </AdminButton>
        )}
      </div>

      {/* ---------- Fields ---------- */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="relative">
          <TextField
            label="Search"
            type="search"
            placeholder="Name, email, phone or reference"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            className="[&_input]:pl-9"
          />
          <Search className="pointer-events-none absolute bottom-2.5 left-3 size-4 text-muted" aria-hidden="true" />
        </div>
        <TextField
          label="Specific date"
          type="date"
          value={filters.date}
          onChange={(event) => onChange({ date: event.target.value, order: 'asc' })}
        />
        <SelectField
          label="Status"
          options={STATUS_OPTIONS}
          value={filters.status}
          onChange={(event) => onChange({ status: event.target.value })}
        />
        <SelectField
          label="Order"
          options={ORDER_OPTIONS}
          value={filters.order}
          onChange={(event) => onChange({ order: event.target.value })}
        />
      </div>
    </div>
  )
}
