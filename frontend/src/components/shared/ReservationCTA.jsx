import Button from '../ui/Button'
import Container from '../ui/Container'
import Reveal from '../ui/Reveal'
import BotanicalAccent from '../ui/BotanicalAccent'

// ========== "Reserve a Table" band shown at the end of pages ==========

export default function ReservationCTA({
  eyebrow = 'Ready for an unforgettable experience?',
  title = 'Reserve a Table',
  text = 'Book your table today and enjoy a memorable evening of food, wine and good company.',
}) {
  return (
    <section aria-labelledby="reservation-cta-title" className="band-shadow relative overflow-hidden bg-band bg-[radial-gradient(ellipse_60%_80%_at_50%_50%,rgb(255_240_210/0.05),transparent_70%)] py-16 md:py-20">
      <BotanicalAccent className="-bottom-10 -left-6 size-48 rotate-[200deg]" />
      <BotanicalAccent variant="sprout" className="-top-8 right-[18%] size-40 -rotate-12 max-md:hidden" />

      <Container size="wide">
        <Reveal className="relative flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <p className="eyebrow mb-4">{eyebrow}</p>
            <h2 id="reservation-cta-title" className="text-4xl leading-tight sm:text-5xl">
              {title}
            </h2>
            <p className="mt-3 text-muted">{text}</p>
          </div>

          <Button to="/reservation" size="lg" withArrow className="max-sm:w-full">
            Reserve a Table
          </Button>
        </Reveal>
      </Container>
    </section>
  )
}
