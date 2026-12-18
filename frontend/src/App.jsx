import { Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Home from './pages/Home/Home'
import About from './pages/About/About'
import Menu from './pages/Menu/Menu'
import Gallery from './pages/Gallery/Gallery'
import Reviews from './pages/Reviews/Reviews'
import Reservation from './pages/Reservation/Reservation'
import Contact from './pages/Contact/Contact'
import NotFound from './pages/NotFound/NotFound'
import AdminRoot from './admin/components/AdminRoot'
import AdminLayout from './admin/components/AdminLayout'
import RequireAdmin from './admin/components/RequireAdmin'
import AdminLogin from './admin/pages/Login'
import AdminDashboard from './admin/pages/Dashboard/Dashboard'
import AdminReservations from './admin/pages/Reservations/Reservations'
import AdminMenu from './admin/pages/MenuManager/MenuManager'
import AdminReviews from './admin/pages/Reviews/Reviews'
import AdminMessages from './admin/pages/Messages/Messages'
import AdminSettings from './admin/pages/Settings/Settings'

export default function App() {
  return (
    <Routes>
      {/* ========== Public website ========== */}
      <Route element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="menu" element={<Menu />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="reviews" element={<Reviews />} />
        <Route path="reservation" element={<Reservation />} />
        <Route path="contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* ========== Admin panel ========== */}
      <Route path="/admin" element={<AdminRoot />}>
        <Route path="login" element={<AdminLogin />} />
        <Route
          element={
            <RequireAdmin>
              <AdminLayout />
            </RequireAdmin>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="reservations" element={<AdminReservations />} />
          <Route path="menu" element={<AdminMenu />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route path="messages" element={<AdminMessages />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
        </Route>
      </Route>
    </Routes>
  )
}
