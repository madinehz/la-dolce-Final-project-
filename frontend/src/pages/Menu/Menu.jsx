import { useMemo } from 'react'
import CategoryFilter from '../../components/ui/CategoryFilter'
import Container from '../../components/ui/Container'
import MenuGrid from '../../components/menu/MenuGrid'
import PageHeader from '../../components/shared/PageHeader'
import { ALL_CATEGORY, useCategoryFilter } from '../../hooks/useCategoryFilter'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { menuCategories, menuData } from '../../data/menuData'

export default function Menu() {
  useDocumentTitle('Menu')

  const { activeCategory, setActiveCategory, filteredItems } = useCategoryFilter(menuData)

  /* ---------- Group visible dishes under their category ---------- */
  const menuSections = useMemo(
    () =>
      menuCategories
        .filter((category) => activeCategory === ALL_CATEGORY || category.id === activeCategory)
        .map((category) => ({
          ...category,
          items: filteredItems.filter((item) => item.category === category.id),
        }))
        .filter((section) => section.items.length > 0),
    [filteredItems, activeCategory],
  )

  return (
    <>
      <PageHeader title="Our Menu" subtitle="A selection of dishes crafted with passion" />

      {/* ========== Sticky category filter ========== */}
      <div className="sticky top-16 z-30 border-b border-line/60 bg-canvas/95 py-3">
        <Container>
          <CategoryFilter
            label="Filter menu by category"
            categories={menuCategories}
            activeCategory={activeCategory}
            onChange={setActiveCategory}
          />
        </Container>
      </div>

      {/* ========== Menu sections ========== */}
      <Container className="pt-12 pb-20 md:pt-16 md:pb-28">
        <div key={activeCategory} className="space-y-16 md:space-y-20">
          {menuSections.map((section) => (
            <section key={section.id} aria-labelledby={`menu-${section.id}`}>
              <div className="mb-7 flex items-center gap-5">
                <h2 id={`menu-${section.id}`} className="text-3xl sm:text-4xl">
                  {section.label}
                </h2>
                <span className="h-px flex-1 bg-line" aria-hidden="true" />
                <span className="text-xs text-muted">
                  {section.items.length} {section.items.length === 1 ? 'dish' : 'dishes'}
                </span>
              </div>

              <MenuGrid items={section.items} />
            </section>
          ))}
        </div>
      </Container>
    </>
  )
}