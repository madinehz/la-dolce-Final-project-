import { cn } from '../../utils/cn'
import Container from './Container'

const tones = {
  default: '',
  muted: 'bg-band band-shadow',
}

const spacings = {
  default: 'py-16 md:py-24',
  compact: 'py-12 md:py-16',
  none: '',
}

export default function Section({
  id,
  tone = 'default',
  spacing = 'default',
  size = 'default',
  className,
  containerClassName,
  children,
  ...props
}) {
  return (
    <section
      id={id}
      className={cn('relative overflow-hidden', tones[tone], spacings[spacing], className)}
      {...props}
    >
      <Container size={size} className={containerClassName}>
        {children}
      </Container>
    </section>
  )
}
