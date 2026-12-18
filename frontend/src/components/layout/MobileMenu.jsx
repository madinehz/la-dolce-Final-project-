import { NavLink } from 'react-router-dom'
import { CalendarDays, House, Images, Info, Mail, MapPin, Phone, Star, UtensilsCrossed, X } from 'lucide-react'
import Button from '../ui/Button'
import Logo from '../ui/Logo'
import { mainLinks } from '../../data/navigation'
import { useRestaurant } from '../../context/RestaurantContext'
import { cn } from '../../utils/cn'

// One icon per page (same style as the admin panel's menu)
const ICONS = {
  '/': House,
  '/about': Info,
  '/menu': UtensilsCrossed,
  '/gallery': Images,
  '/reviews': Star,
  '/reservation': CalendarDays,
  '/contact': Mail,
}

// ========== Slide-in menu for phones & tablets ==========
// A panel from the right over a dark backdrop. Tapping the backdrop, the X or a link closes it;
// Escape and the scroll lock are handled by the Navbar.

export default function MobileMenu({ id, onClose }) {
  const restaurant = useRestaurant()

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 animate-fade-in bg-black/60" onClick={onClose} aria-hidden="true" />

      <div
        id={id}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        className="absolute inset-y-0 right-0 flex w-80 max-w-[85vw] animate-slide-left flex-col overflow-y-auto bg-canvas-deep px-4 pt-5 pb-6 shadow-2xl shadow-black/50"
      >
        {/* ---------- Brand + close ---------- */}
        <div className="mb-8 flex items-center justify-between px-2">
          <Logo onClick={onClose} />
          <button
            type="button"
            onClick={onClose}
            autoFocus
            className="rounded-lg p-2 text-muted transition-colors hover:text-ink"
            aria-label="Close menu"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        {/* ---------- Links ---------- */}
        <nav aria-label="Mobile navigation" className="flex-1">
          <ul className="space-y-1">
            {mainLinks.map((link) => {
              const Icon = ICONS[link.to]
              return (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    end={link.to === '/'}
                    onClick={onClose}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 rounded-lg px-3 py-3 text-[0.95rem] transition-colors duration-200',
                        isActive ? 'bg-accent/15 font-medium text-accent' : 'text-muted hover:bg-surface hover:text-ink',
                      )
                    }
                  >
                    {Icon && <Icon className="size-[1.15rem] shrink-0" aria-hidden="true" />}
                    <span>{link.label}</span>
                  </NavLink>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* ---------- Contact + reservation ---------- */}
        <div className="mt-8 space-y-1 border-t border-line/70 pt-4">
          <a
            href={restaurant.phone.href}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-surface hover:text-ink"
          >
            <Phone className="size-[1.1rem] shrink-0" aria-hidden="true" />
            {restaurant.phone.display}
          </a>
          <p className="flex items-start gap-3 px-3 py-2 text-sm text-muted">
            <MapPin className="mt-0.5 size-[1.1rem] shrink-0" aria-hidden="true" />
            {restaurant.address.full}
          </p>
          <div className="px-1 pt-3">
            <Button to="/reservation" onClick={onClose} withArrow fullWidth>
              Reserve a Table
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
