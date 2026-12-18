import Container from '../ui/Container'
import SectionTitle from '../ui/SectionTitle'
import BotanicalAccent from '../ui/BotanicalAccent'

// ========== Centered title at the top of inner pages ==========

export default function PageHeader({ eyebrow, title, subtitle, children }) {
  return (
    <header className="spotlight relative -mt-20 overflow-hidden pt-30 pb-10 md:pt-36 md:pb-14">
      <BotanicalAccent className="-top-6 -left-10 size-44 -rotate-12 md:size-60" />
      <BotanicalAccent variant="sprout" className="top-8 -right-8 size-36 rotate-12 md:size-48" />

      <Container className="relative animate-fade-up">
        <SectionTitle as="h1" size="lg" eyebrow={eyebrow} title={title} subtitle={subtitle} />
        {children && <div className="mt-8">{children}</div>}
      </Container>
    </header>
  )
}
