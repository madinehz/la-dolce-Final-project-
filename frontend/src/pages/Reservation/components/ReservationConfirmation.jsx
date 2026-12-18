import { CircleCheck } from 'lucide-react'
import Button from '../../../components/ui/Button'
import { formatLongDate } from '../../../utils/format'
import { cn } from '../../../utils/cn'

const statusStyles = {
  confirmed: 'bg-sage/15 text-sage',
  pending: 'bg-gold/15 text-gold',
  cancelled: 'bg-danger/10 text-danger',
}

export default function ReservationConfirmation({ reservation, rules, onReset }) {
  const firstName = reservation.fullName.split(' ')[0]
  const isConfirmed = reservation.status === 'confirmed'

  const summary = [
    { label: 'Date', value: formatLongDate(reservation.date) },
    { label: 'Time', value: reservation.time },
    { label: 'Guests', value: reservation.guests },
    { label: 'Reference', value: reservation.id },
  ]

  return (
    <div role="status" aria-live="polite" className="animate-fade-up rounded-2xl border border-line bg-surface p-7 text-center sm:p-10">
      {/* ========== Heading ========== */}
      <CircleCheck className="mx-auto size-12 text-sage" strokeWidth={1.1} aria-hidden="true" />

      <h2 className="mt-5 text-4xl sm:text-5xl">{isConfirmed ? 'Your table is reserved' : 'Request received'}</h2>

      <p className="mx-auto mt-4 max-w-md leading-relaxed text-muted">
        {isConfirmed
          ? `Thank you, ${firstName}. We’ve sent the details to ${reservation.email}. We look forward to welcoming you.`
          : `Thank you, ${firstName}. Larger groups are confirmed personally — our team will contact you at ${reservation.email} shortly.`}
      </p>

      <span
        className={cn(
          'mt-6 inline-flex rounded-full px-3 py-1 text-xs font-medium',
          statusStyles[reservation.status],
        )}
      >
        {rules.statuses[reservation.status]}
      </span>

      {/* ========== Booking summary ========== */}
      <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line text-left md:grid-cols-4">
        {summary.map((item) => (
          <div key={item.label} className="bg-canvas p-4">
            <dt className="text-xs text-muted">{item.label}</dt>
            <dd className="mt-1 text-sm font-medium text-ink">{item.value}</dd>
          </div>
        ))}
      </dl>

      {reservation.specialRequest && (
        <p className="mt-5 text-left text-sm text-muted">
          <span className="font-medium text-ink">Special request: </span>
          {reservation.specialRequest}
        </p>
      )}

      <p className="mt-6 text-xs text-muted">
        Your table is held for {reservation.durationMinutes / 60} hours. Free cancellation up to{' '}
        {rules.cancellationWindowHours} hours before.
      </p>

      {/* ========== Actions ========== */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button variant="outline" onClick={onReset}>
          Make Another Reservation
        </Button>
        <Button to="/" withArrow>
          Back to Home
        </Button>
      </div>
    </div>
  )
}
