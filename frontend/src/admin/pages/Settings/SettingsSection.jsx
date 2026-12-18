import AdminButton from '../../components/AdminButton'
import { FormError } from '../../components/fields'

// ========== Card with its own Save button ==========
// Each section saves only its own fields, so one mistake doesn't block the rest.

export default function SettingsSection({ id, title, description, form, isDirty, children }) {
  return (
    <section aria-labelledby={`${id}-title`} className="rounded-xl border border-line/80 bg-surface/50">
      <form noValidate onSubmit={form.handleSubmit}>
        <header className="border-b border-line/60 px-5 py-4">
          <h2 id={`${id}-title`} className="font-sans text-base font-semibold tracking-normal text-ink">
            {title}
          </h2>
          {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
        </header>

        <div className="space-y-4 px-5 py-5">
          <FormError message={form.formError} />
          {children}
        </div>

        <footer className="flex items-center justify-end gap-3 border-t border-line/60 px-5 py-3">
          {isDirty && <span className="text-xs text-gold">Unsaved changes</span>}
          <AdminButton type="submit" variant="primary" size="sm" isLoading={form.isSaving} disabled={!isDirty}>
            Save
          </AdminButton>
        </footer>
      </form>
    </section>
  )
}
