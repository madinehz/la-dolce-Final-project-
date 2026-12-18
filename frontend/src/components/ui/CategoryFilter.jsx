import { ALL_CATEGORY } from '../../hooks/useCategoryFilter'
import { cn } from '../../utils/cn'

// ========== Pill-shaped category tabs ==========
// Scrolls horizontally on small screens, centered on larger ones.

export default function CategoryFilter({ categories, activeCategory, onChange, showAll = true, label, className }) {
  const options = showAll ? [{ id: ALL_CATEGORY, label: 'All' }, ...categories] : categories

  return (
    <div
      role="group"
      aria-label={label}
      className={cn('no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0', className)}
    >
      {options.map((category) => {
        const isActive = category.id === activeCategory

        return (
          <button
            key={category.id}
            type="button"
            onClick={() => onChange(category.id)}
            aria-pressed={isActive}
            className={cn(
              'h-10 shrink-0 rounded-full px-5 text-sm transition-colors duration-300',
              isActive ? 'bg-accent text-on-accent' : 'text-ink/80 hover:bg-band hover:text-ink',
            )}
          >
            {category.label}
          </button>
        )
      })}
    </div>
  )
}
