import ImageCard from '../../../components/ui/ImageCard'
import Reveal from '../../../components/ui/Reveal'
import Section from '../../../components/ui/Section'
import SectionTitle from '../../../components/ui/SectionTitle'
import { atmosphereHighlights } from '../../../data/aboutData'

export default function Atmosphere() {
  return (
    <Section aria-labelledby="atmosphere-title" tone="muted" size="wide">
      <Reveal>
        <SectionTitle
          id="atmosphere-title"
          eyebrow="The Atmosphere"
          title="A room made for long evenings"
          subtitle="Every corner of La Dolce is designed to feel calm, warm and quietly elegant."
        />
      </Reveal>

      <ul className="mt-12 grid gap-8 md:grid-cols-3 md:gap-6">
        {atmosphereHighlights.map((place, index) => (
          <Reveal as="li" key={place.id} delay={index * 120}>
            <ImageCard src={place.image} alt={place.title} className="aspect-[4/5] max-md:aspect-[4/3]" />
            <h3 className="mt-5 text-2xl">{place.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{place.text}</p>
          </Reveal>
        ))}
      </ul>
    </Section>
  )
}
