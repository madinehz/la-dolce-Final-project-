import { useState } from 'react'
import { ImageOff } from 'lucide-react'
import { cn } from '../../utils/cn'

// ========== Image with rounded frame, hover zoom and fallback ==========

export default function ImageCard({
  src,
  alt,
  caption,
  zoom = true,
  priority = false,
  rounded = 'rounded-2xl',
  className,
  imageClassName,
}) {
  const [hasError, setHasError] = useState(false)

  return (
    <figure className={cn('group relative overflow-hidden bg-band', rounded, className)}>
      {/* ---------- Image / fallback ---------- */}
      {hasError ? (
        <div className="flex h-full w-full items-center justify-center text-muted/50">
          <ImageOff className="size-6" aria-hidden="true" />
          <span className="sr-only">{alt}</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setHasError(true)}
          className={cn(
            'h-full w-full object-cover',
            zoom && 'transition-transform duration-[1200ms] ease-out group-hover:scale-105',
            imageClassName,
          )}
        />
      )}

      {/* ---------- Optional caption on hover ---------- */}
      {caption && (
        <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-canvas-deep/80 px-4 py-3 text-sm text-ink opacity-0 transition-opacity duration-500 group-hover:opacity-100">
          {caption}
        </figcaption>
      )}
    </figure>
  )
}
