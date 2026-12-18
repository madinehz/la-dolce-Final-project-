import Button from '../../../components/ui/Button'
import Reveal from '../../../components/ui/Reveal'
import Section from '../../../components/ui/Section'
import SectionTitle from '../../../components/ui/SectionTitle'
import StatusMessage from '../../../components/ui/StatusMessage'
import GalleryGrid from '../../../components/gallery/GalleryGrid'
import { useAsyncData } from '../../../hooks/useAsyncData'
import { getGalleryImages } from '../../../services/galleryService'

// Fixed tile pattern so the preview always forms a clean, gap-free block.
const PREVIEW_LAYOUT = ['large', 'square', 'tall', 'square', 'wide', 'wide']

export default function GalleryPreview() {
  const { data: galleryImages, isLoading, error } = useAsyncData(getGalleryImages)

  const previewImages = (galleryImages ?? [])
    .slice(0, PREVIEW_LAYOUT.length)
    .map((image, index) => ({ ...image, layout: PREVIEW_LAYOUT[index] }))

  return (
    <Section aria-labelledby="gallery-preview-title" tone="muted" size="wide">
      <Reveal className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
        <SectionTitle
          id="gallery-preview-title"
          align="left"
          eyebrow="Gallery"
          title="Moments at La Dolce"
          subtitle="A glimpse into our kitchen, our dining room and the evenings we share."
        />
        <Button to="/gallery" variant="outline" withArrow className="max-md:hidden">
          View Gallery
        </Button>
      </Reveal>

      <StatusMessage isLoading={isLoading} error={error} />

      {previewImages.length > 0 && (
        <Reveal delay={100}>
          <GalleryGrid images={previewImages} className="mt-10" />
        </Reveal>
      )}

      <Button to="/gallery" variant="outline" withArrow fullWidth className="mt-8 md:hidden">
        View Gallery
      </Button>
    </Section>
  )
}
