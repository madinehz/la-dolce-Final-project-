import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '../../utils/cn'

const baseStyles =
  'group inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap ' +
  'transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 ' +
  'focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-60'

const variants = {
  primary: 'bg-accent text-on-accent hover:bg-accent-strong',
  outline: 'border border-ink/70 text-ink hover:bg-ink hover:text-on-accent',
  light: 'bg-canvas text-ink hover:bg-surface',
}

const sizes = {
  sm: 'h-9 px-4 text-xs',
  md: 'h-11 px-6 text-sm',
  lg: 'h-13 px-8 text-sm',
}

export default function Button({
  to,
  href,
  variant = 'primary',
  size = 'md',
  withArrow = false,
  fullWidth = false,
  className,
  children,
  ...props
}) {
  const classes = cn(baseStyles, variants[variant], sizes[size], fullWidth && 'w-full', className)

  const content = (
    <>
      {children}
      {withArrow && (
        <ArrowRight
          className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      )}
    </>
  )

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    )
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {content}
      </a>
    )
  }

  return (
    <button type="button" className={classes} {...props}>
      {content}
    </button>
  )
}
