import { useId } from 'react'
import { cn } from '../../../utils/cn'

const DINNER_STARTS_AT = '17:00'

const statusMessages = {
  'no-date': 'Choose a date to see available times.',
  unavailable: 'Please choose another date to see available times.',
  empty: 'No tables left on this day. Please try another date.',
  error: 'We could not load the available times. Please try again in a moment.',
}

// ========== One time button (styled radio) ==========

function SlotButton({ slot, name, isSelected, onChange, onBlur }) {
  return (
    <label className={cn('relative', slot.isFull ? 'cursor-not-allowed' : 'cursor-pointer')}>
      <input
        type="radio"
        name={name}
        value={slot.time}
        checked={isSelected}
        disabled={slot.isFull}
        onChange={onChange}
        onBlur={onBlur}
        className="peer sr-only"
      />

      <span
        className={cn(
          'flex h-11 items-center justify-center rounded-lg border text-sm transition-colors duration-300',
          'border-line bg-surface text-ink hover:border-accent/70',
          'peer-checked:border-accent peer-checked:bg-accent peer-checked:font-medium peer-checked:text-on-accent',
          'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent',
          'peer-disabled:border-line/40 peer-disabled:bg-transparent peer-disabled:text-muted/40 peer-disabled:line-through',
        )}
      >
        {slot.time}
        {slot.isFull && <span className="sr-only"> (fully booked)</span>}
        {slot.isLimited && <span className="sr-only"> (few seats left)</span>}
      </span>

      {slot.isLimited && !isSelected && (
        <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-gold" aria-hidden="true" />
      )}
    </label>
  )
}

// ========== Lunch / dinner group ==========

function SlotGroup({ title, slots, value, ...radioProps }) {
  if (slots.length === 0) return null

  return (
    <div>
      <p className="mb-2 text-[0.7rem] uppercase tracking-[0.2em] text-muted">{title}</p>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
        {slots.map((slot) => (
          <SlotButton key={slot.time} slot={slot} isSelected={value === slot.time} {...radioProps} />
        ))}
      </div>
    </div>
  )
}

// ========== Time picker ==========
// slots: [{ time, isFull, isLimited }] — status: no-date | unavailable | loading | empty | error | null
// statusMessage overrides the default text (e.g. the server's reason for a closed day).

export default function TimeSlotPicker({ name, slots, value, status, statusMessage, error, onChange, onBlur, className }) {
  const id = useId()
  const lunchSlots = slots.filter((slot) => slot.time < DINNER_STARTS_AT)
  const dinnerSlots = slots.filter((slot) => slot.time >= DINNER_STARTS_AT)

  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined} className={className}>
      <legend className="mb-3 text-xs font-medium text-ink">
        Time<span className="text-muted" aria-hidden="true"> *</span>
      </legend>

      {/* ---------- Loading / empty states ---------- */}
      {status === 'loading' && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6" role="status" aria-label="Loading times">
          {Array.from({ length: 12 }, (_, index) => (
            <span key={index} className="h-11 animate-pulse rounded-lg bg-surface" />
          ))}
        </div>
      )}

      {status && status !== 'loading' && (
        <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
          {statusMessage || statusMessages[status]}
        </p>
      )}

      {/* ---------- Slots ---------- */}
      {!status && (
        <>
          <div className="space-y-5">
            <SlotGroup title="Lunch" slots={lunchSlots} name={name} value={value} onChange={onChange} onBlur={onBlur} />
            <SlotGroup title="Dinner" slots={dinnerSlots} name={name} value={value} onChange={onChange} onBlur={onBlur} />
          </div>

          <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-gold" aria-hidden="true" /> Few seats left
            </span>
            <span className="line-through decoration-muted/60">Fully booked</span>
          </p>
        </>
      )}

      {error && (
        <p id={`${id}-error`} className="mt-2 px-1 text-xs text-danger">
          {error}
        </p>
      )}
    </fieldset>
  )
}
