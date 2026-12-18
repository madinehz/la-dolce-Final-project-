import { apiRequest } from './api'
import { getSettings } from './settingsService'

// ========== Reservation API ==========
//   GET  /api/settings                                  (booking rules)
//   GET  /api/reservations/availability?date=&guests=
//   POST /api/reservations

const STATUS_LABELS = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  cancelled: 'Cancelled',
  completed: 'Completed',
  no_show: 'No show',
}

export async function getReservationRules() {
  const settings = await getSettings()
  return { ...settings.reservationRules, statuses: STATUS_LABELS }
}

// ---------- Availability ----------
// Asks for the smallest party so every slot with free seats comes back;
// the form then hides slots that are too small for the chosen number of guests.

export async function getAvailability(date, minGuests = 1) {
  const data = await apiRequest('/reservations/availability', { params: { date, guests: minGuests } })
  return {
    slots: data.slots.map((slot) => ({ time: slot.time, remainingSeats: slot.remaining_seats })),
    reason: data.reason,
  }
}

// ---------- Create ----------

export async function createReservation(details) {
  const reservation = await apiRequest('/reservations', {
    method: 'POST',
    body: {
      customer_name: details.fullName,
      email: details.email,
      phone: details.phone,
      reservation_date: details.date,
      reservation_time: details.time,
      guests: details.guests,
      special_request: details.specialRequest || null,
    },
  })

  return {
    id: reservation.reference,
    fullName: reservation.customer_name,
    email: details.email,
    date: reservation.reservation_date,
    time: reservation.reservation_time,
    guests: reservation.guests,
    specialRequest: reservation.special_request,
    status: reservation.status,
    durationMinutes: reservation.duration_minutes,
  }
}
