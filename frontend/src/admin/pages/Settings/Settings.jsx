import { ErrorState, LoadingRows } from '../../components/DataState'
import PageHeader from '../../components/PageHeader'
import { useToast } from '../../context/ToastContext'
import { useResource } from '../../hooks/useResource'
import { formatDateTime } from '../../utils/format'
import { getSettings, updateSettings } from '../../../services/admin/settingsApi'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import ClosedDatesSection from './ClosedDatesSection'
import {
  RULE_FIELDS,
  ContactSection,
  OpeningHoursSection,
  ReservationRulesSection,
  RestaurantInfoSection,
} from './settingsForms'

// ========== Restaurant settings ==========

export default function Settings() {
  useDocumentTitle('Settings')
  const toast = useToast()
  const { data: settings, isLoading, error, reload, setData } = useResource(getSettings)

  // A section's key changes only when its own saved values change, which resets that form
  // after a save without wiping unsaved edits in the other sections.
  const keyOf = (...fields) => fields.map((field) => JSON.stringify(settings[field])).join('|')

  async function save(changes) {
    const updated = await updateSettings(changes)
    setData(updated)
    toast.success('Settings saved.')
  }

  return (
    <>
      <PageHeader
        title="Settings"
        description={
          settings
            ? `Changes appear on the website after a page refresh. Last saved ${formatDateTime(settings.updated_at)}.`
            : 'Restaurant details, opening hours and booking rules.'
        }
      />

      {isLoading && !settings && <LoadingRows rows={4} label="Loading settings" />}
      {error && <ErrorState error={error} onRetry={reload} />}

      {settings && (
        <div className="space-y-5">
          <RestaurantInfoSection
            key={keyOf('restaurant_name', 'description', 'timezone')}
            settings={settings}
            onSave={save}
          />
          <ContactSection key={keyOf('address', 'phone', 'email')} settings={settings} onSave={save} />
          <OpeningHoursSection key={keyOf('opening_hours')} settings={settings} onSave={save} />
          <ReservationRulesSection
            key={keyOf(...RULE_FIELDS, 'cancellation_deadline_minutes')}
            settings={settings}
            onSave={save}
          />
          <ClosedDatesSection />
        </div>
      )}
    </>
  )
}
