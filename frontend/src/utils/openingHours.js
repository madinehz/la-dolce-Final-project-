// ========== Turn the API's 7-day opening hours into display rows ==========
// [{ day: 'monday', open: '12:00', close: '22:00' }, ...] -> [{ days: 'Mon – Thu', hours: '12:00 – 22:00' }, ...]

const SHORT_NAMES = {
  monday: 'Mon',
  tuesday: 'Tue',
  wednesday: 'Wed',
  thursday: 'Thu',
  friday: 'Fri',
  saturday: 'Sat',
  sunday: 'Sun',
}

const JS_WEEKDAY = { sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6 }

function displayTime(value) {
  return value === '24:00' ? '00:00' : value
}

function hoursLabel(day) {
  return day.is_closed ? 'Closed' : `${displayTime(day.open)} – ${displayTime(day.close)}`
}

export function groupOpeningHours(days) {
  const groups = []
  for (const day of days) {
    const hours = hoursLabel(day)
    const previous = groups.at(-1)
    if (previous && previous.hours === hours) previous.to = day.day
    else groups.push({ from: day.day, to: day.day, hours })
  }

  return groups.map(({ from, to, hours }) => ({
    days: from === to ? SHORT_NAMES[from] : `${SHORT_NAMES[from]} – ${SHORT_NAMES[to]}`,
    hours,
  }))
}

export function summarizeOpeningHours(days) {
  const openDays = days.filter((day) => !day.is_closed)
  if (openDays.length === 0) return 'Temporarily closed'

  const firstOpen = openDays.map((day) => day.open).sort()[0]
  return openDays.length === 7 ? `Daily from ${firstOpen}` : `Open from ${firstOpen}`
}

// Used by the reservation form: { 0: { open, close } | null, ... } keyed by JS weekday (0 = Sunday)
export function openingHoursByWeekday(days) {
  return Object.fromEntries(
    days.map((day) => [JS_WEEKDAY[day.day], day.is_closed ? null : { open: day.open, close: day.close }]),
  )
}
