// ========== Turning API errors into friendly messages ==========
// The backend already writes readable messages for 400 / 404 / 409, so those are shown as they are.
// Everything else gets a short message instead of technical details.

const MESSAGES_BY_STATUS = {
  0: 'We could not reach the server. Please check your connection and try again.',
  401: 'Your session has expired. Please log in again.',
  403: 'You do not have permission to do this.',
  422: 'Some fields are missing or invalid. Please check the form.',
  500: 'The server ran into a problem. Please try again in a moment.',
}

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const status = error?.status
  if (status === 400 || status === 404 || status === 409) return error.message
  if (status in MESSAGES_BY_STATUS) return MESSAGES_BY_STATUS[status]
  if (status >= 500) return MESSAGES_BY_STATUS[500]
  return fallback
}

// 422 responses list problems per field: [{ field: 'price', message: '...' }] -> { price: '...' }
export function getFieldErrors(error) {
  if (error?.status !== 422) return {}
  return Object.fromEntries(
    (error.fieldErrors ?? [])
      .filter((item) => item.field)
      .map((item) => [item.field.split('.')[0], item.message]),
  )
}
