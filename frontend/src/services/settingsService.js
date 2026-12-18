import { apiRequest } from './api'
import { groupOpeningHours, openingHoursByWeekday, summarizeOpeningHours } from '../utils/openingHours'

// ========== Restaurant settings API ==========
// GET /api/settings — contact details, opening hours and booking limits.

let settingsRequest = null

function toPhoneLink(phone) {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}

function mapSettings(data) {
  return {
    name: data.restaurant_name,
    description: data.description,
    email: data.email,
    address: {
      full: data.address,
      street: data.address.split(',')[0].trim(),
    },
    phone: {
      display: data.phone,
      href: toPhoneLink(data.phone),
    },
    openingHours: groupOpeningHours(data.opening_hours),
    openingHoursSummary: summarizeOpeningHours(data.opening_hours),

    reservationRules: {
      openingHours: openingHoursByWeekday(data.opening_hours),
      minGuests: data.minimum_guests,
      maxGuests: data.maximum_guests,
      advanceBookingDays: data.maximum_advance_days,
      minNoticeMinutes: data.minimum_advance_minutes,
      reservationDurationMinutes: data.reservation_duration_minutes,
      cancellationWindowHours: data.cancellation_deadline_minutes / 60,
      closedDates: [],
    },
  }
}

// One request per page load, shared by every component that needs settings.
export function getSettings() {
  if (!settingsRequest) {
    settingsRequest = apiRequest('/settings')
      .then(mapSettings)
      .catch((error) => {
        settingsRequest = null
        throw error
      })
  }
  return settingsRequest
}
