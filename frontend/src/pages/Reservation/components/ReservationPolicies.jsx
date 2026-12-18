import { CalendarDays, Clock, Hourglass, RotateCcw, Users } from 'lucide-react'
import { useRestaurant } from '../../../context/RestaurantContext'

// ========== Booking info built from the reservation rules ==========

export default function ReservationPolicies({ rules }) {
  const restaurant = useRestaurant()
  const policies = [
    {
      icon: Users,
      title: 'Party size',
      text: `${rules.minGuests}–${rules.maxGuests} guests online. For larger groups, call ${restaurant.phone.display}.`,
    },
    {
      icon: CalendarDays,
      title: 'Advance booking',
      text: `Reserve up to ${rules.advanceBookingDays} days ahead.`,
    },
    {
      icon: Hourglass,
      title: 'Table time',
      text: `Tables are held for ${rules.reservationDurationMinutes / 60} hours.`,
    },
    {
      icon: RotateCcw,
      title: 'Cancellation',
      text: `Free cancellation up to ${rules.cancellationWindowHours} hours before.`,
    },
  ]

  return (
    <div className="rounded-2xl border border-line/70 bg-surface p-6">
      {/* ---------- Opening hours ---------- */}
      <div className="flex gap-3">
        <Clock className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
        <div>
          <h2 className="font-sans text-sm font-medium tracking-normal">Opening Hours</h2>
          <dl className="mt-1.5 space-y-1 text-sm text-muted">
            {restaurant.openingHours.map((row) => (
              <div key={row.days} className="flex justify-between gap-6">
                <dt>{row.days}</dt>
                <dd>{row.hours}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* ---------- Policies ---------- */}
      <ul className="mt-5 space-y-4 border-t border-line/70 pt-5">
        {policies.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-3">
            <Icon className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
            <p className="text-sm leading-relaxed text-muted">
              <span className="font-medium text-ink">{title}. </span>
              {text}
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}
