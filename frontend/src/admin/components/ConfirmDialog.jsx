import { useState } from 'react'
import AdminButton from './AdminButton'
import Modal from './Modal'

// ========== "Are you sure?" dialog ==========
// onConfirm can be async: the button shows a spinner until it finishes, then the dialog closes.

export default function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  onConfirm,
  onClose,
}) {
  const [isWorking, setIsWorking] = useState(false)

  async function handleConfirm() {
    setIsWorking(true)
    try {
      await onConfirm()
      onClose()
    } catch {
      setIsWorking(false)
    }
  }

  return (
    <Modal
      title={title}
      size="sm"
      onClose={isWorking ? () => {} : onClose}
      footer={
        <>
          <AdminButton onClick={onClose} disabled={isWorking}>
            {cancelLabel}
          </AdminButton>
          <AdminButton variant={tone === 'danger' ? 'danger' : 'primary'} isLoading={isWorking} onClick={handleConfirm}>
            {confirmLabel}
          </AdminButton>
        </>
      }
    >
      <p className="text-sm leading-relaxed text-muted">{message}</p>
    </Modal>
  )
}
