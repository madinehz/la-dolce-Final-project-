import { NavLink } from 'react-router-dom'
import Container from '../ui/Container'
import Button from '../ui/Button'
import Logo from '../ui/Logo'
import { mainLinks } from '../../data/navigation'
import { cn } from '../../utils/cn'

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-line/60 bg-canvas">
      <Container size="wide" className="flex h-20 items-center justify-between">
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

        {/* ========== Reservation button ========== */}
        <Button to="/reservation" size="sm" withArrow className="max-sm:hidden">
          Reserve a Table
        </Button>
      </Container>
    </header>
  )
}