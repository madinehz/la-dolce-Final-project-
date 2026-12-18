import { adminRequest, apiRequest } from '../api'
import { clearSession, saveSession } from './session'

// ========== Admin authentication API ==========
// POST /api/auth/login, GET /api/auth/me, POST /api/auth/logout

export async function login(email, password) {
  const { access_token: token, expires_in: expiresIn } = await apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
  })
  saveSession(token, expiresIn)
}

export function getCurrentAdmin() {
  return adminRequest('/auth/me')
}

export async function logout() {
  try {
    await adminRequest('/auth/logout', { method: 'POST' })
  } catch {
    // The token may already be expired; logging out locally is enough.
  } finally {
    clearSession()
  }
}
