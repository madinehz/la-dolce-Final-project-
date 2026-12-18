import { apiRequest } from './api'

// ========== Menu API ==========
// GET /api/menu/categories, GET /api/menu, GET /api/menu/items?signature=true
// Backend fields are mapped to the shape the components use: { id, category, name, description, price, image }.

function mapCategory(category) {
  return { id: String(category.id), label: category.name }
}

function mapItem(item) {
  return {
    id: item.id,
    category: String(item.category_id),
    name: item.name,
    description: item.description,
    price: item.price,
    image: item.image_url,
    isSignature: item.is_signature,
  }
}

export async function getMenuCategories() {
  const categories = await apiRequest('/menu/categories')
  return categories.map(mapCategory)
}

export async function getMenuItems() {
  const menu = await apiRequest('/menu')
  return menu.categories.flatMap((category) => category.items.map(mapItem))
}

export async function getSignatureDishes() {
  const items = await apiRequest('/menu/items', { params: { signature: true } })
  return items.map(mapItem)
}
