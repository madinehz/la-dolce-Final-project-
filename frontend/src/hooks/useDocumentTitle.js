import { useEffect } from 'react'
import { restaurantInfo } from '../data/restaurantInfo'

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} — ${restaurantInfo.name}` : `${restaurantInfo.name} — Restaurant`
  }, [title])
}
