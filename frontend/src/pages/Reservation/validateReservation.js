import { getDateIssue } from '../../utils/reservation'
import { hasMinLength, isEmpty, isValidEmail, isValidPhone } from '../../utils/validators'

const SPECIAL_REQUEST_LIMIT = 300

// ========== Reservation form rules ==========
// timeSlots is the availability list for the selected date (null while loading).
// serverDateIssue is the API's reason when the date has no times (closed, fully booked).

export function validateReservation(values, { rules, timeSlots, serverDateIssue }) {
  const errors = {}
  const guests = Number(values.guests)

  /* ---------- Date ---------- */
  if (isEmpty(values.date)) {
    errors.date = 'Please choose a date.'
  } else {
    const dateIssue = getDateIssue(values.date, rules) || serverDateIssue
    if (dateIssue) errors.date = dateIssue
  }

  /* ---------- Time ---------- */
  if (isEmpty(values.time)) {
    errors.time = 'Please choose a time.'
  } else if (timeSlots) {
    const slot = timeSlots.find((item) => item.time === values.time)
    if (!slot) errors.time = 'This time is not available. Please choose another.'
    else if (slot.remainingSeats < guests) errors.time = `Only ${slot.remainingSeats} seats left at this time.`
  }

  /* ---------- Guests ---------- */
  if (isEmpty(values.guests)) {
    errors.guests = 'Please enter the number of guests.'
  } else if (!Number.isInteger(guests) || guests < rules.minGuests || guests > rules.maxGuests) {
    errors.guests = `Please choose between ${rules.minGuests} and ${rules.maxGuests} guests.`
  }

  /* ---------- Customer information ---------- */
  if (isEmpty(values.fullName)) errors.fullName = 'Please enter your full name.'
  else if (!hasMinLength(values.fullName, 2)) errors.fullName = 'Name looks too short.'

  if (isEmpty(values.email)) errors.email = 'Please enter your email.'
  else if (!isValidEmail(values.email)) errors.email = 'Please enter a valid email address.'

  if (isEmpty(values.phone)) errors.phone = 'Please enter your phone number.'
  else if (!isValidPhone(values.phone)) errors.phone = 'Please enter a valid phone number.'

  /* ---------- Special request ---------- */
  if (values.specialRequest.length > SPECIAL_REQUEST_LIMIT) {
    errors.specialRequest = `Please keep it under ${SPECIAL_REQUEST_LIMIT} characters.`
  }

  return errors
}
