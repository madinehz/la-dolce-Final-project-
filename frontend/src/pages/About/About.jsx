import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import AboutHero from './sections/AboutHero'

export default function About() {
  useDocumentTitle('About')

  return (
    <>
      <AboutHero />
    </>
  )
}