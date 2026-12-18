import Button from '../../../components/ui/Button'
import Reveal from '../../../components/ui/Reveal'
import Section from '../../../components/ui/Section'
import SectionTitle from '../../../components/ui/SectionTitle'
import StatusMessage from '../../../components/ui/StatusMessage'
import FoodCard from '../../../components/menu/FoodCard'
import { useAsyncData } from '../../../hooks/useAsyncData'
import { getSignatureDishes } from '../../../services/menuService'

export default function SignatureDishes() {
  const { data: dishes, isLoading, error } = useAsyncData(getSignatureDishes)

  return (
    <Section aria-labelledby="signature-title" spacing="compact" size="wide">
      <Reveal>
        <SectionTitle id="signature-title" title="Our Signature Dishes" subtitle="A journey of flavors" />
      </Reveal>

      <StatusMessage isLoading={isLoading} error={error} />

      {/* ========== Cards: swipe row on phones, grid on larger screens ========== */}
      {dishes && (
        <ul className="no-scrollbar -mx-5 mt-10 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4 lg:gap-5">
          {dishes.map((dish, index) => (
            <li key={dish.id} className="w-[78%] shrink-0 snap-start sm:w-auto">
              <Reveal delay={index * 100} className="h-full">
                <FoodCard {...dish} />
              </Reveal>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-10 flex justify-center">
        <Button to="/menu" withArrow>
          Explore Full Menu
        </Button>
      </div>
    </Section>
  )
}
