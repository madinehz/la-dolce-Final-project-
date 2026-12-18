// ========== Generic field validators ==========

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_PATTERN = /^\+?[\d\s()-]{7,20}$/

export function isEmpty(value) {
  return String(value ?? '').trim() === ''
}

export function isValidEmail(value) {
  return EMAIL_PATTERN.test(String(value).trim())
}

export function isValidPhone(value) {
  return PHONE_PATTERN.test(String(value).trim())
}

export function hasMinLength(value, length) {
  return String(value).trim().length >= length
}
