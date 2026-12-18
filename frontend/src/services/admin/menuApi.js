import { adminRequest } from '../api'

// ========== Admin menu API ==========
// /api/admin/menu/categories and /api/admin/menu/items (including unavailable items)

export function listCategories() {
  return adminRequest('/admin/menu/categories')
}

export function createCategory(category) {
  return adminRequest('/admin/menu/categories', { method: 'POST', body: category })
}

export function updateCategory(id, changes) {
  return adminRequest(`/admin/menu/categories/${id}`, { method: 'PATCH', body: changes })
}

export function deleteCategory(id) {
  return adminRequest(`/admin/menu/categories/${id}`, { method: 'DELETE' })
}

export function listMenuItems() {
  return adminRequest('/admin/menu/items')
}

export function createMenuItem(item) {
  return adminRequest('/admin/menu/items', { method: 'POST', body: item })
}

export function updateMenuItem(id, changes) {
  return adminRequest(`/admin/menu/items/${id}`, { method: 'PATCH', body: changes })
}

export function setMenuItemAvailability(id, isAvailable) {
  return adminRequest(`/admin/menu/items/${id}/availability`, { method: 'PATCH', body: { is_available: isAvailable } })
}

export function deleteMenuItem(id) {
  return adminRequest(`/admin/menu/items/${id}`, { method: 'DELETE' })
}
