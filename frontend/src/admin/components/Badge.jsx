import { cn } from '../../utils/cn'

// ========== Small coloured labels ==========

const tones = {
  gold: 'bg-gold/15 text-gold ring-gold/30',
  sage: 'bg-sage/15 text-sage ring-sage/30',
  danger: 'bg-danger/15 text-danger ring-danger/30',
  muted: 'bg-ink/5 text-muted ring-line',
  ink: 'bg-ink/10 text-ink ring-ink/20',
}

export default function Badge({ tone = 'muted', className, children }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[0.7rem] font-medium whitespace-nowrap ring-1 ring-inset',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

// ---------- Reservation statuses ----------

export const RESERVATION_STATUSES = {
  pending: { label: 'Pending', tone: 'gold' },
  confirmed: { label: 'Confirmed', tone: 'sage' },
  cancelled: { label: 'Cancelled', tone: 'muted' },
  completed: { label: 'Completed', tone: 'ink' },
  no_show: { label: 'No-show', tone: 'danger' },
}

export function StatusBadge({ status }) {
  const { label, tone } = RESERVATION_STATUSES[status] ?? { label: status, tone: 'muted' }
  return <Badge tone={tone}>{label}</Badge>
}
