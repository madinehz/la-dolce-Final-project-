import Container from '../ui/Container'
import Logo from '../ui/Logo'
import { legalLinks } from '../../data/navigation'
import { restaurantInfo as restaurant } from '../../data/restaurantInfo'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="band-shadow bg-canvas-deep text-sm">
      <Container size="wide" className="py-14 md:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr_1.2fr]">
          {/* ========== Brand ========== */}
          <div>
            <Logo />
            <p className="mt-4 text-muted">{restaurant.slogan}</p>
          </div>
        </div>

        {/* ========== Bottom bar ========== */}
        <div className="mt-12 flex flex-col gap-4 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {restaurant.name}. All rights reserved.
          </p>
          <ul className="flex items-center gap-4">
            {legalLinks.map((link, index) => (
              <li key={link.label} className="flex items-center gap-4">
                {index > 0 && <span className="h-3 w-px bg-line" aria-hidden="true" />}
                <a href={link.href} className="transition-colors hover:text-ink">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </footer>
  )
}