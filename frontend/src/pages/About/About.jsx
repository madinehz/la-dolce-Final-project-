import ReservationCTA from '../../components/shared/ReservationCTA'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import AboutHero from './sections/AboutHero'
import StoryNarrative from './sections/StoryNarrative'
import Philosophy from './sections/Philosophy'
import ChefSection from './sections/ChefSection'
import Atmosphere from './sections/Atmosphere'

export default function About() {
  useDocumentTitle('About')

  return (
    <>
      <AboutHero />
      <StoryNarrative />
      <Philosophy />
      <ChefSection />
      <Atmosphere />
      <ReservationCTA />
    </>
  )
}
