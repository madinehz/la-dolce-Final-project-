import { cn } from '../../utils/cn'

// ========== Loading / error / empty messages for async content ==========

export default function StatusMessage({ isLoading, error, isEmpty, emptyText = 'Nothing to show yet.', className }) {
  if (!isLoading && !error && !isEmpty) return null

  let text = emptyText
  if (isLoading) text = 'Loading…'
  if (error) text = 'Something went wrong. Please try again later.'

  return (
    <p role="status" className={cn('py-16 text-center text-sm text-muted', isLoading && 'animate-pulse', className)}>
      {text}
    </p>
  )
}
