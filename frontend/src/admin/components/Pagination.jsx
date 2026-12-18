import { ChevronLeft, ChevronRight } from 'lucide-react'
import AdminButton from './AdminButton'

// ========== Previous / next page controls ==========

export default function Pagination({ page, pageSize, total, onChange }) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  if (pageCount <= 1) return null

  const first = (page - 1) * pageSize + 1
  const last = Math.min(page * pageSize, total)

  return (
    <nav aria-label="Pagination" className="mt-4 flex items-center justify-between gap-3 text-sm text-muted">
      <p>
        {first}–{last} of {total}
      </p>
      <div className="flex gap-2">
        <AdminButton size="sm" icon={ChevronLeft} disabled={page <= 1} onClick={() => onChange(page - 1)}>
          Previous
        </AdminButton>
        <AdminButton size="sm" disabled={page >= pageCount} onClick={() => onChange(page + 1)}>
          Next
          <ChevronRight className="size-4" aria-hidden="true" />
        </AdminButton>
      </div>
    </nav>
  )
}
