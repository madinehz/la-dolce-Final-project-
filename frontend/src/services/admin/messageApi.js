import { adminRequest } from '../api'

// ========== Admin contact messages API ==========
// /api/admin/contact — inbox, newest first

export const PAGE_SIZE = 20

export function listMessages({ unreadOnly = false, page = 1 } = {}) {
  return adminRequest('/admin/contact', {
    params: { is_read: unreadOnly ? false : undefined, page, page_size: PAGE_SIZE },
  })
}

export function setMessageRead(id, isRead) {
  return adminRequest(`/admin/contact/${id}/read`, { method: 'PATCH', body: { is_read: isRead } })
}

export function deleteMessage(id) {
  return adminRequest(`/admin/contact/${id}`, { method: 'DELETE' })
}
