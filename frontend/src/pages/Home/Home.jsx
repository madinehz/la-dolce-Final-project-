import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import HeroSection from './sections/HeroSection'

export default function Home() {
  useDocumentTitle()

  return (
    <>
      <HeroSection />
    </>
  )
}