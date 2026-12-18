import { useId } from 'react'
import { Minus, Plus, Users } from 'lucide-react'
import FormField, { getDescribedBy } from '../../../components/ui/FormField'

const stepButtonStyles =
  'flex size-8 shrink-0 items-center justify-center rounded-full border border-line text-ink ' +
  'transition-colors duration-300 hover:border-accent hover:text-accent ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ' +
  'disabled:pointer-events-none disabled:opacity-30'

// ========== Guest counter: − 2 guests + ==========

export default function GuestPicker({ name, value, min, max, error, hint, onChange, onBlur }) {
  const id = useId()
  const count = Number(value) || 0

  return (
    <FormField id={id} label="Guests" required error={error} hint={hint} icon={Users}>
      <input
        id={id}
        name={name}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        aria-invalid={Boolean(error)}
        aria-describedby={getDescribedBy(id, error, hint)}
        className="w-[2.2ch] bg-transparent py-1 text-[0.95rem] text-ink outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <span className="-ml-1 flex-1 text-sm text-muted">{count === 1 ? 'guest' : 'guests'}</span>

      {/* ---------- − / + buttons ---------- */}
      <button
        type="button"
        onClick={() => onChange(String(count - 1))}
        disabled={count <= min}
        aria-label="Remove a guest"
        className={stepButtonStyles}
      >
        <Minus className="size-3.5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => onChange(String(count + 1))}
        disabled={count >= max}
        aria-label="Add a guest"
        className={stepButtonStyles}
      >
        <Plus className="size-3.5" aria-hidden="true" />
      </button>
    </FormField>
  )
}
