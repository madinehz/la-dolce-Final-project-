import { apiRequest } from './api'

// ========== Reviews API ==========
// GET /api/reviews — only reviews the admin made visible.

function mapReview(review) {
  return {
    id: review.id,
    name: review.customer_name,
    rating: review.rating,
    text: review.review_text,
    avatar: review.avatar_url,
    date: review.created_at.slice(0, 10),
  }
}

export async function getReviews() {
  const reviews = await apiRequest('/reviews')
  return reviews.map(mapReview)
}
