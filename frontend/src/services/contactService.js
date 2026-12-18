import { apiRequest } from './api'

// ========== Contact API ==========
// POST /api/contact

export function sendContactMessage({ name, email, message }) {
  return apiRequest('/contact', { method: 'POST', body: { name, email, message } })
}
