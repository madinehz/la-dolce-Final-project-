// ========== Reservation business rules (mock) ==========
// These will come from the backend later. The UI only reads from this object.

export const reservationRules = {
  // Weekday index follows JS Date: 0 = Sunday ... 6 = Saturday
  openingHours: {
    0: { open: '12:00', close: '22:00' },
    1: { open: '12:00', close: '22:00' },
    2: { open: '12:00', close: '22:00' },
    3: { open: '12:00', close: '22:00' },
    4: { open: '12:00', close: '22:00' },
    5: { open: '12:00', close: '24:00' },
    6: { open: '12:00', close: '24:00' },
  },

  slotIntervalMinutes: 30,
  lastSeatingBeforeCloseMinutes: 90,
  reservationDurationMinutes: 120,
  minNoticeMinutes: 60,

  minGuests: 1,
  maxGuests: 10,
  maxCapacityPerSlot: 40,

  advanceBookingDays: 60,
  closedDates: ['2026-12-25', '2026-12-31', '2027-01-01'],

  largeGroupThreshold: 7,
  cancellationWindowHours: 24,

  statuses: {
    confirmed: 'Confirmed',
    pending: 'Pending',
    cancelled: 'Cancelled',
  },
}
