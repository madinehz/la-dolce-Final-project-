import { restaurantInfo } from '../data/restaurantInfo'
import { parseISODate } from './date'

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

// ========== Dates ==========

export function formatLongDate(isoDate) {
  return parseISODate(isoDate).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

export function formatShortDate(isoDate) {
  return parseISODate(isoDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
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
