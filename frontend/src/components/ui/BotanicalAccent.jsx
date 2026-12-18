import { Leaf, Sprout } from 'lucide-react'
import { cn } from '../../utils/cn'

// ========== Subtle decorative leaf behind content ==========

const icons = {
  leaf: Leaf,
  sprout: Sprout,
}

export default function BotanicalAccent({ variant = 'leaf', className }) {
  const Icon = icons[variant]

  return (
    <Icon
      aria-hidden="true"
      strokeWidth={0.6}
      className={cn('pointer-events-none absolute text-accent/15 select-none', className)}
    />
  )
}
