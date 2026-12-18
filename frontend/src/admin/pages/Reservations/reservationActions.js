import { Ban, Check, CircleCheck, UserX } from 'lucide-react'

// ========== Which buttons each status shows ==========
// Mirrors the backend's allowed transitions so we never offer an impossible action.
// The backend still checks everything (for example "completed" only after the start time).

export const ACTIONS = {
  confirm: {
    label: 'Confirm',
    icon: Check,
    success: 'Reservation confirmed.',
  },
  complete: {
    label: 'Mark completed',
    icon: CircleCheck,
    success: 'Reservation marked as completed.',
  },
  noShow: {
    label: 'Mark no-show',
    icon: UserX,
    success: 'Reservation marked as no-show.',
    confirm: {
      title: 'Mark as no-show?',
      message: 'The guest did not arrive. This cannot be undone.',
      confirmLabel: 'Mark no-show',
    },
  },
  cancel: {
    label: 'Cancel',
    icon: Ban,
    danger: true,
    success: 'Reservation cancelled.',
    confirm: {
      title: 'Cancel reservation?',
      message: 'Are you sure you want to cancel this reservation? The table will be released for other guests.',
      confirmLabel: 'Cancel reservation',
      cancelLabel: 'Keep it',
    },
  },
}

const ACTIONS_BY_STATUS = {
  pending: ['confirm', 'cancel'],
  confirmed: ['complete', 'noShow', 'cancel'],
}

export function getAvailableActions(status) {
  return ACTIONS_BY_STATUS[status] ?? []
}
