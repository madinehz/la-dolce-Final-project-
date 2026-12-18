import { useState } from 'react'
import { CalendarX, Plus, Trash2 } from 'lucide-react'
import AdminButton from '../../components/AdminButton'
import ConfirmDialog from '../../components/ConfirmDialog'
import { ErrorState, Skeleton } from '../../components/DataState'
import { FormError, TextField } from '../../components/fields'
import { useToast } from '../../context/ToastContext'
import { useEditForm } from '../../hooks/useEditForm'
import { useResource } from '../../hooks/useResource'
import { getErrorMessage } from '../../utils/errors'
import { ApiError } from '../../../services/api'
import { addClosedDate, deleteClosedDate, listClosedDates } from '../../../services/admin/settingsApi'
import { formatLongDate } from '../../../utils/format'
import { todayISO } from '../../../utils/date'

// ========== Holidays and other days without bookings ==========

export default function ClosedDatesSection() {
  const toast = useToast()
  const today = todayISO()
  const { data: dates, isLoading, error, reload } = useResource(() => listClosedDates(today), [today])
  const [toDelete, setToDelete] = useState(null)

  const form = useEditForm({ date: '', reason: '' }, async (values) => {
    try {
      await addClosedDate(values.date, values.reason.trim())
    } catch (addError) {
      if (addError.status === 409) throw new ApiError('This date is already marked as closed.', 409)
      throw addError
    }
    toast.success('Closed date added.')
    form.setValues({ date: '', reason: '' })
    reload()
  })

  async function removeDate(closedDate) {
    try {
      await deleteClosedDate(closedDate.id)
      toast.success('Closed date removed.')
      reload()
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError))
      throw deleteError
    }
  }

  return (
    <section aria-labelledby="closed-title" className="rounded-xl border border-line/80 bg-surface/50">
      <header className="border-b border-line/60 px-5 py-4">
        <h2 id="closed-title" className="font-sans text-base font-semibold tracking-normal text-ink">
          Closed dates
        </h2>
        <p className="mt-0.5 text-sm text-muted">Holidays or private events. Guests cannot book on these days.</p>
      </header>

      <div className="space-y-4 px-5 py-5">
        {/* ---------- Add ---------- */}
        <form noValidate onSubmit={form.handleSubmit} className="space-y-3">
          <FormError message={form.formError} />
          <div className="grid gap-3 sm:grid-cols-[11rem_1fr_auto] sm:items-end">
            <TextField
              label="Date"
              name="date"
              type="date"
              min={today}
              value={form.values.date}
              onChange={form.handleChange}
              error={form.fieldErrors.date}
              required
            />
            <TextField
              label="Reason"
              name="reason"
              placeholder="e.g. Christmas Day"
              value={form.values.reason}
              onChange={form.handleChange}
              error={form.fieldErrors.reason}
            />
            <AdminButton type="submit" icon={Plus} isLoading={form.isSaving} disabled={!form.values.date}>
              Add
            </AdminButton>
          </div>
        </form>

        {/* ---------- List ---------- */}
        {isLoading && !dates && <Skeleton className="h-20" />}
        {error && <ErrorState error={error} onRetry={reload} />}
        {dates && dates.length === 0 && <p className="text-sm text-muted">No upcoming closed dates.</p>}
        {dates && dates.length > 0 && (
          <ul className="divide-y divide-line/50 rounded-lg border border-line/70">
            {dates.map((closedDate) => (
              <li key={closedDate.id} className="flex items-center gap-3 px-3 py-2.5">
                <CalendarX className="size-4 shrink-0 text-danger" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-ink">{formatLongDate(closedDate.date)}</p>
                  {closedDate.reason && <p className="truncate text-xs text-muted">{closedDate.reason}</p>}
                </div>
                <AdminButton
                  size="icon"
                  variant="danger-ghost"
                  icon={Trash2}
                  onClick={() => setToDelete(closedDate)}
                  aria-label={`Remove closed date ${closedDate.date}`}
                  title="Remove"
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      {toDelete && (
        <ConfirmDialog
          title="Remove closed date?"
          message={`Guests will be able to book on ${formatLongDate(toDelete.date)} again.`}
          confirmLabel="Remove"
          onConfirm={() => removeDate(toDelete)}
          onClose={() => setToDelete(null)}
        />
      )}
    </section>
  )
}
