import { Facebook, Instagram, Linkedin, Youtube } from 'lucide-react'
import { restaurantInfo } from '../../../data/restaurantInfo'

const icons = {
  facebook: Facebook,
  instagram: Instagram,
  youtube: Youtube,
  linkedin: Linkedin,
}

export default function SocialLinks() {
  return (
    <ul className="flex gap-3" aria-label="Social media">
      {restaurantInfo.socials.map((social) => {
        const Icon = icons[social.id]

        return (
          <li key={social.id}>
            <a
              href={social.href}
              target="_blank"
              rel="noreferrer"
              aria-label={social.label}
              className="flex size-11 items-center justify-center rounded-full border border-ink/40 text-ink transition-colors duration-300 hover:border-accent hover:bg-accent hover:text-on-accent"
            >
              <Icon className="size-4" strokeWidth={1.6} aria-hidden="true" />
            </a>
          </li>
        )
      })}
    </ul>
  )
}
