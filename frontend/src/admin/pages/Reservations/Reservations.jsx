import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { RefreshCw } from 'lucide-react'
import AdminButton from '../../components/AdminButton'
import { EmptyState, ErrorState, LoadingRows } from '../../components/DataState'
import PageHeader from '../../components/PageHeader'
import Pagination from '../../components/Pagination'
import { useResource } from '../../hooks/useResource'
import {
  PAGE_SIZE,
  listReservations,
  listReservationsNewestFirst,
} from '../../../services/admin/reservationApi'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { addDays, toISODate, todayISO } from '../../../utils/date'
import ReservationDetail from './ReservationDetail'
import ReservationFilters, { DEFAULT_FILTERS, defaultOrderFor } from './ReservationFilters'
import ReservationList from './ReservationList'
import { useReservationActions } from './useReservationActions'

// ========== Filters -> API query ==========

function toQuery(filters, page) {
  const today = todayISO()
  const query = { status: filters.status, search: filters.search, page }

  if (filters.date) query.date = filters.date
  else if (filters.view === 'upcoming') query.dateFrom = today
  else if (filters.view === 'today') query.date = today
  else if (filters.view === 'past') query.dateTo = toISODate(addDays(new Date(), -1))

  return query
}

function loadReservations(filters, page) {
  const query = toQuery(filters, page)
  return filters.order === 'desc' ? listReservationsNewestFirst(query) : listReservations(query)
}

// ========== Page ==========

export default function Reservations() {
  useDocumentTitle('Reservations')
  const location = useLocation()

  /* ---------- Filters (the dashboard can open this page pre-filtered) ---------- */
  const [filters, setFilters] = useState(() => {
    const preset = location.state ?? {}
    const view = preset.view ?? DEFAULT_FILTERS.view
    return { ...DEFAULT_FILTERS, view, status: preset.status ?? '', order: defaultOrderFor(view) }
  })
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)

  const { data, isLoading, error, reload } = useResource(
    () => loadReservations(filters, page),
    [filters.view, filters.date, filters.status, filters.search, filters.order, page],
  )

  function updateFilters(changes) {
    setFilters((previous) => ({ ...previous, ...changes }))
    setPage(1)
  }

  /* ---------- Status changes ---------- */
  const { run, busy, dialog } = useReservationActions((updated) => {
    setSelected((current) => (current?.id === updated.id ? updated : current))
    reload()
  })

  const reservations = data?.items ?? []

  return (
    <>
      <PageHeader
        title="Reservations"
        description="Confirm new bookings and keep today's list up to date."
        actions={
          <AdminButton size="sm" icon={RefreshCw} onClick={reload} isLoading={isLoading && Boolean(data)}>
            Refresh
          </AdminButton>
        }
      />

      <ReservationFilters filters={filters} onChange={updateFilters} />

      {isLoading && !data && <LoadingRows rows={6} label="Loading reservations" />}
      {error && <ErrorState error={error} onRetry={reload} />}

      {data && !error && (
        <div className={isLoading ? 'opacity-60 transition-opacity' : undefined} aria-busy={isLoading}>
          {reservations.length === 0 ? (
            <EmptyState title="No reservations found" description="Try another period, date or status." />
          ) : (
            <ReservationList reservations={reservations} busy={busy} onView={setSelected} onAction={run} />
          )}
          <Pagination page={data.page} pageSize={PAGE_SIZE} total={data.total} onChange={setPage} />
        </div>
      )}

      {selected && (
        <ReservationDetail reservation={selected} busy={busy} onAction={run} onClose={() => setSelected(null)} />
      )}
      {dialog}
    </>
  )
}
