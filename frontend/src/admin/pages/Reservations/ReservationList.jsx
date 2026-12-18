import { Eye, Users } from 'lucide-react'
import AdminButton from '../../components/AdminButton'
import { StatusBadge } from '../../components/Badge'
import { formatDateTime, formatDay } from '../../utils/format'
import { ACTIONS, getAvailableActions } from './reservationActions'

// ========== Action buttons for one reservation ==========

function RowActions({ reservation, busy, onView, onAction, withLabels = false }) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-1">
      <AdminButton
        size={withLabels ? 'sm' : 'icon'}
        variant="ghost"
        icon={Eye}
        onClick={() => onView(reservation)}
        aria-label={`View reservation of ${reservation.customer_name}`}
        title="View details"
      >
        {withLabels && 'View'}
      </AdminButton>

      {getAvailableActions(reservation.status).map((key) => {
        const action = ACTIONS[key]
        const showLabel = withLabels || key === 'confirm'
        return (
          <AdminButton
            key={key}
            size={showLabel ? 'sm' : 'icon'}
            variant={key === 'confirm' ? 'primary' : action.danger ? 'danger-ghost' : 'ghost'}
            icon={action.icon}
            isLoading={busy?.id === reservation.id && busy.action === key}
            disabled={busy?.id === reservation.id}
            onClick={() => onAction(reservation, key)}
            aria-label={`${action.label}: ${reservation.customer_name}`}
            title={action.label}
          >
            {showLabel && action.label}
          </AdminButton>
        )
      })}
    </div>
  )
}

// ========== Table (desktop) + cards (mobile & tablet) ==========

export default function ReservationList({ reservations, busy, onView, onAction }) {
  return (
    <>
      {/* ---------- Table: lg and up ---------- */}
      <div className="hidden overflow-hidden rounded-xl border border-line/80 lg:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-canvas-deep/60 text-xs text-muted">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">Customer</th>
              <th scope="col" className="px-4 py-3 font-medium">Date</th>
              <th scope="col" className="px-4 py-3 font-medium">Time</th>
              <th scope="col" className="px-4 py-3 font-medium">Guests</th>
              <th scope="col" className="px-4 py-3 font-medium">Phone</th>
              <th scope="col" className="px-4 py-3 font-medium">Status</th>
              <th scope="col" className="px-4 py-3 font-medium">Created</th>
              <th scope="col" className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60 bg-surface/40">
            {reservations.map((reservation) => (
              <tr key={reservation.id} className="transition-colors hover:bg-surface/80">
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => onView(reservation)}
                    className="text-left font-medium text-ink hover:text-accent"
                  >
                    {reservation.customer_name}
                  </button>
                  <p className="text-xs text-muted">{reservation.reference}</p>
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-ink">{formatDay(reservation.reservation_date)}</td>
                <td className="px-4 py-3 text-ink tabular-nums">{reservation.reservation_time}</td>
                <td className="px-4 py-3 text-ink">{reservation.guests}</td>
                <td className="px-4 py-3 whitespace-nowrap text-muted">{reservation.phone}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={reservation.status} />
                </td>
                <td className="px-4 py-3 text-xs whitespace-nowrap text-muted">{formatDateTime(reservation.created_at)}</td>
                <td className="px-3 py-2">
                  <RowActions reservation={reservation} busy={busy} onView={onView} onAction={onAction} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ---------- Cards: below lg ---------- */}
      <ul className="space-y-3 lg:hidden">
        {reservations.map((reservation) => (
          <li key={reservation.id} className="rounded-xl border border-line/80 bg-surface/60 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-medium text-ink">{reservation.customer_name}</p>
                <p className="text-xs text-muted">{reservation.reference}</p>
              </div>
              <StatusBadge status={reservation.status} />
            </div>

            <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
              <div>
                <dt className="text-xs text-muted">Date</dt>
                <dd className="text-ink">{formatDay(reservation.reservation_date)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Time</dt>
                <dd className="text-ink tabular-nums">{reservation.reservation_time}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Guests</dt>
                <dd className="flex items-center gap-1 text-ink">
                  <Users className="size-3.5 text-muted" aria-hidden="true" />
                  {reservation.guests}
                </dd>
              </div>
            </dl>
            <p className="mt-2 text-sm">
              <a href={`tel:${reservation.phone.replace(/[^\d+]/g, '')}`} className="text-muted hover:text-ink">
                {reservation.phone}
              </a>
            </p>

            <div className="mt-3 border-t border-line/60 pt-3">
              <RowActions reservation={reservation} busy={busy} onView={onView} onAction={onAction} withLabels />
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
