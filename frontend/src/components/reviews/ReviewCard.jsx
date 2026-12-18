import Avatar from './Avatar'
import StarRating from './StarRating'
import { formatShortDate } from '../../utils/format'
import { cn } from '../../utils/cn'

// ========== Single guest review ==========

export default function ReviewCard({ name, text, rating, avatar, date, className }) {
  return (
    <figure className={cn('flex h-full flex-col rounded-2xl border border-line/70 bg-surface p-6 sm:p-7', className)}>
      <StarRating rating={rating} />

      <blockquote className="mt-5 flex-1 font-serif text-xl leading-snug text-ink italic">
        “{text}”
      </blockquote>

      <figcaption className="mt-6 flex items-center gap-3 border-t border-line/70 pt-5">
        <Avatar src={avatar} name={name} />
        <div>
          <p className="text-sm font-medium text-ink">{name}</p>
          {date && (
            <time dateTime={date} className="text-xs text-muted">
              {formatShortDate(date)}
            </time>
          )}
        </div>
      </figcaption>
    </figure>
  )
}
