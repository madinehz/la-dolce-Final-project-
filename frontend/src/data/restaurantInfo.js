// ========== Restaurant details ==========
// Name, contact info, opening hours and social links used across the site.

export const restaurantInfo = {
  name: 'La Dolce',
  subtitle: 'Restaurant',
  slogan: 'Good Food. Good Mood.',
  tagline: 'Modern Italian Kitchen · Istanbul',
  foundedYear: 2014,
  currency: 'USD',

  address: {
    street: '123 Gourmet St.',
    city: 'Istanbul',
    full: '123 Gourmet St., Istanbul',
    mapUrl: 'https://maps.google.com/?q=Istanbul',
  },

  phone: {
    display: '+90 212 123 4567',
    href: 'tel:+902121234567',
  },

  email: 'hello@ladolce.com',

  openingHoursSummary: 'Daily from 12:00',
  openingHours: [
    { days: 'Mon – Thu', hours: '12:00 – 22:00' },
    { days: 'Fri – Sat', hours: '12:00 – 00:00' },
    { days: 'Sun', hours: '12:00 – 22:00' },
  ],

  socials: [
    { id: 'facebook', label: 'Facebook', href: 'https://facebook.com' },
    { id: 'instagram', label: 'Instagram', href: 'https://instagram.com' },
    { id: 'youtube', label: 'YouTube', href: 'https://youtube.com' },
    { id: 'linkedin', label: 'LinkedIn', href: 'https://linkedin.com' },
  ],
}
