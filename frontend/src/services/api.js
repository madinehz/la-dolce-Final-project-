import { clearSession, getSessionToken } from './admin/session'

// ========== HTTP client for the La Dolce API ==========
// Every service file talks to the backend through apiRequest / adminRequest — no fetch() in components.
// The base URL comes from VITE_API_URL (see .env).

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/+$/, '')

const NETWORK_ERROR = 'We could not reach the server. Please check your connection and try again.'
const UNKNOWN_ERROR = 'Something went wrong. Please try again.'
const SESSION_EXPIRED = 'Your session has expired. Please log in again.'

export class ApiError extends Error {
  constructor(message, status, fieldErrors = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

function buildUrl(path, params) {
  const query = new URLSearchParams(
    Object.entries(params ?? {}).filter(([, value]) => value !== undefined && value !== null && value !== ''),
  ).toString()
  return `${API_URL}${path}${query ? `?${query}` : ''}`
}

export async function apiRequest(path, { method = 'GET', body, params, token } = {}) {
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(buildUrl(path, params), {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(NETWORK_ERROR, 0)
  }

  if (response.status === 204) return null

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new ApiError(data?.detail || UNKNOWN_ERROR, response.status, data?.errors ?? [])
  }
  return data
}

// ========== Admin requests (Bearer token) ==========
// Adds the saved token. On 401 the session is cleared and the admin panel is told to show the login page.

let handleUnauthorized = () => {}

export function setUnauthorizedHandler(handler) {
  handleUnauthorized = handler
}

export async function adminRequest(path, options = {}) {
  const token = getSessionToken()
  if (!token) {
    handleUnauthorized()
    throw new ApiError(SESSION_EXPIRED, 401)
  }

  try {
    return await apiRequest(path, { ...options, token })
  } catch (error) {
    if (error.status === 401) {
      clearSession()
      handleUnauthorized()
      throw new ApiError(SESSION_EXPIRED, 401)
    }
    throw error
  }
}
