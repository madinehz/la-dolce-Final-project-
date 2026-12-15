import Button from '../../../components/ui/Button'
import CategoryFilter from '../../../components/ui/CategoryFilter'
import ImageCard from '../../../components/ui/ImageCard'
import Reveal from '../../../components/ui/Reveal'
import Section from '../../../components/ui/Section'
import SectionTitle from '../../../components/ui/SectionTitle'
import MenuGrid from '../../../components/menu/MenuGrid'
import { useCategoryFilter } from '../../../hooks/useCategoryFilter'
import { menuCategories, menuData } from '../../../data/menuData'
import { images } from '../../../data/images'

const PREVIEW_LIMIT = 6

export default function FeaturedMenu() {
  const { activeCategory, setActiveCategory, filteredItems } = useCategoryFilter(menuData)
  const previewItems = filteredItems.slice(0, PREVIEW_LIMIT)

  return (
    <Section aria-labelledby="featured-menu-title" size="wide">
      <Reveal>
        <SectionTitle id="featured-menu-title" title="Our Menu" subtitle="A selection of dishes crafted with passion" />
      </Reveal>

      {/* ========== Category filter ========== */}
      <CategoryFilter
        label="Filter menu by category"
        categories={menuCategories}
        activeCategory={activeCategory}
        onChange={setActiveCategory}
        className="mt-8"
      />

      {/* ========== Dishes ========== */}
      <MenuGrid key={activeCategory} items={previewItems} className="mt-10" />

      {/* ========== Full menu banner ========== */}
      <Reveal className="mt-14 grid overflow-hidden rounded-3xl bg-band md:grid-cols-2">
        <div className="flex flex-col justify-center p-8 sm:p-12">
          <h3 className="text-3xl leading-tight sm:text-4xl">
            Discover the full menu
            <br />
            and more delicious options
          </h3>
          <Button to="/menu" withArrow className="mt-8 self-start">
            View Full Menu
          </Button>
        </div>

        <ImageCard
          src={images.trufflePasta}
          alt="Fresh truffle pasta"
          rounded="rounded-none"
          className="aspect-[16/10] md:aspect-auto md:h-full md:min-h-72"
        />
      </Reveal>
    </Section>
  )
}