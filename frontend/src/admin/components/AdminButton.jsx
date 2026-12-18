import { LoaderCircle } from 'lucide-react'
import { cn } from '../../utils/cn'

// ========== Buttons for the admin panel ==========
// Smaller and squarer than the website buttons. isLoading shows a spinner and blocks double clicks.

const variants = {
  primary: 'bg-accent text-on-accent hover:bg-accent-strong',
  secondary: 'border border-line bg-surface text-ink hover:border-accent/60',
  ghost: 'text-muted hover:bg-surface hover:text-ink',
  danger: 'bg-danger/90 text-canvas-deep hover:bg-danger',
  'danger-ghost': 'text-danger hover:bg-danger/10',
}

const sizes = {
  sm: 'h-8 gap-1.5 px-3 text-xs',
  md: 'h-10 gap-2 px-4 text-sm',
  icon: 'size-9',
}

export default function AdminButton({
  variant = 'secondary',
  size = 'md',
  icon: Icon,
  isLoading = false,
  className,
  children,
  disabled,
  ...props
}) {
  return (
    <button
      type="button"
      disabled={disabled || isLoading}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-lg font-medium whitespace-nowrap transition-colors duration-200',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {isLoading ? (
        <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        Icon && <Icon className="size-4" aria-hidden="true" />
      )}
      {children}
    </button>
  )
}
