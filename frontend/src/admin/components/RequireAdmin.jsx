import { Navigate, useLocation } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'
import { useAdminAuth } from '../context/AdminAuthContext'

// ========== Only logged-in admins get past this point ==========
// Everyone else goes to /admin/login, which sends them back here after logging in.

export default function RequireAdmin({ children }) {
  const { status } = useAdminAuth()
  const location = useLocation()

  if (status === 'checking') {
    return (
      <div role="status" className="flex min-h-dvh items-center justify-center gap-3 text-sm text-muted">
        <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
        Checking your session…
      </div>
    )
  }

  if (status !== 'authenticated') {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  }

  return children
}
