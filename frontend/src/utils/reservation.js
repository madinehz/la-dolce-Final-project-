import { addDays, parseISODate, toISODate } from './date'

// ========== Booking window ==========

export function getBookingWindow(rules) {
  const today = new Date()
  return {
    minDate: toISODate(today),
    maxDate: toISODate(addDays(today, rules.advanceBookingDays)),
  }
}

// ========== Quick date checks (before asking the server) ==========
// Returns a readable message when the date can't be booked, otherwise null.
// Closed dates and full days are reported by the availability API.

export function getDateIssue(isoDate, rules) {
  if (!isoDate) return null

  const { minDate, maxDate } = getBookingWindow(rules)

  if (isoDate < minDate) return 'Please choose a date in the future.'
  if (isoDate > maxDate) return `Reservations open up to ${rules.advanceBookingDays} days in advance.`
  if (rules.closedDates.includes(isoDate)) return 'We are closed on this date. Please choose another day.'

  const weekday = parseISODate(isoDate).getDay()
  if (!rules.openingHours[weekday]) return 'We are closed on this day of the week.'

  return null
}
