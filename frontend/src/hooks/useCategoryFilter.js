import { useMemo, useState } from 'react'

export const ALL_CATEGORY = 'all'

// ========== Filter a list by its "category" field ==========

export function useCategoryFilter(items, initialCategory = ALL_CATEGORY) {
  const [activeCategory, setActiveCategory] = useState(initialCategory)

  const filteredItems = useMemo(() => {
    const list = items ?? []
    if (activeCategory === ALL_CATEGORY) return list
    return list.filter((item) => item.category === activeCategory)
  }, [items, activeCategory])

  return { activeCategory, setActiveCategory, filteredItems }
}
