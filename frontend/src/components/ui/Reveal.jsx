import { useReveal } from '../../hooks/useReveal'
import { cn } from '../../utils/cn'

// ========== Fade + slide-up when scrolled into view ==========

export default function Reveal({ as: Tag = 'div', delay = 0, className, children, ...props }) {
  const [ref, isVisible] = useReveal()

  return (
    <Tag
      ref={ref}
      className={cn('reveal', isVisible && 'is-visible', className)}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      {...props}
    >
      {children}
    </Tag>
  )
}
