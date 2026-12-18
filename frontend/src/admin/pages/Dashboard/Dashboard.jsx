import { Link } from 'react-router-dom'
import {
  CalendarCheck,
  CalendarDays,
  Hourglass,
  Mail,
  RefreshCw,
  Star,
  Users,
  UtensilsCrossed,
} from 'lucide-react'
import AdminButton from '../../components/AdminButton'
import { StatusBadge } from '../../components/Badge'
import { EmptyState, ErrorState, Skeleton } from '../../components/DataState'
import PageHeader from '../../components/PageHeader'
import { useAdminAuth } from '../../context/AdminAuthContext'
import { useResource } from '../../hooks/useResource'
import { formatDay, pluralize } from '../../utils/format'
import { getDashboard } from '../../../services/admin/dashboardApi'
import { listReservations } from '../../../services/admin/reservationApi'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { todayISO } from '../../../utils/date'
import { cn } from '../../../utils/cn'

// ========== One number card ==========
// Cards with a link open the matching filtered list.

function StatCard({ label, value, detail, icon: Icon, to, state, highlight }) {
  const content = (
    <>
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-muted">{label}</p>
        <Icon className={cn('size-4', highlight ? 'text-gold' : 'text-muted')} aria-hidden="true" />
      </div>
      <p className={cn('mt-3 font-serif text-4xl leading-none', highlight ? 'text-gold' : 'text-ink')}>{value}</p>
      {detail && <p className="mt-2 text-xs text-muted">{detail}</p>}
    </>
  )

  const classes = 'block rounded-xl border border-line/80 bg-surface/70 p-4 shadow-sm shadow-black/10 sm:p-5'
  if (!to) return <div className={classes}>{content}</div>

  return (
    <Link to={to} state={state} className={cn(classes, 'transition-colors duration-200 hover:border-accent/50')}>
      {content}
    </Link>
  )
}

function StatGridSkeleton() {
  return (
    <div role="status" aria-label="Loading dashboard" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {Array.from({ length: 8 }, (_, index) => (
        <Skeleton key={index} className="h-28" />
      ))}
    </div>
  )
}

// ========== Next 7 days ==========

function WeekLoad({ days }) {
  const busiest = Math.max(1, ...days.map((day) => day.guests))

  return (
    <ul className="space-y-2.5">
      {days.map((day, index) => (
        <li key={day.date} className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-3 text-sm">
          <span className={cn(index === 0 ? 'font-medium text-ink' : 'text-muted')}>
            {index === 0 ? 'Today' : formatDay(day.date)}
          </span>
          <span className="h-2 overflow-hidden rounded-full bg-ink/[0.06]">
            <span
              className="block h-full rounded-full bg-accent/70"
              style={{ width: `${(day.guests / busiest) * 100}%` }}
            />
          </span>
          <span className="w-28 text-right text-xs text-muted">
            {pluralize(day.reservations, 'booking')} · {day.guests}
          </span>
        </li>
      ))}
    </ul>
  )
}

// ========== Today's bookings ==========

function TodayList({ today }) {
  const { data, isLoading, error, reload } = useResource(
    () => listReservations({ date: today, pageSize: 50 }),
    [today],
  )

  if (isLoading && !data) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-11" />
        ))}
      </div>
    )
  }
  if (error) return <ErrorState error={error} onRetry={reload} />
  if (data.items.length === 0) return <EmptyState title="No reservations today" />

  return (
    <ul className="divide-y divide-line/60">
      {data.items.map((reservation) => (
        <li key={reservation.id} className="flex items-center gap-3 py-2.5 text-sm">
          <span className="w-12 font-medium text-ink tabular-nums">{reservation.reservation_time}</span>
          <span className="min-w-0 flex-1 truncate text-ink">{reservation.customer_name}</span>
          <span className="flex items-center gap-1 text-xs text-muted">
            <Users className="size-3.5" aria-hidden="true" />
            {reservation.guests}
          </span>
          <StatusBadge status={reservation.status} />
        </li>
      ))}
    </ul>
  )
}

// ========== Page ==========

export default function Dashboard() {
  useDocumentTitle('Admin dashboard')
  const { admin } = useAdminAuth()
  const today = todayISO()
  const { data: stats, isLoading, error, reload } = useResource(() => getDashboard(today), [today])

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={`Welcome back${admin?.name ? `, ${admin.name}` : ''}. Here is how today looks.`}
        actions={
          <AdminButton size="sm" icon={RefreshCw} onClick={reload} isLoading={isLoading && Boolean(stats)}>
            Refresh
          </AdminButton>
        }
      />

      {/* ---------- Numbers ---------- */}
      {isLoading && !stats && <StatGridSkeleton />}
      {error && <ErrorState error={error} onRetry={reload} />}

      {stats && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <StatCard
              label="Today's reservations"
              value={stats.todayReservations}
              detail={pluralize(stats.todayGuests, 'guest')}
              icon={CalendarDays}
              to="/admin/reservations"
              state={{ view: 'today' }}
            />
            <StatCard
              label="Pending"
              value={stats.pendingReservations}
              detail="Waiting for confirmation"
              icon={Hourglass}
              to="/admin/reservations"
              state={{ view: 'upcoming', status: 'pending' }}
              highlight={stats.pendingReservations > 0}
            />
            <StatCard
              label="Confirmed"
              value={stats.confirmedReservations}
              detail="Today and upcoming"
              icon={CalendarCheck}
              to="/admin/reservations"
              state={{ view: 'upcoming', status: 'confirmed' }}
            />
            <StatCard
              label="All reservations"
              value={stats.totalReservations}
              detail={`${stats.upcomingReservations} still to come`}
              icon={CalendarDays}
              to="/admin/reservations"
              state={{ view: 'all' }}
            />
            <StatCard
              label="Unread messages"
              value={stats.unreadMessages}
              detail="From the contact form"
              icon={Mail}
              to="/admin/messages"
              state={{ unreadOnly: true }}
              highlight={stats.unreadMessages > 0}
            />
            <StatCard
              label="Menu items"
              value={stats.menuItems}
              detail={stats.unavailableItems ? `${stats.unavailableItems} unavailable` : 'All available'}
              icon={UtensilsCrossed}
              to="/admin/menu"
            />
            <StatCard
              label="Visible reviews"
              value={stats.visibleReviews}
              detail="Shown on the website"
              icon={Star}
              to="/admin/reviews"
            />
          </div>

          {/* ---------- Today + week ---------- */}
          <div className="mt-6 grid gap-4 lg:grid-cols-5">
            <section className="rounded-xl border border-line/80 bg-surface/70 p-5 lg:col-span-3">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-sans text-sm font-semibold tracking-normal text-ink">Today</h2>
                <Link to="/admin/reservations" state={{ view: 'today' }} className="text-xs text-accent hover:underline">
                  Manage
                </Link>
              </div>
              <TodayList today={today} />
            </section>

            <section className="rounded-xl border border-line/80 bg-surface/70 p-5 lg:col-span-2">
              <h2 className="mb-4 font-sans text-sm font-semibold tracking-normal text-ink">Next 7 days</h2>
              <WeekLoad days={stats.nextDays} />
              <p className="mt-4 text-xs text-muted">Pending and confirmed bookings · guests</p>
            </section>
          </div>
        </>
      )}
    </>
  )
}
