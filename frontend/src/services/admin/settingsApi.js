import { adminRequest } from '../api'

// ========== Admin settings & closed dates API ==========
// GET/PATCH /api/admin/settings, GET/POST/DELETE /api/admin/closed-dates

export function getSettings() {
  return adminRequest('/admin/settings')
}

export function updateSettings(changes) {
  return adminRequest('/admin/settings', { method: 'PATCH', body: changes })
}

export function listClosedDates(dateFrom) {
  return adminRequest('/admin/closed-dates', { params: { date_from: dateFrom } })
}

export function addClosedDate(date, reason) {
  return adminRequest('/admin/closed-dates', { method: 'POST', body: { date, reason: reason || null } })
}

export function deleteClosedDate(id) {
  return adminRequest(`/admin/closed-dates/${id}`, { method: 'DELETE' })
}
