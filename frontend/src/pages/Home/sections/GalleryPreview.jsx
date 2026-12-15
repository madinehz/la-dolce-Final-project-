import Button from '../../../components/ui/Button'
import Reveal from '../../../components/ui/Reveal'
import Section from '../../../components/ui/Section'
import SectionTitle from '../../../components/ui/SectionTitle'
import GalleryGrid from '../../../components/gallery/GalleryGrid'
import { galleryData } from '../../../data/galleryData'

// Fixed tile pattern so the preview always forms a clean, gap-free block
const PREVIEW_LAYOUT = ['large', 'square', 'tall', 'square', 'wide', 'wide']

const previewImages = galleryData
  .slice(0, PREVIEW_LAYOUT.length)
  .map((image, index) => ({ ...image, layout: PREVIEW_LAYOUT[index] }))

export default function GalleryPreview() {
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

      <Reveal delay={100}>
        <GalleryGrid images={previewImages} className="mt-10" />
      </Reveal>

      <Button to="/gallery" variant="outline" withArrow fullWidth className="mt-8 md:hidden">
        View Gallery
      </Button>
    </Section>
  )
}