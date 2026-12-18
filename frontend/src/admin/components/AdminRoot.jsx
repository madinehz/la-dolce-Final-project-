import { Outlet } from 'react-router-dom'
import { AdminAuthProvider } from '../context/AdminAuthContext'
import { ToastProvider } from '../context/ToastContext'

// ========== Wraps every /admin page ==========
// The admin-app class switches off the website's decorative edge shadow (see index.css).

export default function AdminRoot() {
  return (
    <AdminAuthProvider>
      <ToastProvider>
        <div className="admin-app min-h-dvh bg-canvas text-ink">
          <Outlet />
        </div>
      </ToastProvider>
    </AdminAuthProvider>
  )
}
