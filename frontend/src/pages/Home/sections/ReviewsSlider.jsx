import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import Avatar from '../../../components/reviews/Avatar'
import StarRating from '../../../components/reviews/StarRating'
import Section from '../../../components/ui/Section'
import { useAsyncData } from '../../../hooks/useAsyncData'
import { getReviews } from '../../../services/reviewService'
import { cn } from '../../../utils/cn'

function ArrowButton({ direction, onClick, className }) {
  const Icon = direction === 'next' ? ArrowRight : ArrowLeft

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === 'next' ? 'Next review' : 'Previous review'}
      className={cn(
        'flex size-11 shrink-0 items-center justify-center rounded-full text-ink/70 transition-colors duration-300 hover:bg-band hover:text-ink',
        className,
      )}
    >
      <Icon className="size-4" aria-hidden="true" />
    </button>
  )
}

export default function ReviewsSlider() {
  const { data: reviews } = useAsyncData(getReviews)
  const [activeIndex, setActiveIndex] = useState(0)

  if (!reviews?.length) return null

  const review = reviews[activeIndex]
  const showReview = (step) => setActiveIndex((index) => (index + step + reviews.length) % reviews.length)

  return (
    <Section aria-labelledby="reviews-slider-title" spacing="compact">
      <h2 id="reviews-slider-title" className="sr-only">
        What our guests say
      </h2>

      {/* ========== Active review ========== */}
      <div className="flex items-center gap-4">
        <ArrowButton direction="prev" onClick={() => showReview(-1)} className="max-sm:hidden" />

        <figure
          key={review.id}
          aria-live="polite"
          className="flex flex-1 animate-fade-in flex-col items-center gap-6 text-center sm:flex-row sm:gap-8 sm:text-left md:px-10"
        >
          <Avatar src={review.avatar} name={review.name} size="lg" />
          <div>
            <blockquote className="font-serif text-2xl leading-snug italic sm:text-[1.75rem]">“{review.text}”</blockquote>
            <figcaption className="mt-4 flex items-center justify-center gap-3 text-sm sm:justify-start">
              <span>— {review.name}</span>
              <StarRating rating={review.rating} />
            </figcaption>
          </div>
        </figure>

        <ArrowButton direction="next" onClick={() => showReview(1)} className="max-sm:hidden" />
      </div>

      {/* ========== Dots + mobile arrows + link ========== */}
      <div className="mt-8 flex items-center justify-center gap-2">
        <ArrowButton direction="prev" onClick={() => showReview(-1)} className="sm:hidden" />
        {reviews.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveIndex(index)}
            aria-label={`Show review ${index + 1}`}
            aria-current={index === activeIndex}
            className="flex size-6 items-center justify-center"
          >
            <span
              className={cn(
                'h-1.5 rounded-full transition-all duration-500',
                index === activeIndex ? 'w-5 bg-accent' : 'w-1.5 bg-line',
              )}
            />
          </button>
        ))}
        <ArrowButton direction="next" onClick={() => showReview(1)} className="sm:hidden" />
      </div>

      <p className="mt-6 text-center">
        <Link to="/reviews" className="text-sm text-muted underline-offset-4 transition-colors hover:text-ink hover:underline">
          Read all reviews
        </Link>
      </p>
    </Section>
  )
}
