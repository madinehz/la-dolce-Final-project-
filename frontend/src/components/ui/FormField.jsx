import { cn } from '../../utils/cn'

// ========== Shared wrapper for form inputs ==========
// Boxed style from the design: small label on top, value underneath.

export default function FormField({ id, label, required, error, hint, icon: Icon, trailing, className, children }) {
  return (
    <div className={className}>
      <div
        className={cn(
          'rounded-xl border bg-surface px-4 pt-2.5 pb-2 transition-colors duration-300 focus-within:border-accent',
          error ? 'border-danger/70' : 'border-line',
        )}
      >
        <label htmlFor={id} className="block text-xs font-medium text-ink">
          {label}
          {required && <span className="text-muted" aria-hidden="true"> *</span>}
        </label>

        <div className="relative mt-1 flex items-center gap-2">
          {Icon && <Icon className="size-4 shrink-0 text-muted" aria-hidden="true" />}
          {children}
          {trailing}
        </div>
      </div>

      {error ? (
        <p id={`${id}-error`} className="mt-1.5 px-1 text-xs text-danger">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1.5 px-1 text-xs text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  )
}

export function getDescribedBy(id, error, hint) {
  if (error) return `${id}-error`
  if (hint) return `${id}-hint`
  return undefined
}

export const controlStyles =
  'w-full min-w-0 bg-transparent py-1 text-[0.95rem] text-ink outline-none placeholder:text-muted/60 disabled:cursor-not-allowed disabled:text-muted'
