// ========== Date helpers ==========
// Dates are handled as local "YYYY-MM-DD" strings to avoid timezone shifts.

export function parseISODate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number)
  return new Date(year, month - 1, day)
}