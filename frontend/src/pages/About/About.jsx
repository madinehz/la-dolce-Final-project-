import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import AboutHero from './sections/AboutHero'
import StoryNarrative from './sections/StoryNarrative'
import Philosophy from './sections/Philosophy'

export default function About() {
  useDocumentTitle('About')

  return (
    <>
      <AboutHero />
      <StoryNarrative />
      <Philosophy />
    </>
  )
}