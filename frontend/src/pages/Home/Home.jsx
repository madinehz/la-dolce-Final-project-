import ReservationCTA from '../../components/shared/ReservationCTA'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import HeroSection from './sections/HeroSection'
import SignatureDishes from './sections/SignatureDishes'
import StorySection from './sections/StorySection'
import FeaturedMenu from './sections/FeaturedMenu'
import GalleryPreview from './sections/GalleryPreview'
import ReviewsSlider from './sections/ReviewsSlider'

export default function Home() {
  useDocumentTitle()

  return (
    <>
      <HeroSection />
      <SignatureDishes />
      <StorySection />
      <FeaturedMenu />
      <GalleryPreview />
      <ReviewsSlider />
      <ReservationCTA />
    </>
  )
}
