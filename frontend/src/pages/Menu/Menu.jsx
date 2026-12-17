import Container from '../../components/ui/Container'
import MenuGrid from '../../components/menu/MenuGrid'
import PageHeader from '../../components/shared/PageHeader'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { menuCategories, menuData } from '../../data/menuData'

/* ---------- Group dishes under their category ---------- */
const menuSections = menuCategories.map((category) => ({
  ...category,
  items: menuData.filter((item) => item.category === category.id),
}))

export default function Menu() {
  useDocumentTitle('Menu')

  return (
    <>
      <PageHeader title="Our Menu" subtitle="A selection of dishes crafted with passion" />

      {/* ========== Menu sections ========== */}
      <Container className="pt-12 pb-20 md:pt-16 md:pb-28">
        <div className="space-y-16 md:space-y-20">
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