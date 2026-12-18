import { galleryCategories, galleryData } from '../data/galleryData'
import { mockRequest } from './mockRequest'

// ========== Gallery (local data) ==========
// The backend has no gallery endpoint yet, so photos still come from data/galleryData.js.

export function getGalleryImages() {
  return mockRequest(galleryData, 0)
}

export function getGalleryCategories() {
  return mockRequest(galleryCategories, 0)
}
