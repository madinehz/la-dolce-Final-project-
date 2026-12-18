import { useState } from 'react'
import { CalendarDays } from 'lucide-react'
import Button from '../../../components/ui/Button'
import FormInput from '../../../components/ui/FormInput'
import { useAsyncData } from '../../../hooks/useAsyncData'
import { useForm } from '../../../hooks/useForm'
import { createReservation, getAvailability } from '../../../services/reservationService'
import { getBookingWindow, getDateIssue } from '../../../utils/reservation'
import { validateReservation } from '../validateReservation'
import GuestPicker from './GuestPicker'
import TimeSlotPicker from './TimeSlotPicker'

const LIMITED_SEATS = 8

const initialValues = {
  date: '',
  time: '',
  guests: '2',
  fullName: '',
  email: '',
  phone: '',
  specialRequest: '',
}

function FormStep({ number, title, children }) {
  return (
    <fieldset>
      <legend className="mb-4 flex items-baseline gap-3">
        <span className="font-serif text-xl text-gold">{number}</span>
        <span className="text-sm font-medium text-ink">{title}</span>
      </legend>
      {children}
    </fieldset>
  )
}

export default function ReservationForm({ rules, onReserved }) {
  const [submitError, setSubmitError] = useState('')
  const [availabilityVersion, setAvailabilityVersion] = useState(0)
  const { minDate, maxDate } = getBookingWindow(rules)

  /* ========== Form state ========== */
  const { values, errors, isSubmitting, handleChange, handleBlur, handleSubmit, setFieldValues } = useForm({
    initialValues,
    validate: (formValues) => validateReservation(formValues, { rules, timeSlots, serverDateIssue }),
    onSubmit: submitReservation,
  })

  /* ========== Available times for the chosen date ========== */
  const isDateBookable = Boolean(values.date) && !getDateIssue(values.date, rules)

  const {
    data: availability,
    isLoading: isLoadingSlots,
    error: availabilityError,
  } = useAsyncData(
    () => (isDateBookable ? getAvailability(values.date, rules.minGuests) : Promise.resolve(null)),
    [values.date, availabilityVersion],
  )

  const timeSlots = isLoadingSlots ? null : (availability?.slots ?? [])
  const serverDateIssue = availability && availability.slots.length === 0 ? availability.reason : null
  const guestCount = Number(values.guests) || rules.minGuests

  const timeOptions = (timeSlots ?? []).map((slot) => {
    const isFull = slot.remainingSeats < guestCount
    return { time: slot.time, isFull, isLimited: !isFull && slot.remainingSeats <= LIMITED_SEATS }
  })

  function getTimeStatus() {
    if (!values.date) return 'no-date'
    if (!isDateBookable) return 'unavailable'
    if (isLoadingSlots) return 'loading'
    if (availabilityError) return 'error'
    if (serverDateIssue) return 'unavailable'
    if (timeOptions.length === 0) return 'empty'
    return null
  }

  /* ========== Handlers ========== */
  function handleDateChange(event) {
    setFieldValues({ date: event.target.value, time: '' }, { touch: ['date'] })
  }

  function handleGuestsChange(guests) {
    const selectedSlot = timeSlots?.find((slot) => slot.time === values.time)
    const isSelectedTimeTooSmall = selectedSlot && selectedSlot.remainingSeats < Number(guests)
    setFieldValues({ guests, ...(isSelectedTimeTooSmall && { time: '' }) }, { touch: ['guests'] })
  }

  async function submitReservation(formValues) {
    setSubmitError('')
    try {
      const reservation = await createReservation({
        ...formValues,
        guests: Number(formValues.guests),
        fullName: formValues.fullName.trim(),
        email: formValues.email.trim(),
        phone: formValues.phone.trim(),
        specialRequest: formValues.specialRequest.trim(),
      })
      onReserved(reservation)
    } catch (error) {
      setSubmitError(error.message || 'We could not complete your reservation. Please try again or give us a call.')
      if (error.status === 409) setAvailabilityVersion((version) => version + 1)
    }
  }

  const fieldProps = (name) => ({
    name,
    value: values[name],
    onChange: handleChange,
    onBlur: handleBlur,
    error: errors[name],
  })

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-9">
      {/* ========== Step 1: date, guests, time ========== */}
      <FormStep number="01" title="Date, Guests & Time">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormInput
            {...fieldProps('date')}
            onChange={handleDateChange}
            label="Date"
            type="date"
            icon={CalendarDays}
            min={minDate}
            max={maxDate}
            required
          />
          <GuestPicker
            name="guests"
            value={values.guests}
            min={rules.minGuests}
            max={rules.maxGuests}
            onChange={handleGuestsChange}
            onBlur={handleBlur}
            error={errors.guests}
          />
        </div>

        <TimeSlotPicker
          {...fieldProps('time')}
          slots={timeOptions}
          status={getTimeStatus()}
          statusMessage={serverDateIssue}
          className="mt-6"
        />
      </FormStep>

      {/* ========== Step 2: customer information ========== */}
      <FormStep number="02" title="Your Details">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormInput
            {...fieldProps('fullName')}
            label="Full Name"
            autoComplete="name"
            placeholder="John Doe"
            required
            className="sm:col-span-2"
          />
          <FormInput
            {...fieldProps('email')}
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="john@example.com"
            required
          />
          <FormInput
            {...fieldProps('phone')}
            label="Phone Number"
            type="tel"
            autoComplete="tel"
            placeholder="+90 532 123 4567"
            required
          />
        </div>
      </FormStep>

      {/* ========== Step 3: special request ========== */}
      <FormStep number="03" title="Special Request">
        <FormInput
          {...fieldProps('specialRequest')}
          label="Special Requests (Optional)"
          multiline
          rows={3}
          placeholder="e.g. Birthday celebration, allergies, a quiet table"
          hint={`${values.specialRequest.length}/300`}
        />
      </FormStep>

      {/* ========== Submit ========== */}
      <div className="space-y-4">
        {submitError && (
          <p role="alert" className="rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">
            {submitError}
          </p>
        )}

        <Button type="submit" size="lg" withArrow={!isSubmitting} fullWidth disabled={isSubmitting}>
          {isSubmitting ? 'Confirming…' : 'Confirm Reservation'}
        </Button>

        <p className="text-center text-xs text-muted">
          Free cancellation up to {rules.cancellationWindowHours} hours before your reservation.
        </p>
      </div>
    </form>
  )
}
