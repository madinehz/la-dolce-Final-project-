import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { setUnauthorizedHandler } from '../../services/api'
import { getCurrentAdmin, login as loginRequest, logout as logoutRequest } from '../../services/admin/authApi'
import { getSessionToken } from '../../services/admin/session'

// ========== Who is logged in to the admin panel ==========
// status: 'checking' (reading a saved session) | 'authenticated' | 'anonymous'
// sessionExpired tells the login page to explain why the user was sent back.

const AdminAuthContext = createContext(null)

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null)
  const [status, setStatus] = useState('checking')
  const [sessionExpired, setSessionExpired] = useState(false)

  /* ---------- Any 401 from an admin request ends the session ---------- */
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setAdmin(null)
      setStatus('anonymous')
      setSessionExpired(true)
    })
    return () => setUnauthorizedHandler(() => {})
  }, [])

  /* ---------- Restore a saved session on page load ---------- */
  useEffect(() => {
    if (!getSessionToken()) {
      setStatus('anonymous')
      return
    }
    getCurrentAdmin()
      .then((profile) => {
        setAdmin(profile)
        setStatus('authenticated')
      })
      .catch(() => setStatus('anonymous'))
  }, [])

  /* ---------- Actions ---------- */
  const login = useCallback(async (email, password) => {
    await loginRequest(email, password)
    const profile = await getCurrentAdmin()
    setAdmin(profile)
    setSessionExpired(false)
    setStatus('authenticated')
  }, [])

  const logout = useCallback(async () => {
    await logoutRequest()
    setAdmin(null)
    setSessionExpired(false)
    setStatus('anonymous')
  }, [])

  const value = useMemo(
    () => ({ admin, status, sessionExpired, login, logout }),
    [admin, status, sessionExpired, login, logout],
  )

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}

export function useAdminAuth() {
  return useContext(AdminAuthContext)
}
