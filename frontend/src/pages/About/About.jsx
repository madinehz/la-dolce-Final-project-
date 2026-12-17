import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import AboutHero from './sections/AboutHero'
import StoryNarrative from './sections/StoryNarrative'

export default function About() {
  useDocumentTitle('About')

  return (
    <>
      <AboutHero />
      <StoryNarrative />
    </>
  )
}