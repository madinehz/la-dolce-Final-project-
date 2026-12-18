import { useId } from 'react'
import FormField, { controlStyles, getDescribedBy } from './FormField'
import { cn } from '../../utils/cn'

// ========== Text input / textarea ==========
// Pass multiline for a textarea.

export default function FormInput({
  label,
  name,
  type = 'text',
  multiline = false,
  rows = 4,
  required,
  error,
  hint,
  icon,
  className,
  ...props
}) {
  const id = useId()
  const Control = multiline ? 'textarea' : 'input'

  return (
    <FormField id={id} label={label} required={required} error={error} hint={hint} icon={icon} className={className}>
      <Control
        id={id}
        name={name}
        type={multiline ? undefined : type}
        rows={multiline ? rows : undefined}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={getDescribedBy(id, error, hint)}
        className={cn(controlStyles, multiline && 'resize-none')}
        {...props}
      />
    </FormField>
  )
}
