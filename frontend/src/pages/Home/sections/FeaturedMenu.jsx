import CategoryFilter from '../../../components/ui/CategoryFilter'
import Reveal from '../../../components/ui/Reveal'
import Section from '../../../components/ui/Section'
import SectionTitle from '../../../components/ui/SectionTitle'
import MenuGrid from '../../../components/menu/MenuGrid'
import { useCategoryFilter } from '../../../hooks/useCategoryFilter'
import { menuCategories, menuData } from '../../../data/menuData'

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
    </Section>
  )
}