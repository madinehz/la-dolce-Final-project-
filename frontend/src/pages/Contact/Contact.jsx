import BotanicalAccent from '../../components/ui/BotanicalAccent'
import Container from '../../components/ui/Container'
import SectionTitle from '../../components/ui/SectionTitle'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import ContactDetails from './components/ContactDetails'
import ContactForm from './components/ContactForm'
import MapPlaceholder from './components/MapPlaceholder'
import SocialLinks from './components/SocialLinks'

export default function Contact() {
  useDocumentTitle('Contact')

  return (
    <section aria-labelledby="contact-title" className="spotlight relative -mt-20 overflow-hidden pt-28 pb-20 md:pt-34 md:pb-28">
      <BotanicalAccent className="bottom-10 -left-12 size-56 rotate-[200deg] max-lg:hidden" />

      <Container size="wide">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          {/* ========== Contact info ========== */}
          <div className="animate-fade-up">
            <SectionTitle
              id="contact-title"
              as="h1"
              size="lg"
              align="left"
              title="Contact Us"
              subtitle="We’d love to hear from you"
            />

            <div className="mt-10">
              <ContactDetails />
            </div>

            <div className="mt-10">
              <SocialLinks />
            </div>
          </div>

          {/* ========== Map + form ========== */}
          <div className="animate-fade-in space-y-6 [animation-delay:200ms]">
            <MapPlaceholder />
            <ContactForm />
          </div>
        </div>
      </Container>
    </section>
  )
}
