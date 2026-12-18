import FoodCard from './FoodCard'
import { cn } from '../../utils/cn'

// ========== Grid of FoodCards ==========

export default function MenuGrid({ items, className }) {
  return (
    <ul className={cn('grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6', className)}>
      {items.map((item) => (
        <li key={item.id} className="animate-fade-up">
          <FoodCard {...item} />
        </li>
      ))}
    </ul>
  )
}
