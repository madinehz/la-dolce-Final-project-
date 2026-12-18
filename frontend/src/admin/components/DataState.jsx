import { CircleAlert, Inbox, RefreshCw } from 'lucide-react'
import AdminButton from './AdminButton'
import { getErrorMessage } from '../utils/errors'
import { cn } from '../../utils/cn'

// ========== Loading, error and empty states ==========

export function Skeleton({ className }) {
  return <div className={cn('animate-pulse rounded-md bg-ink/[0.07]', className)} aria-hidden="true" />
}

export function LoadingRows({ rows = 5, label = 'Loading…' }) {
  return (
    <div role="status" aria-label={label} className="space-y-3">
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className="h-14 w-full" />
      ))}
    </div>
  )
}

export function ErrorState({ error, onRetry }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-xl border border-danger/30 bg-danger/5 px-6 py-10 text-center">
      <CircleAlert className="size-6 text-danger" aria-hidden="true" />
      <p className="max-w-md text-sm text-ink">{getErrorMessage(error, 'We could not load this page.')}</p>
      {onRetry && (
        <AdminButton size="sm" icon={RefreshCw} onClick={onRetry}>
          Try again
        </AdminButton>
      )}
    </div>
  )
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-line px-6 py-12 text-center">
      <Inbox className="size-6 text-muted" aria-hidden="true" />
      <p className="text-sm font-medium text-ink">{title}</p>
      {description && <p className="max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
