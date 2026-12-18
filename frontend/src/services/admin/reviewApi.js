import { adminRequest } from '../api'

// ========== Admin reviews API ==========
// /api/admin/reviews — every review, visible or hidden, newest first

export const PAGE_SIZE = 20

export function listReviews(page = 1) {
  return adminRequest('/admin/reviews', { params: { page, page_size: PAGE_SIZE } })
}

export function createReview(review) {
  return adminRequest('/admin/reviews', { method: 'POST', body: review })
}

export function updateReview(id, changes) {
  return adminRequest(`/admin/reviews/${id}`, { method: 'PATCH', body: changes })
}

export function setReviewVisibility(id, isVisible) {
  return adminRequest(`/admin/reviews/${id}/visibility`, { method: 'PATCH', body: { is_visible: isVisible } })
}

export function deleteReview(id) {
  return adminRequest(`/admin/reviews/${id}`, { method: 'DELETE' })
}
