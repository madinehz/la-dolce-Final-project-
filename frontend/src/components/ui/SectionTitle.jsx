import { cn } from '../../utils/cn'

const titleSizes = {
  md: 'text-4xl sm:text-5xl',
  lg: 'text-5xl sm:text-6xl',
}

export default function SectionTitle({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  size = 'md',
  as: Heading = 'h2',
  id,
  className,
}) {
  const isCentered = align === 'center'

  return (
    <div className={cn('max-w-2xl', isCentered && 'mx-auto text-center', className)}>
      {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}

      <Heading id={id} className={cn('leading-[1.05] text-ink', titleSizes[size])}>
        {title}
      </Heading>

      {subtitle && <p className="mt-3 text-[0.95rem] text-muted">{subtitle}</p>}
    </div>
  )
}
