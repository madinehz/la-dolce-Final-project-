// ========== Admin session (access token) ==========
// Kept in sessionStorage: survives a page refresh, disappears when the browser tab is closed.
// The token expires on the server too; the saved expiry just lets us skip requests we know will fail.

const STORAGE_KEY = 'ladolce.admin.session'

function readSession() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY))
  } catch {
    return null
  }
}

export function saveSession(token, expiresInSeconds) {
  const session = { token, expiresAt: Date.now() + expiresInSeconds * 1000 }
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session))
}

export function getSessionToken() {
  const session = readSession()
  if (!session?.token) return null
  if (session.expiresAt <= Date.now()) {
    clearSession()
    return null
  }
  return session.token
}

export function clearSession() {
  sessionStorage.removeItem(STORAGE_KEY)
}
