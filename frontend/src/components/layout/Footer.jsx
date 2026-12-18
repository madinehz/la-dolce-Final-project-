import { Link } from 'react-router-dom'
import Container from '../ui/Container'
import Logo from '../ui/Logo'
import { footerLinks, legalLinks } from '../../data/navigation'
import { useRestaurant } from '../../context/RestaurantContext'

function FooterHeading({ children }) {
  return <h2 className="mb-4 font-sans text-sm font-medium tracking-normal text-ink">{children}</h2>
}

export default function Footer() {
  const restaurant = useRestaurant()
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

          {/* ========== Quick links ========== */}
          <nav aria-label="Footer navigation">
            <FooterHeading>Quick Links</FooterHeading>
            <ul className="space-y-2.5">
              {footerLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-muted transition-colors hover:text-ink">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* ========== Contact ========== */}
          <div>
            <FooterHeading>Contact</FooterHeading>
            <address className="space-y-2.5 text-muted not-italic">
              <p>{restaurant.address.street}</p>
              <p>
                <a href={restaurant.phone.href} className="transition-colors hover:text-ink">
                  {restaurant.phone.display}
                </a>
              </p>
              <p>
                <a href={`mailto:${restaurant.email}`} className="transition-colors hover:text-ink">
                  {restaurant.email}
                </a>
              </p>
            </address>
          </div>

          {/* ========== Opening hours ========== */}
          <div>
            <FooterHeading>Opening Hours</FooterHeading>
            <dl className="space-y-2.5 text-muted">
              {restaurant.openingHours.map((row) => (
                <div key={row.days} className="flex gap-2">
                  <dt>{row.days}:</dt>
                  <dd>{row.hours}</dd>
                </div>
              ))}
            </dl>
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
