import { MapPin } from 'lucide-react'
import { useRestaurant } from '../../../context/RestaurantContext'

// ========== Static map stand-in (replace with a real map embed later) ==========

export default function MapPlaceholder() {
  const restaurant = useRestaurant()
  return (
    <a
      href={restaurant.address.mapUrl}
      target="_blank"
      rel="noreferrer"
      aria-label={`Open ${restaurant.address.full} in Google Maps`}
      className="group relative flex aspect-[16/9] items-center justify-center overflow-hidden rounded-2xl border border-line/70 bg-band bg-[radial-gradient(var(--color-line)_1px,transparent_1px)] [background-size:18px_18px]"
    >
      <span className="absolute top-[38%] left-0 h-3 w-full -rotate-6 bg-ink/10" aria-hidden="true" />
      <span className="absolute top-0 left-[58%] h-full w-2.5 rotate-12 bg-ink/10" aria-hidden="true" />

      <span className="relative flex flex-col items-center">
        <MapPin className="size-9 fill-accent text-on-accent" strokeWidth={1.4} aria-hidden="true" />
        <span className="mt-1 rounded-full bg-surface px-3 py-1 text-xs font-medium text-ink shadow-sm">
          {restaurant.name}
        </span>
      </span>

      <span className="absolute right-3 bottom-3 rounded-full bg-surface px-3 py-1.5 text-xs text-muted transition-colors group-hover:text-ink">
        Open in Maps
      </span>
    </a>
  )
}
