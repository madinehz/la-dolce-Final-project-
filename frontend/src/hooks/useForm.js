import { useState } from 'react'

// ========== Form state ==========

export function useForm({ initialValues, onSubmit }) {
  const [values, setValues] = useState(initialValues)
  const [isSubmitting, setIsSubmitting] = useState(false)

  /* ---------- Updating values ---------- */
  function handleChange(event) {
    const { name, value } = event.target
    setValues((previous) => ({ ...previous, [name]: value }))
  }

  /* ---------- Submitting ---------- */
  async function handleSubmit(event) {
    event.preventDefault()

    setIsSubmitting(true)
    try {
      await onSubmit(values)
    } finally {
      setIsSubmitting(false)
    }
  }

  function reset() {
    setValues(initialValues)
  }

  return {
    values,
    isSubmitting,
    handleChange,
    handleSubmit,
    reset,
  }
}