import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { useRestaurant } from '../../../context/RestaurantContext'

const iconStyles = 'mt-0.5 size-5 shrink-0 text-ink'

export default function ContactDetails() {
  const restaurant = useRestaurant()
  return (
    <address className="space-y-6 text-lg text-ink not-italic">
      {/* ---------- Address ---------- */}
      <p className="flex gap-4">
        <MapPin className={iconStyles} strokeWidth={1.4} aria-hidden="true" />
        <a href={restaurant.address.mapUrl} target="_blank" rel="noreferrer" className="hover:text-accent">
          {restaurant.address.full}
        </a>
      </p>

      {/* ---------- Phone ---------- */}
      <p className="flex gap-4">
        <Phone className={iconStyles} strokeWidth={1.4} aria-hidden="true" />
        <a href={restaurant.phone.href} className="hover:text-accent">
          {restaurant.phone.display}
        </a>
      </p>

      {/* ---------- Email ---------- */}
      <p className="flex gap-4">
        <Mail className={iconStyles} strokeWidth={1.4} aria-hidden="true" />
        <a href={`mailto:${restaurant.email}`} className="hover:text-accent">
          {restaurant.email}
        </a>
      </p>

      {/* ---------- Opening hours ---------- */}
      <div className="flex gap-4">
        <Clock className={iconStyles} strokeWidth={1.4} aria-hidden="true" />
        <dl className="space-y-1">
          {restaurant.openingHours.map((row) => (
            <div key={row.days} className="flex gap-2">
              <dt>{row.days}:</dt>
              <dd>{row.hours}</dd>
            </div>
          ))}
        </dl>
      </div>
    </address>
  )
}
