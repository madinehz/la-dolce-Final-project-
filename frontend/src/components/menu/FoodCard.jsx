import ImageCard from '../ui/ImageCard'
import { formatPrice } from '../../utils/format'
import { cn } from '../../utils/cn'

// ========== Dish card: image, name, price, description ==========

export default function FoodCard({ name, description, price, image, className }) {
  return (
    <article
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-xl border border-line/70 bg-surface',
        'shadow-[0_14px_30px_-20px_rgb(0_0_0/0.6)] transition-shadow duration-500 hover:shadow-[0_26px_50px_-24px_rgb(0_0_0/0.85)]',
        className,
      )}
    >
      <ImageCard src={image} alt={name} rounded="rounded-none" className="aspect-[4/3]" />

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="font-sans text-[0.95rem] font-medium tracking-normal text-ink">{name}</h3>
          <p className="shrink-0 font-semibold text-gold">{formatPrice(price)}</p>
        </div>

        <p className="mt-2 text-[0.8rem] leading-relaxed text-muted">{description}</p>
      </div>
    </article>
  )
}
