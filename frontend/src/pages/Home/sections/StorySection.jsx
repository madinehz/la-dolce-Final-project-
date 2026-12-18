import BotanicalAccent from '../../../components/ui/BotanicalAccent'
import Button from '../../../components/ui/Button'
import ImageCard from '../../../components/ui/ImageCard'
import Reveal from '../../../components/ui/Reveal'
import Section from '../../../components/ui/Section'
import SectionTitle from '../../../components/ui/SectionTitle'
import { images } from '../../../data/images'
import { useRestaurant } from '../../../context/RestaurantContext'

export default function StorySection() {
  const restaurant = useRestaurant()
  return (
    <Section aria-labelledby="story-title" size="wide">
      <BotanicalAccent className="-right-12 bottom-6 size-64 -rotate-[30deg] max-md:hidden" />

      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
        {/* ========== Image ========== */}
        <Reveal>
          <ImageCard
            src={images.diningRoom}
            alt="La Dolce dining room with warm lights and white linen tables"
            className="photo-shadow aspect-[4/3]"
          />
        </Reveal>

        {/* ========== Text ========== */}
        <Reveal delay={150} className="relative">
          <SectionTitle id="story-title" align="left" eyebrow={`Since ${restaurant.foundedYear}`} title="Our Story" />

          <p className="mt-6 max-w-md leading-relaxed text-muted">
            We believe in the power of good food to bring people together. Our restaurant is a place where flavor,
            ambiance, and hospitality meet.
          </p>

          <Button to="/about" variant="outline" withArrow className="mt-8">
            Learn More
          </Button>
        </Reveal>
      </div>
    </Section>
  )
}
