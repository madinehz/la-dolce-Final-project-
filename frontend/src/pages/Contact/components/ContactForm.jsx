import { useState } from 'react'
import { CircleCheck } from 'lucide-react'
import Button from '../../../components/ui/Button'
import FormInput from '../../../components/ui/FormInput'
import { useForm } from '../../../hooks/useForm'
import { sendContactMessage } from '../../../services/contactService'
import { validateContact } from '../validateContact'

const initialValues = { name: '', email: '', message: '' }

export default function ContactForm() {
  const [isSent, setIsSent] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const { values, errors, isSubmitting, handleChange, handleBlur, handleSubmit, reset } = useForm({
    initialValues,
    validate: validateContact,
    onSubmit: async (formValues) => {
      setSubmitError('')
      try {
        await sendContactMessage(formValues)
        setIsSent(true)
        reset()
      } catch (error) {
        setSubmitError(error.message || 'Your message could not be sent. Please try again or email us directly.')
      }
    },
  })

  /* ========== Success state ========== */
  if (isSent) {
    return (
      <div role="status" className="animate-fade-up rounded-2xl border border-line bg-surface p-8 text-center">
        <CircleCheck className="mx-auto size-10 text-sage" strokeWidth={1.2} aria-hidden="true" />
        <h2 className="mt-4 text-3xl">Thank you for writing</h2>
        <p className="mt-2 text-sm text-muted">We usually reply within one working day.</p>
        <Button variant="outline" onClick={() => setIsSent(false)} className="mt-6">
          Send Another Message
        </Button>
      </div>
    )
  }

  const fieldProps = (name) => ({
    name,
    value: values[name],
    onChange: handleChange,
    onBlur: handleBlur,
    error: errors[name],
    required: true,
  })

  /* ========== Form ========== */
  return (
    <form noValidate onSubmit={handleSubmit} aria-label="Contact form" className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormInput {...fieldProps('name')} label="Name" autoComplete="name" placeholder="John Doe" />
        <FormInput
          {...fieldProps('email')}
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="john@example.com"
        />
      </div>

      <FormInput {...fieldProps('message')} label="Message" multiline rows={4} placeholder="Hello, I would like to…" />

      {submitError && (
        <p role="alert" className="rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">
          {submitError}
        </p>
      )}

      <Button type="submit" size="lg" withArrow={!isSubmitting} fullWidth disabled={isSubmitting}>
        {isSubmitting ? 'Sending…' : 'Send Message'}
      </Button>
    </form>
  )
}
