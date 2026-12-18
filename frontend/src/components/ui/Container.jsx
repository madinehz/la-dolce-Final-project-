import { cn } from '../../utils/cn'

const widths = {
  narrow: 'max-w-3xl',
  default: 'max-w-6xl',
  wide: 'max-w-7xl',
}

export default function Container({ as: Tag = 'div', size = 'default', className, children }) {
  return (
    <Tag className={cn('mx-auto w-full px-5 sm:px-8', widths[size], className)}>
      {children}
    </Tag>
  )
}
