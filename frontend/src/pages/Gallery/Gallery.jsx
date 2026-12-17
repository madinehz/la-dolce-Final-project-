import Container from '../../components/ui/Container'
import GalleryGrid from '../../components/gallery/GalleryGrid'
import PageHeader from '../../components/shared/PageHeader'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { galleryData } from '../../data/galleryData'

export default function Gallery() {
  useDocumentTitle('Gallery')

  return (
    <>
      <PageHeader title="Gallery" subtitle="Moments from our kitchen, our dining room and the evenings in between" />

      {/* ========== Image grid ========== */}
      <Container size="wide" className="pb-20 md:pb-28">
        <GalleryGrid images={galleryData} showCaptions />
      </Container>
    </>
  )
}