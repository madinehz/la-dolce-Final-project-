import { Star } from 'lucide-react'
import { cn } from '../../utils/cn'

export default function StarRating({ rating, max = 5, size = 'sm', className }) {
  const iconSize = size === 'lg' ? 'size-5' : 'size-3.5'

  return (
    <div className={cn('flex items-center gap-0.5', className)} role="img" aria-label={`Rated ${rating} out of ${max}`}>
      {Array.from({ length: max }, (_, index) => (
        <Star
          key={index}
          aria-hidden="true"
          strokeWidth={1.5}
          className={cn(iconSize, index < Math.round(rating) ? 'fill-gold text-gold' : 'text-line')}
        />
      ))}
    </div>
  )
}
