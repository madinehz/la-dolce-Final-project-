import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import HeroSection from './sections/HeroSection'
import SignatureDishes from './sections/SignatureDishes'
import StorySection from './sections/StorySection'
import FeaturedMenu from './sections/FeaturedMenu'

export default function Home() {
  useDocumentTitle()

  return (
    <>
      <HeroSection />
      <SignatureDishes />
      <StorySection />
      <FeaturedMenu />
    </>
  )
}