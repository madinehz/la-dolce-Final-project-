import CategoryFilter from '../../components/ui/CategoryFilter'
import Container from '../../components/ui/Container'
import StatusMessage from '../../components/ui/StatusMessage'
import GalleryGrid from '../../components/gallery/GalleryGrid'
import PageHeader from '../../components/shared/PageHeader'
import ReservationCTA from '../../components/shared/ReservationCTA'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useCategoryFilter } from '../../hooks/useCategoryFilter'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { getGalleryCategories, getGalleryImages } from '../../services/galleryService'

export default function Gallery() {
  useDocumentTitle('Gallery')

  const { data: galleryImages, isLoading, error } = useAsyncData(getGalleryImages)
  const { data: categories } = useAsyncData(getGalleryCategories)
  const { activeCategory, setActiveCategory, filteredItems } = useCategoryFilter(galleryImages)

  return (
    <>
      <PageHeader title="Gallery" subtitle="Moments from our kitchen, our dining room and the evenings in between">
        {categories && (
          <CategoryFilter
            label="Filter gallery"
            categories={categories}
            activeCategory={activeCategory}
            onChange={setActiveCategory}
          />
        )}
      </PageHeader>

      {/* ========== Image grid ========== */}
      <Container size="wide" className="pb-20 md:pb-28">
        <StatusMessage isLoading={isLoading} error={error} isEmpty={galleryImages && filteredItems.length === 0} />
        {filteredItems.length > 0 && <GalleryGrid key={activeCategory} images={filteredItems} showCaptions />}
      </Container>

      <ReservationCTA eyebrow="See it for yourself" />
    </>
  )
}
