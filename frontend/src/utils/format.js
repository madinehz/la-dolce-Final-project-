import { restaurantInfo } from '../data/restaurantInfo'

// ========== Price ==========

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: restaurantInfo.currency,
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

export function formatPrice(value) {
  return priceFormatter.format(value)
}

// ========== Text ==========

export function getInitials(name = '') {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}