import { useState } from 'react'
import { getInitials } from '../../utils/format'
import { cn } from '../../utils/cn'

// ========== Guest photo with initials fallback ==========

const sizes = {
  sm: 'size-10 text-xs',
  lg: 'size-20 text-lg',
}

export default function Avatar({ src, name, size = 'sm', className }) {
  const [hasError, setHasError] = useState(false)
  const showImage = src && !hasError

  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-band font-medium text-accent',
        sizes[size],
        className,
      )}
    >
      {showImage ? (
        <img src={src} alt="" loading="lazy" onError={() => setHasError(true)} className="h-full w-full object-cover" />
      ) : (
        <span aria-hidden="true">{getInitials(name)}</span>
      )}
    </div>
  )
}
