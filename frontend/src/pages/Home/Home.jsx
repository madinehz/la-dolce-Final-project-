import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import HeroSection from './sections/HeroSection'
import SignatureDishes from './sections/SignatureDishes'

export default function Home() {
  useDocumentTitle()

  return (
    <>
      <HeroSection />
      <SignatureDishes />
    </>
  )
}