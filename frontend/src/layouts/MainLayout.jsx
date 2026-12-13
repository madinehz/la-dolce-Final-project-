import { Outlet } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'

// ========== Page shell: navbar and page content ==========

export default function MainLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />

      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  )
}