import { SelectField, Switch, TextField } from '../../components/fields'
import { useEditForm } from '../../hooks/useEditForm'
import SettingsSection from './SettingsSection'

// ========== Shared helpers ==========

function useSectionForm(initialValues, toPayload, onSave) {
  const form = useEditForm(initialValues, (values) => onSave(toPayload(values)))
  const isDirty = JSON.stringify(form.values) !== JSON.stringify(initialValues)
  return { form, isDirty }
}

const toNumberOrNull = (value) => (value === '' ? null : Number(value))

function NumberField({ form, name, label, hint, ...props }) {
  return (
    <TextField
      label={label}
      name={name}
      type="number"
      min="0"
      value={form.values[name]}
      onChange={form.handleChange}
      error={form.fieldErrors[name]}
      hint={hint}
      {...props}
    />
  )
}

// ========== Restaurant information ==========

const TIMEZONES = [
  'Europe/Istanbul',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Europe/Rome',
  'Asia/Dubai',
  'Asia/Tehran',
  'America/New_York',
  'UTC',
]

export function RestaurantInfoSection({ settings, onSave }) {
  const initial = {
    restaurant_name: settings.restaurant_name,
    description: settings.description ?? '',
    timezone: settings.timezone,
  }
  const { form, isDirty } = useSectionForm(
    initial,
    (values) => ({
      restaurant_name: values.restaurant_name.trim(),
      description: values.description.trim() || null,
      timezone: values.timezone,
    }),
    onSave,
  )
  const zones = TIMEZONES.includes(settings.timezone) ? TIMEZONES : [settings.timezone, ...TIMEZONES]

  return (
    <SettingsSection id="info" title="Restaurant information" description="Name and description shown on the website." form={form} isDirty={isDirty}>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Restaurant name"
          name="restaurant_name"
          value={form.values.restaurant_name}
          onChange={form.handleChange}
          error={form.fieldErrors.restaurant_name}
          required
        />
        <SelectField
          label="Timezone"
          name="timezone"
          value={form.values.timezone}
          onChange={form.handleChange}
          error={form.fieldErrors.timezone}
          options={zones.map((zone) => ({ value: zone, label: zone }))}
          hint="Used for opening hours and booking times."
        />
      </div>
      <TextField
        label="Description"
        name="description"
        multiline
        rows={3}
        value={form.values.description}
        onChange={form.handleChange}
        error={form.fieldErrors.description}
      />
    </SettingsSection>
  )
}

// ========== Contact information ==========

export function ContactSection({ settings, onSave }) {
  const initial = { address: settings.address, phone: settings.phone, email: settings.email }
  const { form, isDirty } = useSectionForm(
    initial,
    (values) => ({ address: values.address.trim(), phone: values.phone.trim(), email: values.email.trim() }),
    onSave,
  )

  return (
    <SettingsSection id="contact" title="Contact information" description="Shown in the footer and on the contact page." form={form} isDirty={isDirty}>
      <TextField
        label="Address"
        name="address"
        value={form.values.address}
        onChange={form.handleChange}
        error={form.fieldErrors.address}
        required
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Phone"
          name="phone"
          type="tel"
          value={form.values.phone}
          onChange={form.handleChange}
          error={form.fieldErrors.phone}
          required
        />
        <TextField
          label="Email"
          name="email"
          type="email"
          value={form.values.email}
          onChange={form.handleChange}
          error={form.fieldErrors.email}
          required
        />
      </div>
    </SettingsSection>
  )
}

// ========== Opening hours ==========

const DAY_LABELS = {
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
  sunday: 'Sunday',
}

const QUARTER_HOURS = Array.from({ length: 97 }, (_, index) => {
  const minutes = index * 15
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
})
const OPEN_OPTIONS = QUARTER_HOURS.slice(0, -1).map((time) => ({ value: time, label: time }))
const CLOSE_OPTIONS = QUARTER_HOURS.slice(1).map((time) => ({ value: time, label: time === '24:00' ? '24:00 (midnight)' : time }))

export function OpeningHoursSection({ settings, onSave }) {
  const initial = {
    opening_hours: settings.opening_hours.map((day) => ({
      day: day.day,
      open: day.open ?? '12:00',
      close: day.close ?? '22:00',
      is_closed: day.is_closed,
    })),
  }
  const { form, isDirty } = useSectionForm(initial, (values) => values, onSave)
  const days = form.values.opening_hours

  function updateDay(index, changes) {
    form.setValue(
      'opening_hours',
      days.map((day, position) => (position === index ? { ...day, ...changes } : day)),
    )
  }

  return (
    <SettingsSection
      id="hours"
      title="Opening hours"
      description="Booking times are generated from these hours."
      form={form}
      isDirty={isDirty}
    >
      <ul className="divide-y divide-line/50">
        {days.map((day, index) => (
          <li key={day.day} className="grid grid-cols-[6.5rem_1fr] items-center gap-3 py-2.5 sm:grid-cols-[7rem_7rem_1fr]">
            <span className="text-sm font-medium text-ink">{DAY_LABELS[day.day]}</span>
            <Switch
              checked={!day.is_closed}
              onChange={(event) => updateDay(index, { is_closed: !event.target.checked })}
              label={day.is_closed ? 'Closed' : 'Open'}
            />
            {day.is_closed ? (
              <span className="col-span-2 text-sm text-muted sm:col-span-1">No bookings on this day.</span>
            ) : (
              <div className="col-span-2 grid grid-cols-2 gap-2 sm:col-span-1 sm:max-w-sm">
                <SelectField
                  label="Opens"
                  options={OPEN_OPTIONS}
                  value={day.open}
                  onChange={(event) => updateDay(index, { open: event.target.value })}
                />
                <SelectField
                  label="Closes"
                  options={CLOSE_OPTIONS}
                  value={day.close}
                  onChange={(event) => updateDay(index, { close: event.target.value })}
                />
              </div>
            )}
          </li>
        ))}
      </ul>
      {form.fieldErrors.opening_hours && <p className="text-xs text-danger">{form.fieldErrors.opening_hours}</p>}
    </SettingsSection>
  )
}

// ========== Reservation rules ==========

export const RULE_FIELDS = [
  'reservation_duration_minutes',
  'slot_interval_minutes',
  'last_seating_offset_minutes',
  'minimum_guests',
  'maximum_guests',
  'maximum_guests_per_slot',
  'auto_confirm_max_guests',
  'minimum_advance_minutes',
  'maximum_advance_days',
  'pending_hold_minutes',
]

export function ReservationRulesSection({ settings, onSave }) {
  const initial = {
    ...Object.fromEntries(RULE_FIELDS.map((name) => [name, String(settings[name])])),
    cancellation_deadline_hours: String(settings.cancellation_deadline_minutes / 60),
  }
  const { form, isDirty } = useSectionForm(
    initial,
    (values) => ({
      ...Object.fromEntries(RULE_FIELDS.map((name) => [name, toNumberOrNull(values[name])])),
      cancellation_deadline_minutes:
        values.cancellation_deadline_hours === '' ? null : Math.round(Number(values.cancellation_deadline_hours) * 60),
    }),
    onSave,
  )

  return (
    <SettingsSection
      id="rules"
      title="Reservation rules"
      description="The website and the booking system follow these limits."
      form={form}
      isDirty={isDirty}
    >
      <fieldset>
        <legend className="mb-3 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold">Time slots</legend>
        <div className="grid gap-4 sm:grid-cols-3">
          <NumberField form={form} name="reservation_duration_minutes" label="Table time (minutes)" hint="How long one booking occupies seats." />
          <NumberField form={form} name="slot_interval_minutes" label="Slot every (minutes)" hint="e.g. 30 → 19:00, 19:30…" />
          <NumberField form={form} name="last_seating_offset_minutes" label="Last booking before closing (minutes)" />
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold">Guests</legend>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <NumberField form={form} name="minimum_guests" label="Minimum per booking" min="1" />
          <NumberField form={form} name="maximum_guests" label="Maximum per booking" min="1" />
          <NumberField form={form} name="maximum_guests_per_slot" label="Seats at the same time" min="1" hint="Total capacity." />
          <NumberField form={form} name="auto_confirm_max_guests" label="Auto-confirm up to" hint="Bigger groups wait as pending." />
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold">Booking window</legend>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <NumberField form={form} name="minimum_advance_minutes" label="Minimum notice (minutes)" />
          <NumberField form={form} name="maximum_advance_days" label="Book up to (days ahead)" min="1" />
          <TextField
            label="Online cancellation until (hours before)"
            name="cancellation_deadline_hours"
            type="number"
            min="0"
            step="0.5"
            value={form.values.cancellation_deadline_hours}
            onChange={form.handleChange}
            error={form.fieldErrors.cancellation_deadline_minutes}
          />
          <NumberField form={form} name="pending_hold_minutes" label="Hold pending seats (minutes)" />
        </div>
      </fieldset>
    </SettingsSection>
  )
}
