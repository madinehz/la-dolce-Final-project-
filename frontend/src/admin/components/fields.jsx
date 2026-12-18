import { useId } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '../../utils/cn'

// ========== Compact form fields for the admin panel ==========
// Every field takes a label, an optional hint and an error message from the backend.

const inputStyles =
  'w-full rounded-lg border bg-canvas-deep/60 px-3 py-2 text-sm text-ink outline-none transition-colors duration-200 ' +
  'placeholder:text-muted/50 focus:border-accent disabled:cursor-not-allowed disabled:opacity-60'

function FieldShell({ id, label, hint, error, required, className, children }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-muted">
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-xs text-danger">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1 text-xs text-muted/80">
            {hint}
          </p>
        )
      )}
    </div>
  )
}

function describedBy(id, error, hint) {
  if (error) return `${id}-error`
  if (hint) return `${id}-hint`
  return undefined
}

export function TextField({ label, hint, error, required, className, multiline = false, rows = 4, ...props }) {
  const id = useId()
  const Control = multiline ? 'textarea' : 'input'
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <Control
        id={id}
        rows={multiline ? rows : undefined}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, error, hint)}
        className={cn(inputStyles, multiline && 'resize-y', error ? 'border-danger/70' : 'border-line')}
        {...props}
      />
    </FieldShell>
  )
}

export function SelectField({ label, hint, error, required, options, className, ...props }) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <div className="relative">
        <select
          id={id}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy(id, error, hint)}
          className={cn(inputStyles, 'cursor-pointer appearance-none pr-9', error ? 'border-danger/70' : 'border-line')}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
      </div>
    </FieldShell>
  )
}

// ---------- On/off switch (availability, visibility, closed day) ----------

export function Switch({ checked, onChange, label, description, disabled, name, ariaLabel }) {
  const id = useId()
  return (
    <label htmlFor={id} className={cn('flex items-start gap-3', disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer')}>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input
          id={id}
          name={name}
          type="checkbox"
          role="switch"
          aria-label={ariaLabel}
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          className="peer sr-only"
        />
        <span className="h-5 w-9 rounded-full bg-line transition-colors duration-200 peer-checked:bg-sage/80 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent" />
        <span className="absolute top-0.5 left-0.5 size-4 rounded-full bg-ink shadow transition-transform duration-200 peer-checked:translate-x-4" />
      </span>
      {(label || description) && (
        <span className="text-sm">
          {label && <span className="block text-ink">{label}</span>}
          {description && <span className="block text-xs text-muted">{description}</span>}
        </span>
      )}
    </label>
  )
}

export function FormError({ message }) {
  if (!message) return null
  return (
    <p role="alert" className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
      {message}
    </p>
  )
}
