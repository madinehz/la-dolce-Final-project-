import { Link } from 'react-router-dom'
import { useRestaurant } from '../../context/RestaurantContext'
import { cn } from '../../utils/cn'

export default function Logo({ className, onClick }) {
  const restaurant = useRestaurant()
  return (
    <Link
      to="/"
      onClick={onClick}
      aria-label={`${restaurant.name} — home`}
      className={cn('inline-flex flex-col leading-none text-ink', className)}
    >
      <span className="font-serif text-[1.65rem] font-medium tracking-tight">{restaurant.name}</span>
      <span className="mt-1 text-[0.55rem] font-medium uppercase tracking-[0.42em] text-ink/70">
        {restaurant.subtitle}
      </span>
    </Link>
  )
}
