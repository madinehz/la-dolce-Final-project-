import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Lock } from 'lucide-react'
import AdminButton from '../components/AdminButton'
import { FormError, TextField } from '../components/fields'
import { useAdminAuth } from '../context/AdminAuthContext'
import { getErrorMessage, getFieldErrors } from '../utils/errors'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

// ========== Admin login ==========

export default function Login() {
  useDocumentTitle('Admin login')
  const { status, sessionExpired, login } = useAdminAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const returnTo = location.state?.from?.startsWith('/admin/') ? location.state.from : '/admin/dashboard'

  const [values, setValues] = useState({ email: '', password: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (status === 'authenticated' && !isSubmitting) {
    return <Navigate to={returnTo} replace />
  }

  function handleChange(event) {
    const { name, value } = event.target
    setValues((previous) => ({ ...previous, [name]: value }))
    setFieldErrors((previous) => ({ ...previous, [name]: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const missing = {}
    if (!values.email.trim()) missing.email = 'Please enter your email.'
    if (!values.password) missing.password = 'Please enter your password.'
    setFieldErrors(missing)
    setError('')
    if (Object.keys(missing).length) return

    setIsSubmitting(true)
    try {
      await login(values.email.trim(), values.password)
      navigate(returnTo, { replace: true })
    } catch (loginError) {
      const problems = getFieldErrors(loginError)
      setFieldErrors(problems)
      if (Object.keys(problems).length === 0) {
        setError(loginError.status === 401 ? 'Incorrect email or password.' : getErrorMessage(loginError))
      }
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="font-serif text-4xl text-ink">La Dolce</p>
          <p className="mt-2 text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-gold">Admin panel</p>
        </div>

        <form
          noValidate
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-line bg-surface/60 p-6 shadow-xl shadow-black/20 sm:p-7"
        >
          <div className="flex items-center gap-2 text-sm text-muted">
            <Lock className="size-4" aria-hidden="true" />
            Staff only — please log in.
          </div>

          {sessionExpired && !error && (
            <p role="status" className="rounded-lg border border-gold/30 bg-gold/10 px-3 py-2 text-sm text-gold">
              Your session has expired. Please log in again.
            </p>
          )}
          <FormError message={error} />

          <TextField
            label="Email"
            name="email"
            type="email"
            autoComplete="username"
            value={values.email}
            onChange={handleChange}
            error={fieldErrors.email}
            required
          />
          <TextField
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={values.password}
            onChange={handleChange}
            error={fieldErrors.password}
            required
          />

          <AdminButton type="submit" variant="primary" isLoading={isSubmitting} className="w-full">
            {isSubmitting ? 'Logging in…' : 'Log in'}
          </AdminButton>
        </form>

        <p className="mt-6 text-center text-xs text-muted">
          <a href="/" className="hover:text-ink">
            ← Back to the website
          </a>
        </p>
      </div>
    </div>
  )
}
