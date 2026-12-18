import { Clock, MapPin, Phone } from 'lucide-react'
import Button from '../../../components/ui/Button'
import Container from '../../../components/ui/Container'
import ImageCard from '../../../components/ui/ImageCard'
import { images } from '../../../data/images'
import { useRestaurant } from '../../../context/RestaurantContext'

function getQuickInfo(restaurant) {
  return [
    {
      icon: Clock,
      label: 'Opening Hours',
      value: restaurant.openingHoursSummary,
    },
    {
      icon: MapPin,
      label: 'Our Location',
      value: restaurant.address.street,
      href: restaurant.address.mapUrl,
    },
    {
      icon: Phone,
      label: 'Call Us',
      value: restaurant.phone.display,
      href: restaurant.phone.href,
    },
  ]
}

export default function HeroSection() {
  const restaurant = useRestaurant()
  const quickInfo = getQuickInfo(restaurant)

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

        {/* ========== Hours / location / phone ========== */}
        <dl className="mt-10 grid divide-y divide-line border-y border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:border-y-0 md:mt-14">
          {quickInfo.map(({ icon: Icon, label, value, href }) => (
            <div key={label} className="flex items-center gap-4 py-4 sm:justify-center sm:px-4 sm:py-1">
              <Icon className="size-6 shrink-0 text-ink" strokeWidth={1.3} aria-hidden="true" />
              <div>
                <dt className="text-xs font-medium text-ink">{label}</dt>
                <dd className="mt-0.5 text-xs text-muted">
                  {href ? (
                    <a href={href} className="transition-colors hover:text-ink">
                      {value}
                    </a>
                  ) : (
                    value
                  )}
                </dd>
              </div>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  )
}
