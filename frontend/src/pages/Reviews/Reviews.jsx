import Container from '../../components/ui/Container'
import Reveal from '../../components/ui/Reveal'
import ReviewCard from '../../components/reviews/ReviewCard'
import StarRating from '../../components/reviews/StarRating'
import PageHeader from '../../components/shared/PageHeader'
import ReservationCTA from '../../components/shared/ReservationCTA'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { reviewsData as reviews } from '../../data/reviewsData'

function getAverageRating(list) {
  const total = list.reduce((sum, review) => sum + review.rating, 0)
  return Math.round((total / list.length) * 10) / 10
}

const averageRating = getAverageRating(reviews)

export default function Reviews() {
  useDocumentTitle('Reviews')

  return (
    <>
      <PageHeader title="Guest Reviews" subtitle="Kind words from the people who dine with us">
        {/* ========== Rating summary ========== */}
        <div className="flex flex-col items-center gap-2">
          <p className="font-serif text-5xl leading-none">{averageRating.toFixed(1)}</p>
          <StarRating rating={averageRating} size="lg" />
          <p className="text-xs text-muted">Based on {reviews.length} reviews</p>
        </div>
      </PageHeader>

      {/* ========== Review cards ========== */}
      <Container size="wide" className="pb-20 md:pb-28">
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {reviews.map((review, index) => (
            <Reveal as="li" key={review.id} delay={(index % 3) * 100}>
              <ReviewCard {...review} />
            </Reveal>
          ))}
        </ul>
      </Container>

      <ReservationCTA eyebrow="Your table is waiting" text="Join our guests for an evening worth writing about." />
    </>
  )
}