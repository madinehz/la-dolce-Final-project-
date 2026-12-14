import { cn } from '../../utils/cn'

// ========== Image with rounded frame and hover zoom ==========

export default function ImageCard({
  src,
  alt,
  zoom = true,
  priority = false,
  rounded = 'rounded-2xl',
  className,
  imageClassName,
}) {
  return (
    <figure className={cn('group relative overflow-hidden bg-band', rounded, className)}>
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className={cn(
          'h-full w-full object-cover',
          zoom && 'transition-transform duration-[1200ms] ease-out group-hover:scale-105',
          imageClassName,
        )}
      />
    </figure>
  )
}