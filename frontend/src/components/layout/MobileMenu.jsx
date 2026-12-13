import { NavLink } from 'react-router-dom'
import { X } from 'lucide-react'
import Logo from '../ui/Logo'
import { mainLinks } from '../../data/navigation'
import { cn } from '../../utils/cn'

// ========== Slide-in menu for phones & tablets ==========

export default function MobileMenu({ id, onClose }) {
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
            {mainLinks.map((link) => (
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
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  )
}