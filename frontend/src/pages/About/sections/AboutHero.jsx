import BotanicalAccent from '../../../components/ui/BotanicalAccent'
import Container from '../../../components/ui/Container'
import ImageCard from '../../../components/ui/ImageCard'
import { images } from '../../../data/images'
import { useRestaurant } from '../../../context/RestaurantContext'

export default function AboutHero() {
  const restaurant = useRestaurant()
  return (
    <section aria-labelledby="about-title" className="spotlight relative -mt-20 overflow-hidden pt-26 pb-16 md:pt-30 md:pb-24">
      <BotanicalAccent className="top-24 -left-14 size-52 -rotate-12 max-lg:hidden" />

      <Container size="wide">
        <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          {/* ========== Intro text ========== */}
          <div className="animate-fade-up">
            <p className="eyebrow mb-5">About {restaurant.name}</p>
            <h1 id="about-title" className="text-6xl leading-none sm:text-7xl">
              Our Story
            </h1>
            <p className="mt-3 font-serif text-2xl text-ink/80 italic">A journey of flavors</p>

            <div className="mt-8 max-w-md space-y-5 leading-relaxed text-muted">
              <p>
                At {restaurant.name}, we believe in the power of good food to bring people together. Our
                restaurant is a place where flavor, ambiance, and hospitality meet.
              </p>
              <p>
                Founded with a passion for exceptional cuisine, we combine the finest ingredients with a warm and
                elegant atmosphere.
              </p>
            </div>
          </div>

          {/* ========== Image ========== */}
          <div className="animate-fade-in [animation-delay:250ms]">
            <ImageCard
              src={images.terrace}
              alt="Bright dining room with tall windows and set tables"
              priority
              zoom={false}
              rounded="rounded-[1.75rem]"
              className="photo-shadow aspect-[4/3] lg:aspect-[5/4]"
            />
          </div>
        </div>
      </Container>
    </section>
  )
}
