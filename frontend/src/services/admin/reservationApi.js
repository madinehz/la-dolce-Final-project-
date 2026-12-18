import { adminRequest } from '../api'

// ========== Admin reservations API ==========
// GET  /api/admin/reservations  (date, date_from, date_to, status, search, page, page_size)
// GET  /api/admin/reservations/{id}
// POST /api/admin/reservations/{id}/confirm | cancel | complete | no-show

export const PAGE_SIZE = 20

export function listReservations({ date, dateFrom, dateTo, status, search, page = 1, pageSize = PAGE_SIZE }) {
  return adminRequest('/admin/reservations', {
    params: { date, date_from: dateFrom, date_to: dateTo, status, search, page, page_size: pageSize },
  })
}

// The API lists oldest first. For "past" reservations we want the most recent first,
// so we read the pages from the end and reverse each one.
export async function listReservationsNewestFirst(filters) {
  const { total } = await listReservations({ ...filters, page: 1, pageSize: 1 })
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const page = Math.min(filters.page ?? 1, pageCount)

  const result = await listReservations({ ...filters, page: pageCount - page + 1 })
  return { ...result, items: [...result.items].reverse(), page }
}

export function getReservation(id) {
  return adminRequest(`/admin/reservations/${id}`)
}

const ACTION_PATHS = {
  confirm: 'confirm',
  cancel: 'cancel',
  complete: 'complete',
  noShow: 'no-show',
}

export function changeReservationStatus(id, action) {
  return adminRequest(`/admin/reservations/${id}/${ACTION_PATHS[action]}`, { method: 'POST' })
}
