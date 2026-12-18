import { Mail, Phone } from 'lucide-react'
import AdminButton from '../../components/AdminButton'
import { StatusBadge } from '../../components/Badge'
import Modal from '../../components/Modal'
import { formatDateTime } from '../../utils/format'
import { formatLongDate } from '../../../utils/format'
import { ACTIONS, getAvailableActions } from './reservationActions'

// ========== Everything about one reservation ==========

function DetailGroup({ title, children }) {
  return (
    <section>
      <h3 className="mb-2 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold">{title}</h3>
      <dl className="divide-y divide-line/50 rounded-lg border border-line/70 bg-surface/40">{children}</dl>
    </section>
  )
}

function DetailRow({ label, children }) {
  return (
    <div className="flex flex-col gap-0.5 px-3 py-2.5 sm:flex-row sm:items-baseline sm:gap-4">
      <dt className="w-32 shrink-0 text-xs text-muted">{label}</dt>
      <dd className="min-w-0 text-sm break-words text-ink">{children}</dd>
    </div>
  )
}

export default function ReservationDetail({ reservation, busy, onAction, onClose }) {
  const actions = getAvailableActions(reservation.status)

  return (
    <Modal
      title={reservation.customer_name}
      description={`Reservation ${reservation.reference}`}
      onClose={onClose}
      footer={
        <>
          <AdminButton onClick={onClose}>Close</AdminButton>
          {actions.map((key) => {
            const action = ACTIONS[key]
            return (
              <AdminButton
                key={key}
                variant={action.danger ? 'danger-ghost' : key === 'confirm' ? 'primary' : 'secondary'}
                icon={action.icon}
                isLoading={busy?.id === reservation.id && busy.action === key}
                disabled={busy?.id === reservation.id}
                onClick={() => onAction(reservation, key)}
              >
                {action.label}
              </AdminButton>
            )
          })}
        </>
      }
    >
      <div className="space-y-5">
        <DetailGroup title="Customer">
          <DetailRow label="Name">{reservation.customer_name}</DetailRow>
          <DetailRow label="Email">
            <a href={`mailto:${reservation.email}`} className="inline-flex items-center gap-1.5 hover:text-accent">
              <Mail className="size-3.5 text-muted" aria-hidden="true" />
              {reservation.email}
            </a>
          </DetailRow>
          <DetailRow label="Phone">
            <a
              href={`tel:${reservation.phone.replace(/[^\d+]/g, '')}`}
              className="inline-flex items-center gap-1.5 hover:text-accent"
            >
              <Phone className="size-3.5 text-muted" aria-hidden="true" />
              {reservation.phone}
            </a>
          </DetailRow>
        </DetailGroup>

        <DetailGroup title="Reservation">
          <DetailRow label="Date">{formatLongDate(reservation.reservation_date)}</DetailRow>
          <DetailRow label="Time">
            {reservation.reservation_time} <span className="text-muted">· {reservation.duration_minutes} min</span>
          </DetailRow>
          <DetailRow label="Guests">{reservation.guests}</DetailRow>
          <DetailRow label="Status">
            <StatusBadge status={reservation.status} />
          </DetailRow>
          <DetailRow label="Special request">
            {reservation.special_request || <span className="text-muted">None</span>}
          </DetailRow>
        </DetailGroup>

        <DetailGroup title="System">
          <DetailRow label="Created">{formatDateTime(reservation.created_at)}</DetailRow>
          <DetailRow label="Last updated">{formatDateTime(reservation.updated_at)}</DetailRow>
        </DetailGroup>
      </div>
    </Modal>
  )
}
