import ImageCard from '../ui/ImageCard'
import { cn } from '../../utils/cn'

// ========== Editorial image grid with mixed tile sizes ==========

const tileSizes = {
  square: '',
  tall: 'row-span-2',
  wide: 'col-span-2',
  large: 'col-span-2 row-span-2',
}

export default function GalleryGrid({ images, showCaptions = false, className }) {
  return (
    <ul
      className={cn(
        'grid grid-flow-dense grid-cols-2 auto-rows-[150px] gap-3 sm:auto-rows-[200px] md:grid-cols-4 md:gap-4 lg:auto-rows-[230px]',
        className,
      )}
    >
      {images.map((image) => (
        <li key={image.id} className={cn('animate-fade-in', tileSizes[image.layout])}>
          <ImageCard
            src={image.src}
            alt={image.alt}
            caption={showCaptions ? image.alt : undefined}
            rounded="rounded-xl"
            className="h-full w-full"
          />
        </li>
      ))}
    </ul>
  )
}
