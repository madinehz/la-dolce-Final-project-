import { useState } from 'react'

// ========== Form state + validation ==========
// Errors appear after a field is touched (blur) or after a submit attempt.

export function useForm({ initialValues, validate, onSubmit }) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  /* ---------- Updating values ---------- */
  function setFieldValues(changes, { touch = [] } = {}) {
    const nextValues = { ...values, ...changes }
    setValues(nextValues)
    setErrors(validate(nextValues))

    if (touch.length > 0) {
      setTouched((previous) => ({ ...previous, ...Object.fromEntries(touch.map((name) => [name, true])) }))
    }
  }

  function handleChange(event) {
    const { name, value } = event.target
    setFieldValues({ [name]: value })
  }

  function handleBlur(event) {
    const { name } = event.target
    setTouched((previous) => ({ ...previous, [name]: true }))
    setErrors(validate(values))
  }

  /* ---------- Submitting ---------- */
  async function handleSubmit(event) {
    event.preventDefault()

    const validationErrors = validate(values)
    setErrors(validationErrors)
    setTouched(Object.fromEntries(Object.keys(values).map((name) => [name, true])))

    const firstInvalidField = Object.keys(validationErrors)[0]
    if (firstInvalidField) {
      const field = event.currentTarget.elements.namedItem(firstInvalidField)
      const focusTarget = field instanceof RadioNodeList ? [...field].find((radio) => !radio.disabled) : field
      focusTarget?.focus()
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit(values)
    } finally {
      setIsSubmitting(false)
    }
  }

  function reset() {
    setValues(initialValues)
    setErrors({})
    setTouched({})
  }

  /* ---------- Only show errors for touched fields ---------- */
  const visibleErrors = Object.fromEntries(
    Object.entries(errors).filter(([name]) => touched[name]),
  )

  return {
    values,
    errors: visibleErrors,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
    setFieldValues,
    reset,
  }
}
