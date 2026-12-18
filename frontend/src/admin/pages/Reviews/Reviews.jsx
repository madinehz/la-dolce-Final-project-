import { useState } from 'react'
import { Pencil, Plus, Star, Trash2 } from 'lucide-react'
import AdminButton from '../../components/AdminButton'
import Badge from '../../components/Badge'
import ConfirmDialog from '../../components/ConfirmDialog'
import { EmptyState, ErrorState, LoadingRows } from '../../components/DataState'
import PageHeader from '../../components/PageHeader'
import Pagination from '../../components/Pagination'
import { Switch } from '../../components/fields'
import { useToast } from '../../context/ToastContext'
import { useResource } from '../../hooks/useResource'
import { getErrorMessage } from '../../utils/errors'
import { formatDateTime } from '../../utils/format'
import {
  PAGE_SIZE,
  createReview,
  deleteReview,
  listReviews,
  setReviewVisibility,
  updateReview,
} from '../../../services/admin/reviewApi'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { getInitials } from '../../../utils/format'
import { cn } from '../../../utils/cn'
import ReviewForm from './ReviewForm'

// ========== Stars ==========

function Stars({ rating }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          className={cn('size-3.5', index < rating ? 'fill-gold text-gold' : 'text-line')}
          aria-hidden="true"
        />
      ))}
    </span>
  )
}

// ========== Photo or initials ==========

function Avatar({ name, url }) {
  const [hasFailed, setHasFailed] = useState(false)

  if (url && !hasFailed) {
    return <img src={url} alt="" onError={() => setHasFailed(true)} className="size-10 shrink-0 rounded-full object-cover" />
  }
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent/20 text-xs font-semibold text-accent">
      {getInitials(name)}
    </span>
  )
}

// ========== One review ==========

function ReviewCard({ review, isToggling, onToggle, onEdit, onDelete }) {
  return (
    <li
      className={cn(
        'flex flex-col rounded-xl border bg-surface/60 p-4',
        review.is_visible ? 'border-line/80' : 'border-dashed border-line bg-canvas-deep/40',
      )}
    >
      <div className="flex items-start gap-3">
        <Avatar name={review.customer_name} url={review.avatar_url} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium text-ink">{review.customer_name}</p>
            {!review.is_visible && <Badge>Hidden</Badge>}
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-2">
            <Stars rating={review.rating} />
            <span className="text-xs text-muted">{formatDateTime(review.created_at)}</span>
          </div>
        </div>
      </div>

      <p className={cn('mt-3 flex-1 text-sm leading-relaxed', review.is_visible ? 'text-ink/90' : 'text-muted')}>
        “{review.review_text}”
      </p>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-line/60 pt-3">
        <Switch
          checked={review.is_visible}
          onChange={() => onToggle(review)}
          disabled={isToggling}
          label={review.is_visible ? 'Visible' : 'Hidden'}
        />
        <div className="flex gap-1">
          <AdminButton size="icon" variant="ghost" icon={Pencil} onClick={() => onEdit(review)} aria-label={`Edit review by ${review.customer_name}`} title="Edit" />
          <AdminButton
            size="icon"
            variant="danger-ghost"
            icon={Trash2}
            onClick={() => onDelete(review)}
            aria-label={`Delete review by ${review.customer_name}`}
            title="Delete"
          />
        </div>
      </div>
    </li>
  )
}

// ========== Page ==========

export default function Reviews() {
  useDocumentTitle('Reviews')
  const toast = useToast()
  const [page, setPage] = useState(1)
  const { data, isLoading, error, reload, setData } = useResource(() => listReviews(page), [page])
  const [dialog, setDialog] = useState(null)
  const [togglingId, setTogglingId] = useState(null)

  const closeDialog = () => setDialog(null)

  async function saveReview(review, payload) {
    if (review) await updateReview(review.id, payload)
    else await createReview(payload)
    toast.success(review ? 'Review updated.' : 'Review added.')
    closeDialog()
    reload()
  }

  async function removeReview(review) {
    try {
      await deleteReview(review.id)
      toast.success('Review deleted.')
      reload()
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError))
      throw deleteError
    }
  }

  async function toggleVisibility(review) {
    setTogglingId(review.id)
    try {
      const updated = await setReviewVisibility(review.id, !review.is_visible)
      setData((current) => ({
        ...current,
        items: current.items.map((entry) => (entry.id === updated.id ? updated : entry)),
      }))
      toast.success('Review visibility updated.')
    } catch (toggleError) {
      toast.error(getErrorMessage(toggleError))
    } finally {
      setTogglingId(null)
    }
  }

  const visibleCount = data?.items.filter((review) => review.is_visible).length ?? 0

  return (
    <>
      <PageHeader
        title="Reviews"
        description="Only visible reviews appear on the website."
        actions={
          <AdminButton variant="primary" icon={Plus} onClick={() => setDialog({ type: 'form' })}>
            Add review
          </AdminButton>
        }
      />

      {isLoading && !data && <LoadingRows rows={4} label="Loading reviews" />}
      {error && <ErrorState error={error} onRetry={reload} />}

      {data && !error && (
        <>
          {data.items.length === 0 ? (
            <EmptyState title="No reviews yet" description="Add the first review to show it on the website." />
          ) : (
            <>
              <p className="mb-3 text-xs text-muted">
                {visibleCount} of {data.items.length} on this page visible
              </p>
              <ul className="grid gap-4 md:grid-cols-2">
                {data.items.map((review) => (
                  <ReviewCard
                    key={review.id}
                    review={review}
                    isToggling={togglingId === review.id}
                    onToggle={toggleVisibility}
                    onEdit={(selected) => setDialog({ type: 'form', review: selected })}
                    onDelete={(selected) => setDialog({ type: 'delete', review: selected })}
                  />
                ))}
              </ul>
            </>
          )}
          <Pagination page={data.page} pageSize={PAGE_SIZE} total={data.total} onChange={setPage} />
        </>
      )}

      {dialog?.type === 'form' && (
        <ReviewForm review={dialog.review} onSave={(payload) => saveReview(dialog.review, payload)} onClose={closeDialog} />
      )}
      {dialog?.type === 'delete' && (
        <ConfirmDialog
          title="Delete review?"
          message={`Are you sure you want to delete the review by ${dialog.review.customer_name}? To keep it but remove it from the website, hide it instead.`}
          confirmLabel="Delete review"
          onConfirm={() => removeReview(dialog.review)}
          onClose={closeDialog}
        />
      )}
    </>
  )
}
