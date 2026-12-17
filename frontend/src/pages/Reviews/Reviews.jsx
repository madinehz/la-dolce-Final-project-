import Container from '../../components/ui/Container'
import Reveal from '../../components/ui/Reveal'
import ReviewCard from '../../components/reviews/ReviewCard'
import PageHeader from '../../components/shared/PageHeader'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { reviewsData as reviews } from '../../data/reviewsData'

export default function Reviews() {
  useDocumentTitle('Reviews')

  return (
    <>
      <PageHeader title="Guest Reviews" subtitle="Kind words from the people who dine with us" />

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
    </>
  )
}