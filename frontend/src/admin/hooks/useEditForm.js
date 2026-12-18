import { useState } from 'react'
import { getErrorMessage, getFieldErrors } from '../utils/errors'

// ========== Simple form state for admin forms ==========
// Field names match the API (snake_case), so 422 errors from the backend land on the right field.
// The backend checks the rules; the form only shows what it says.

export function useEditForm(initialValues, onSave) {
  const [values, setValues] = useState(initialValues)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  function setValue(name, value) {
    setValues((previous) => ({ ...previous, [name]: value }))
    setFieldErrors((previous) => ({ ...previous, [name]: undefined }))
  }

  function handleChange(event) {
    const { name, type, value, checked } = event.target
    setValue(name, type === 'checkbox' ? checked : value)
  }

  async function handleSubmit(event) {
    event?.preventDefault()
    setFormError('')
    setFieldErrors({})
    setIsSaving(true)
    try {
      await onSave(values)
    } catch (error) {
      setFieldErrors(getFieldErrors(error))
      setFormError(getErrorMessage(error))
    } finally {
      setIsSaving(false)
    }
  }

  return { values, setValues, setValue, handleChange, handleSubmit, fieldErrors, formError, isSaving }
}
