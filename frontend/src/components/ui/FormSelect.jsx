import { useId } from 'react'
import { ChevronDown } from 'lucide-react'
import FormField, { controlStyles, getDescribedBy } from './FormField'
import { cn } from '../../utils/cn'

// ========== Select dropdown ==========
// options: [{ value, label, disabled? }]

export default function FormSelect({
  label,
  name,
  options,
  placeholder = 'Select',
  required,
  error,
  hint,
  icon,
  className,
  ...props
}) {
  const id = useId()

  return (
    <FormField
      id={id}
      label={label}
      required={required}
      error={error}
      hint={hint}
      icon={icon}
      className={className}
      trailing={<ChevronDown className="pointer-events-none size-4 shrink-0 text-muted" aria-hidden="true" />}
    >
      <select
        id={id}
        name={name}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={getDescribedBy(id, error, hint)}
        className={cn(controlStyles, 'cursor-pointer appearance-none')}
        {...props}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
    </FormField>
  )
}
