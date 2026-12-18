import { useState } from 'react'
import ConfirmDialog from '../../components/ConfirmDialog'
import { useToast } from '../../context/ToastContext'
import { getErrorMessage } from '../../utils/errors'
import { changeReservationStatus } from '../../../services/admin/reservationApi'
import { ACTIONS } from './reservationActions'

// ========== Run a status change, asking first when needed ==========
// Returns run(reservation, action), the action in progress, and the dialog to render.

export function useReservationActions(onChanged) {
  const toast = useToast()
  const [busy, setBusy] = useState(null)
  const [pendingConfirm, setPendingConfirm] = useState(null)

  async function perform(reservation, action) {
    setBusy({ id: reservation.id, action })
    try {
      const updated = await changeReservationStatus(reservation.id, action)
      toast.success(ACTIONS[action].success)
      onChanged(updated)
    } catch (error) {
      toast.error(getErrorMessage(error))
      throw error
    } finally {
      setBusy(null)
    }
  }

  function run(reservation, action) {
    if (ACTIONS[action].confirm) {
      setPendingConfirm({ reservation, action })
      return
    }
    perform(reservation, action).catch(() => {})
  }

  const dialog = pendingConfirm && (
    <ConfirmDialog
      {...ACTIONS[pendingConfirm.action].confirm}
      message={`${pendingConfirm.reservation.customer_name} · ${pendingConfirm.reservation.reservation_date} at ${pendingConfirm.reservation.reservation_time}. ${ACTIONS[pendingConfirm.action].confirm.message}`}
      onConfirm={() => perform(pendingConfirm.reservation, pendingConfirm.action)}
      onClose={() => setPendingConfirm(null)}
    />
  )

  return { run, busy, dialog }
}
