import Button from '../../../components/ui/Button'
import Reveal from '../../../components/ui/Reveal'
import Section from '../../../components/ui/Section'
import SectionTitle from '../../../components/ui/SectionTitle'
import FoodCard from '../../../components/menu/FoodCard'
import { menuData } from '../../../data/menuData'

const signatureDishes = menuData.filter((dish) => dish.isSignature)

export default function SignatureDishes() {
  return (
    <Section aria-labelledby="signature-title" spacing="compact" size="wide">
      <Reveal>
        <SectionTitle id="signature-title" title="Our Signature Dishes" subtitle="A journey of flavors" />
      </Reveal>

      {/* ========== Cards: swipe row on phones, grid on larger screens ========== */}
      <ul className="no-scrollbar -mx-5 mt-10 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4 lg:gap-5">
        {signatureDishes.map((dish, index) => (
          <li key={dish.id} className="w-[78%] shrink-0 snap-start sm:w-auto">
            <Reveal delay={index * 100} className="h-full">
              <FoodCard {...dish} />
            </Reveal>
          </li>
        ))}
      </ul>

      <div className="mt-10 flex justify-center">
        <Button to="/menu" withArrow>
          Explore Full Menu
        </Button>
      </div>
    </Section>
  )
}