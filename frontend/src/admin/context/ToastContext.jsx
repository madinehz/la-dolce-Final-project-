import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { CircleAlert, CircleCheck, X } from 'lucide-react'
import { cn } from '../../utils/cn'

// ========== Short success / error notifications ==========
// Usage: const toast = useToast(); toast.success('Settings saved.')

const ToastContext = createContext(null)
const DISPLAY_MS = 3500

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(1)

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const show = useCallback(
    (tone, message) => {
      const id = nextId.current++
      setToasts((current) => [...current.slice(-2), { id, tone, message }])
      setTimeout(() => dismiss(id), DISPLAY_MS)
    },
    [dismiss],
  )

  const api = useMemo(
    () => ({ success: (message) => show('success', message), error: (message) => show('error', message) }),
    [show],
  )

  return (
    <ToastContext.Provider value={api}>
      {children}

      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-[70] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:items-end"
      >
        {toasts.map((toast) => {
          const Icon = toast.tone === 'success' ? CircleCheck : CircleAlert
          return (
            <div
              key={toast.id}
              role={toast.tone === 'error' ? 'alert' : 'status'}
              className={cn(
                'pointer-events-auto flex w-full max-w-sm animate-slide-up items-start gap-3 rounded-lg border bg-canvas-deep px-4 py-3 text-sm shadow-lg shadow-black/30',
                toast.tone === 'success' ? 'border-sage/40' : 'border-danger/50',
              )}
            >
              <Icon
                className={cn('mt-0.5 size-4 shrink-0', toast.tone === 'success' ? 'text-sage' : 'text-danger')}
                aria-hidden="true"
              />
              <p className="flex-1 text-ink">{toast.message}</p>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                className="text-muted transition-colors hover:text-ink"
                aria-label="Dismiss notification"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}
