import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  CalendarDays,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  Star,
  UtensilsCrossed,
  X,
} from 'lucide-react'
import { useAdminAuth } from '../context/AdminAuthContext'
import { useToast } from '../context/ToastContext'
import { getInitials } from '../../utils/format'
import { cn } from '../../utils/cn'

// ========== Navigation items ==========

const NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/reservations', label: 'Reservations', icon: CalendarDays },
  { to: '/admin/menu', label: 'Menu', icon: UtensilsCrossed },
  { to: '/admin/reviews', label: 'Reviews', icon: Star },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
]

// ========== Brand ==========

function Brand({ compact = false }) {
  return (
    <div className="flex items-baseline gap-2">
      <span className="font-serif text-2xl leading-none text-ink">{compact ? 'LD' : 'La Dolce'}</span>
      {!compact && <span className="text-[0.6rem] font-semibold uppercase tracking-[0.3em] text-gold">Admin</span>}
    </div>
  )
}

// ========== Links (sidebar and mobile drawer) ==========
// compact: icons only on tablets, full labels from lg upwards.

function NavLinks({ compact = false, onNavigate }) {
  return (
    <ul className="space-y-1">
      {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
        <li key={to}>
          <NavLink
            to={to}
            onClick={onNavigate}
            title={label}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors duration-200',
                compact && 'max-lg:justify-center max-lg:px-0',
                isActive ? 'bg-accent/15 font-medium text-accent' : 'text-muted hover:bg-surface hover:text-ink',
              )
            }
          >
            <Icon className="size-[1.1rem] shrink-0" aria-hidden="true" />
            <span className={cn(compact && 'max-lg:sr-only')}>{label}</span>
          </NavLink>
        </li>
      ))}
    </ul>
  )
}

// ========== Profile + logout ==========

function ProfileBlock({ compact = false, onLogout, isLoggingOut }) {
  const { admin } = useAdminAuth()

  return (
    <div className="space-y-1 border-t border-line/70 pt-4">
      <div className={cn('flex items-center gap-3 px-2 pb-2', compact && 'max-lg:justify-center max-lg:px-0')}>
        <span
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent/20 text-xs font-semibold text-accent"
          title={admin?.email}
          aria-hidden="true"
        >
          {getInitials(admin?.name)}
        </span>
        <div className={cn('min-w-0', compact && 'max-lg:sr-only')}>
          <p className="truncate text-sm font-medium text-ink">{admin?.name}</p>
          <p className="truncate text-xs text-muted">{admin?.email}</p>
        </div>
      </div>

      <a
        href="/"
        target="_blank"
        rel="noreferrer"
        title="View website"
        className={cn(
          'flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-surface hover:text-ink',
          compact && 'max-lg:justify-center max-lg:px-0',
        )}
      >
        <ExternalLink className="size-[1.1rem] shrink-0" aria-hidden="true" />
        <span className={cn(compact && 'max-lg:sr-only')}>View website</span>
      </a>

      <button
        type="button"
        onClick={onLogout}
        disabled={isLoggingOut}
        title="Log out"
        className={cn(
          'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-danger/10 hover:text-danger disabled:opacity-50',
          compact && 'max-lg:justify-center max-lg:px-0',
        )}
      >
        <LogOut className="size-[1.1rem] shrink-0" aria-hidden="true" />
        <span className={cn(compact && 'max-lg:sr-only')}>{isLoggingOut ? 'Logging out…' : 'Log out'}</span>
      </button>
    </div>
  )
}

// ========== Layout: sidebar + content ==========
// Desktop: full sidebar. Tablet: icon sidebar. Mobile: top bar with a slide-in menu.

export default function AdminLayout() {
  const { logout } = useAdminAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  useEffect(() => {
    setIsDrawerOpen(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  useEffect(() => {
    if (!isDrawerOpen) return undefined
    const closeOnEscape = (event) => event.key === 'Escape' && setIsDrawerOpen(false)
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [isDrawerOpen])

  async function handleLogout() {
    setIsLoggingOut(true)
    await logout()
    toast.success('You have been logged out.')
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="flex min-h-dvh">
      {/* ---------- Sidebar (tablet + desktop) ---------- */}
      <aside className="sticky top-0 hidden h-dvh w-[4.5rem] shrink-0 flex-col border-r border-line/70 bg-canvas-deep px-3 py-6 md:flex lg:w-60 lg:px-4">
        <div className="mb-8 px-2 max-lg:text-center">
          <span className="lg:hidden">
            <Brand compact />
          </span>
          <span className="max-lg:hidden">
            <Brand />
          </span>
        </div>
        <nav aria-label="Admin" className="flex-1">
          <NavLinks compact />
        </nav>
        <ProfileBlock compact onLogout={handleLogout} isLoggingOut={isLoggingOut} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* ---------- Top bar (mobile) ---------- */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line/70 bg-canvas-deep/95 px-4 backdrop-blur md:hidden">
          <Brand />
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            className="rounded-lg p-2 text-ink hover:bg-surface"
            aria-label="Open menu"
            aria-expanded={isDrawerOpen}
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
        </header>

        {/* ---------- Page content ---------- */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>

      {/* ---------- Drawer (mobile) ---------- */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 animate-fade-in bg-black/60" onClick={() => setIsDrawerOpen(false)} aria-hidden="true" />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Admin menu"
            className="absolute inset-y-0 right-0 flex w-72 max-w-[85vw] animate-slide-left flex-col bg-canvas-deep px-4 py-5 shadow-2xl shadow-black/50"
          >
            <div className="mb-6 flex items-center justify-between px-2">
              <Brand />
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="rounded-lg p-2 text-muted hover:text-ink"
                aria-label="Close menu"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            <nav aria-label="Admin" className="flex-1">
              <NavLinks onNavigate={() => setIsDrawerOpen(false)} />
            </nav>
            <ProfileBlock onLogout={handleLogout} isLoggingOut={isLoggingOut} />
          </div>
        </div>
      )}
    </div>
  )
}
