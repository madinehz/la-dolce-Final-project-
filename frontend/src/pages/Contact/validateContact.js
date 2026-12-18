import { hasMinLength, isEmpty, isValidEmail } from '../../utils/validators'

// ========== Contact form rules ==========

export function validateContact(values) {
  const errors = {}

  if (isEmpty(values.name)) errors.name = 'Please enter your name.'
  else if (!hasMinLength(values.name, 2)) errors.name = 'Name looks too short.'

  if (isEmpty(values.email)) errors.email = 'Please enter your email.'
  else if (!isValidEmail(values.email)) errors.email = 'Please enter a valid email address.'

  if (isEmpty(values.message)) errors.message = 'Please write a message.'
  else if (!hasMinLength(values.message, 10)) errors.message = 'Your message should be at least 10 characters.'

  return errors
}
