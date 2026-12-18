import { Leaf, UtensilsCrossed, Users, Wine } from 'lucide-react'
import Reveal from '../../../components/ui/Reveal'
import Section from '../../../components/ui/Section'
import SectionTitle from '../../../components/ui/SectionTitle'
import { philosophyValues } from '../../../data/aboutData'

const icons = {
  leaf: Leaf,
  utensils: UtensilsCrossed,
  wine: Wine,
  users: Users,
}

export default function Philosophy() {
  return (
    <Section aria-labelledby="philosophy-title">
      <Reveal>
        <SectionTitle id="philosophy-title" title="Our Philosophy" />
      </Reveal>

      <ul className="mt-12 grid grid-cols-2 gap-y-10 lg:grid-cols-4 lg:divide-x lg:divide-line">
        {philosophyValues.map((value, index) => {
          const Icon = icons[value.icon]

          return (
            <Reveal as="li" key={value.id} delay={index * 100} className="px-3 text-center sm:px-6">
              <Icon className="mx-auto size-8 text-ink" strokeWidth={1.1} aria-hidden="true" />
              <h3 className="mt-4 font-sans text-sm font-medium tracking-normal">{value.title}</h3>
              <p className="mx-auto mt-2 max-w-[15rem] text-xs leading-relaxed text-muted sm:text-sm">{value.text}</p>
            </Reveal>
          )
        })}
      </ul>
    </Section>
  )
}
