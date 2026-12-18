import Button from '../../../components/ui/Button'
import ImageCard from '../../../components/ui/ImageCard'
import Reveal from '../../../components/ui/Reveal'
import Section from '../../../components/ui/Section'
import SectionTitle from '../../../components/ui/SectionTitle'
import { chef } from '../../../data/aboutData'

export default function ChefSection() {
  return (
    <Section aria-labelledby="chef-title" size="wide" className="pt-0 md:pt-0">
      <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
        {/* ========== Chef image ========== */}
        <Reveal>
          <ImageCard src={chef.image} alt={`${chef.name} plating a dish`} className="photo-shadow aspect-[4/3]" />
        </Reveal>

        {/* ========== Chef bio ========== */}
        <Reveal delay={150}>
          <SectionTitle id="chef-title" align="left" eyebrow={chef.role} title="Our Chef" />
          <p className="mt-3 font-serif text-xl text-ink/80 italic">{chef.name}</p>

          <div className="mt-6 max-w-md space-y-4 leading-relaxed text-muted">
            {chef.bio.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <Button to="/gallery" variant="outline" withArrow className="mt-8">
            Learn More
          </Button>
        </Reveal>
      </div>
    </Section>
  )
}
