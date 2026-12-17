import CategoryFilter from '../../components/ui/CategoryFilter'
import Container from '../../components/ui/Container'
import GalleryGrid from '../../components/gallery/GalleryGrid'
import PageHeader from '../../components/shared/PageHeader'
import ReservationCTA from '../../components/shared/ReservationCTA'
import { useCategoryFilter } from '../../hooks/useCategoryFilter'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { galleryCategories, galleryData } from '../../data/galleryData'

export default function Gallery() {
  useDocumentTitle('Gallery')

  const { activeCategory, setActiveCategory, filteredItems } = useCategoryFilter(galleryData)

  return (
    <>
      <PageHeader title="Gallery" subtitle="Moments from our kitchen, our dining room and the evenings in between">
        <CategoryFilter
          label="Filter gallery"
          categories={galleryCategories}
          activeCategory={activeCategory}
          onChange={setActiveCategory}
        />
      </PageHeader>

      {/* ========== Image grid ========== */}
      <Container size="wide" className="pb-20 md:pb-28">
        <GalleryGrid key={activeCategory} images={filteredItems} showCaptions />
      </Container>

      <ReservationCTA eyebrow="See it for yourself" />
    </>
  )
}