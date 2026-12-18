import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Mail, MailOpen, Reply, Trash2 } from 'lucide-react'
import AdminButton from '../../components/AdminButton'
import Badge from '../../components/Badge'
import ConfirmDialog from '../../components/ConfirmDialog'
import { EmptyState, ErrorState, LoadingRows } from '../../components/DataState'
import Modal from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import Pagination from '../../components/Pagination'
import { useToast } from '../../context/ToastContext'
import { useResource } from '../../hooks/useResource'
import { getErrorMessage } from '../../utils/errors'
import { formatDateTime } from '../../utils/format'
import { PAGE_SIZE, deleteMessage, listMessages, setMessageRead } from '../../../services/admin/messageApi'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { cn } from '../../../utils/cn'

// ========== Full message ==========

function MessageDetail({ message, isUpdating, onToggleRead, onDelete, onClose }) {
  return (
    <Modal
      title={message.name}
      description={formatDateTime(message.created_at)}
      onClose={onClose}
      footer={
        <>
          <AdminButton variant="danger-ghost" icon={Trash2} onClick={() => onDelete(message)}>
            Delete
          </AdminButton>
          <AdminButton icon={message.is_read ? Mail : MailOpen} isLoading={isUpdating} onClick={() => onToggleRead(message)}>
            {message.is_read ? 'Mark as unread' : 'Mark as read'}
          </AdminButton>
          <a
            href={`mailto:${message.email}?subject=${encodeURIComponent('Your message to La Dolce')}`}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-on-accent transition-colors hover:bg-accent-strong"
          >
            <Reply className="size-4" aria-hidden="true" />
            Reply by email
          </a>
        </>
      }
    >
      <p className="mb-4 text-sm">
        <a href={`mailto:${message.email}`} className="text-accent hover:underline">
          {message.email}
        </a>
        <span className="ml-2">{message.is_read ? <Badge>Read</Badge> : <Badge tone="gold">Unread</Badge>}</span>
      </p>
      <p className="rounded-lg border border-line/70 bg-surface/40 p-4 text-sm leading-relaxed whitespace-pre-line text-ink">
        {message.message}
      </p>
    </Modal>
  )
}

// ========== Page ==========

const FILTERS = [
  { value: false, label: 'All' },
  { value: true, label: 'Unread' },
]

export default function Messages() {
  useDocumentTitle('Messages')
  const toast = useToast()
  const location = useLocation()
  const [unreadOnly, setUnreadOnly] = useState(Boolean(location.state?.unreadOnly))
  const [page, setPage] = useState(1)
  const { data, isLoading, error, reload, setData } = useResource(
    () => listMessages({ unreadOnly, page }),
    [unreadOnly, page],
  )
  const [openMessage, setOpenMessage] = useState(null)
  const [toDelete, setToDelete] = useState(null)
  const [updatingId, setUpdatingId] = useState(null)

  async function toggleRead(message) {
    setUpdatingId(message.id)
    try {
      const updated = await setMessageRead(message.id, !message.is_read)
      setData((current) => ({
        ...current,
        items: current.items.map((entry) => (entry.id === updated.id ? updated : entry)),
      }))
      setOpenMessage((current) => (current?.id === updated.id ? updated : current))
      toast.success(updated.is_read ? 'Message marked as read.' : 'Message marked as unread.')
    } catch (updateError) {
      toast.error(getErrorMessage(updateError))
    } finally {
      setUpdatingId(null)
    }
  }

  async function removeMessage(message) {
    try {
      await deleteMessage(message.id)
      toast.success('Message deleted.')
      setOpenMessage(null)
      reload()
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError))
      throw deleteError
    }
  }

  return (
    <>
      <PageHeader title="Messages" description="Questions and requests sent through the contact form." />

      <div role="group" aria-label="Show" className="mb-5 inline-flex rounded-lg bg-canvas-deep/70 p-1">
        {FILTERS.map((filter) => (
          <button
            key={filter.label}
            type="button"
            aria-pressed={unreadOnly === filter.value}
            onClick={() => {
              setUnreadOnly(filter.value)
              setPage(1)
            }}
            className={cn(
              'rounded-md px-4 py-1.5 text-xs font-medium transition-colors duration-200',
              unreadOnly === filter.value ? 'bg-accent text-on-accent' : 'text-muted hover:text-ink',
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {isLoading && !data && <LoadingRows rows={4} label="Loading messages" />}
      {error && <ErrorState error={error} onRetry={reload} />}

      {data && !error && (
        <div className={isLoading ? 'opacity-60 transition-opacity' : undefined}>
          {data.items.length === 0 ? (
            <EmptyState title={unreadOnly ? 'No unread messages' : 'No messages yet'} description="New messages from the website will appear here." />
          ) : (
            <ul className="divide-y divide-line/60 overflow-hidden rounded-xl border border-line/80">
              {data.items.map((message) => (
                <li
                  key={message.id}
                  className={cn('flex items-start gap-3 px-4 py-3.5', message.is_read ? 'bg-surface/30' : 'bg-surface/80')}
                >
                  <span
                    className={cn('mt-2 size-2 shrink-0 rounded-full', message.is_read ? 'bg-transparent' : 'bg-gold')}
                    aria-hidden="true"
                  />
                  <button type="button" onClick={() => setOpenMessage(message)} className="min-w-0 flex-1 text-left">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <span className={cn('text-sm', message.is_read ? 'text-ink/80' : 'font-semibold text-ink')}>
                        {message.name}
                        {!message.is_read && <span className="sr-only"> (unread)</span>}
                      </span>
                      <span className="text-xs text-muted">{formatDateTime(message.created_at)}</span>
                    </span>
                    <span className="block text-xs text-muted">{message.email}</span>
                    <span className={cn('mt-1 line-clamp-2 block text-sm', message.is_read ? 'text-muted' : 'text-ink/90')}>
                      {message.message}
                    </span>
                  </button>
                  <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
                    <AdminButton
                      size="icon"
                      variant="ghost"
                      icon={message.is_read ? Mail : MailOpen}
                      isLoading={updatingId === message.id}
                      onClick={() => toggleRead(message)}
                      aria-label={message.is_read ? `Mark message from ${message.name} as unread` : `Mark message from ${message.name} as read`}
                      title={message.is_read ? 'Mark as unread' : 'Mark as read'}
                    />
                    <AdminButton
                      size="icon"
                      variant="danger-ghost"
                      icon={Trash2}
                      onClick={() => setToDelete(message)}
                      aria-label={`Delete message from ${message.name}`}
                      title="Delete"
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Pagination page={data.page} pageSize={PAGE_SIZE} total={data.total} onChange={setPage} />
        </div>
      )}

      {openMessage && (
        <MessageDetail
          message={openMessage}
          isUpdating={updatingId === openMessage.id}
          onToggleRead={toggleRead}
          onDelete={setToDelete}
          onClose={() => setOpenMessage(null)}
        />
      )}
      {toDelete && (
        <ConfirmDialog
          title="Delete message?"
          message={`Are you sure you want to delete the message from ${toDelete.name}? This cannot be undone.`}
          confirmLabel="Delete message"
          onConfirm={() => removeMessage(toDelete)}
          onClose={() => setToDelete(null)}
        />
      )}
    </>
  )
}
