import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'
import { cn } from '../../utils/cn'

// ========== Dialog window ==========
// Closes with Esc, the X button or a click on the dark background.
// Focus moves into the dialog and returns to the button that opened it.

const widths = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl' }

// Open dialogs, newest last: only the top one reacts to Esc, and the page scrolls again when all are closed.
const openDialogs = []

export default function Modal({ title, description, size = 'md', onClose, footer, children }) {
  const titleId = useId()
  const panelRef = useRef(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    const previouslyFocused = document.activeElement
    const firstField = panelRef.current?.querySelector('input, select, textarea, button:not([data-close])')
    ;(firstField ?? panelRef.current)?.focus()

    openDialogs.push(titleId)
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event) {
      if (event.key === 'Escape' && openDialogs.at(-1) === titleId) onCloseRef.current()
    }
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      openDialogs.splice(openDialogs.indexOf(titleId), 1)
      if (openDialogs.length === 0) document.body.style.overflow = ''
      previouslyFocused?.focus?.()
    }
  }, [titleId])

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 animate-fade-in bg-black/60" onClick={() => onCloseRef.current()} aria-hidden="true" />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          'relative flex max-h-[92dvh] w-full animate-slide-up flex-col rounded-t-2xl border border-line bg-canvas shadow-2xl shadow-black/40 outline-none sm:rounded-2xl',
          widths[size],
        )}
      >
        <header className="flex items-start justify-between gap-4 border-b border-line/70 px-5 py-4 sm:px-6">
          <div>
            <h2 id={titleId} className="font-sans text-base font-semibold tracking-normal text-ink">
              {title}
            </h2>
            {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
          </div>
          <button
            type="button"
            data-close
            onClick={onClose}
            className="-mr-1 rounded-md p-1 text-muted transition-colors hover:text-ink"
            aria-label="Close"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>

        {footer && (
          <footer className="flex flex-col-reverse gap-2 border-t border-line/70 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            {footer}
          </footer>
        )}
      </div>
    </div>
  )
}
