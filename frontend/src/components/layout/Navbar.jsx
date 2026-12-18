import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import Container from '../ui/Container'
import Button from '../ui/Button'
import Logo from '../ui/Logo'
import MobileMenu from './MobileMenu'
import { mainLinks } from '../../data/navigation'
import { cn } from '../../utils/cn'

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { pathname } = useLocation()

  /* ---------- Shrink + border once the page scrolls ---------- */
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  /* ---------- Close the mobile menu on page change ---------- */
  useEffect(() => {
    setIsMenuOpen(false)
  }, [pathname])

  /* ---------- Lock scroll + close with Escape while menu is open ---------- */
  useEffect(() => {
    if (!isMenuOpen) return

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsMenuOpen(false)
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isMenuOpen])

  const isSolid = isScrolled || isMenuOpen

  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-500',
        isSolid ? 'border-line/60 bg-canvas shadow-[0_12px_30px_-14px_rgb(0_0_0/0.7)]' : 'border-transparent bg-canvas/0',
      )}
    >
      <Container
        size="wide"
        className={cn('flex items-center justify-between transition-[height] duration-500', isScrolled ? 'h-16' : 'h-20')}
      >
        <Logo />

        {/* ========== Desktop links ========== */}
        <nav aria-label="Main navigation" className="hidden lg:block">
          <ul className="flex items-center gap-7">
            {mainLinks.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    cn(
                      'relative py-1 text-[0.8rem] text-ink/80 transition-colors duration-300 hover:text-ink',
                      'after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-ink',
                      'after:transition-transform after:duration-500',
                      isActive ? 'text-ink after:scale-x-100' : 'after:scale-x-0 hover:after:scale-x-100',
                    )
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* ========== CTA + mobile toggle ========== */}
        <div className="flex items-center gap-2">
          <Button to="/reservation" size="sm" withArrow className="max-sm:hidden">
            Reserve a Table
          </Button>

          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            className="-mr-2 flex size-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-band lg:hidden"
          >
            {isMenuOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </Container>

      {isMenuOpen && <MobileMenu id="mobile-menu" onClose={() => setIsMenuOpen(false)} />}
    </header>
  )
}
