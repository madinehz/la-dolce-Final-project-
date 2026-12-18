import Reveal from '../../../components/ui/Reveal'
import Section from '../../../components/ui/Section'
import { storyMilestones } from '../../../data/aboutData'

export default function StoryNarrative() {
  return (
    <Section aria-labelledby="story-narrative-title" tone="muted" size="narrow">
      {/* ========== Story text ========== */}
      <Reveal className="text-center">
        <p className="eyebrow mb-5">How it began</p>
        <h2 id="story-narrative-title" className="text-3xl leading-snug sm:text-4xl">
          “A small kitchen, a handful of family recipes and a simple wish — to cook food people remember.”
        </h2>
        <p className="mx-auto mt-6 max-w-xl leading-relaxed text-muted">
          What started as a twelve-table trattoria has grown into a home for long dinners, celebrations and quiet
          evenings. The recipes have evolved, but the idea hasn’t: honest ingredients, cooked with care and served
          with warmth.
        </p>
      </Reveal>

      {/* ========== Milestones ========== */}
      <ol className="mt-14 grid gap-8 sm:grid-cols-3">
        {storyMilestones.map((milestone, index) => (
          <Reveal as="li" key={milestone.year} delay={index * 120} className="border-t border-line pt-5">
            <p className="font-serif text-3xl text-accent">{milestone.year}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">{milestone.text}</p>
          </Reveal>
        ))}
      </ol>
    </Section>
  )
}
