// ========== Site navigation ==========

export const mainLinks = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Menu', to: '/menu' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Reviews', to: '/reviews' },
  { label: 'Reservation', to: '/reservation' },
  { label: 'Contact', to: '/contact' },
]

export const footerLinks = mainLinks.filter((link) =>
  ['/', '/about', '/menu', '/gallery'].includes(link.to),
)

export const legalLinks = [
  { label: 'Privacy Policy', href: '#' },
  { label: 'Terms of Service', href: '#' },
]
