import Button from '../../../components/ui/Button'
import Container from '../../../components/ui/Container'
import ImageCard from '../../../components/ui/ImageCard'
import { images } from '../../../data/images'
import { restaurantInfo as restaurant } from '../../../data/restaurantInfo'

export default function HeroSection() {
  return (
    <section aria-labelledby="hero-title" className="spotlight -mt-20 pt-24 pb-12 md:pt-28 md:pb-16">
      <Container size="wide">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-8">
          {/* ========== Headline + buttons ========== */}
          <div className="animate-fade-up">
            <p className="eyebrow mb-5">{restaurant.tagline}</p>

            <h1 id="hero-title" className="text-[3.5rem] leading-[0.95] sm:text-7xl xl:text-[5.75rem]">
              A Taste
              <br />
              of Elegance
            </h1>

            <p className="mt-6 max-w-sm leading-relaxed text-muted">
              Exceptional food, unforgettable atmosphere, and a dining experience like no other.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-3 sm:flex">
              <Button to="/menu" withArrow>
                View Menu
              </Button>
              <Button to="/reservation" variant="outline">
                Reserve a Table
              </Button>
            </div>
          </div>

          {/* ========== Hero image ========== */}
          <div className="animate-fade-in [animation-delay:250ms]">
            <ImageCard
              src={images.heroDish}
              alt="Beef tenderloin with glazed vegetables, our signature dish"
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