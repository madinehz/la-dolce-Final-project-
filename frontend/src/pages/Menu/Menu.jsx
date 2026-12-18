import { useMemo, useRef } from 'react'
import CategoryFilter from '../../components/ui/CategoryFilter'
import Container from '../../components/ui/Container'
import StatusMessage from '../../components/ui/StatusMessage'
import MenuGrid from '../../components/menu/MenuGrid'
import PageHeader from '../../components/shared/PageHeader'
import ReservationCTA from '../../components/shared/ReservationCTA'
import { useAsyncData } from '../../hooks/useAsyncData'
import { ALL_CATEGORY, useCategoryFilter } from '../../hooks/useCategoryFilter'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { getMenuCategories, getMenuItems } from '../../services/menuService'

export default function Menu() {
  useDocumentTitle('Menu')

  const { data: items, isLoading, error } = useAsyncData(getMenuItems)
  const { data: categories } = useAsyncData(getMenuCategories)
  const { activeCategory, setActiveCategory, filteredItems } = useCategoryFilter(items)
  const listTopRef = useRef(null)

  /* ---------- A new category starts from its first dish ---------- */
  // The filter bar is sticky, so it can be clicked far down the page. If the list is already
  // scrolled past the filter's own place, scroll back so the chosen category is seen from the top.
  function handleCategoryChange(categoryId) {
    setActiveCategory(categoryId)
    const anchor = listTopRef.current
    if (!anchor) return
    const navbarHeight = 64 // sticky navbar height once the page is scrolled (h-16)
    const top = anchor.getBoundingClientRect().top + window.scrollY - navbarHeight
    if (window.scrollY > top + 1) {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' })
    }
  }

  /* ---------- Group visible dishes under their category ---------- */
  const menuSections = useMemo(() => {
    if (!categories) return []

    return categories
      .filter((category) => activeCategory === ALL_CATEGORY || category.id === activeCategory)
      .map((category) => ({
        ...category,
        items: filteredItems.filter((item) => item.category === category.id),
      }))
      .filter((section) => section.items.length > 0)
  }, [categories, filteredItems, activeCategory])

  return (
    <>
      <PageHeader title="Our Menu" subtitle="A selection of dishes crafted with passion" />

      {/* ========== Sticky category filter ========== */}
      <div ref={listTopRef} aria-hidden="true" />
      {categories && (
        <div className="sticky top-16 z-30 border-b border-line/60 bg-canvas/95 py-3">
          <Container>
            <CategoryFilter
              label="Filter menu by category"
              categories={categories}
              activeCategory={activeCategory}
              onChange={handleCategoryChange}
            />
          </Container>
        </div>
      )}

      {/* ========== Menu sections ========== */}
      <Container className="pt-12 pb-20 md:pt-16 md:pb-28">
        <StatusMessage isLoading={isLoading} error={error} isEmpty={items && menuSections.length === 0} />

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

        {menuSections.length > 0 && (
          <p className="mt-16 text-center text-xs text-muted">
            Please let our team know about any allergies or dietary requirements. All prices include VAT.
          </p>
        )}
      </Container>

      <ReservationCTA eyebrow="Hungry already?" text="Save your table and let us take care of the rest." />
    </>
  )
}
