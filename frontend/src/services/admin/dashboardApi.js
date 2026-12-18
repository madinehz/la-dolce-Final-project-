import { adminRequest, apiRequest } from '../api'

// ========== Dashboard numbers ==========
// GET /api/admin/dashboard covers today, pending and unread messages.
// The other counts come from list endpoints (their "total"), so nothing is invented here.

function countReservations(params) {
  return adminRequest('/admin/reservations', { params: { ...params, page_size: 1 } }).then((page) => page.total)
}

export async function getDashboard(today) {
  const [summary, confirmed, total, menuItems, visibleReviews] = await Promise.all([
    adminRequest('/admin/dashboard'),
    countReservations({ status: 'confirmed', date_from: today }),
    countReservations({}),
    adminRequest('/admin/menu/items'),
    apiRequest('/reviews'),
  ])

  return {
    todayReservations: summary.today_reservations,
    todayGuests: summary.today_guests,
    pendingReservations: summary.pending_reservations,
    upcomingReservations: summary.upcoming_reservations,
    confirmedReservations: confirmed,
    totalReservations: total,
    unreadMessages: summary.unread_messages,
    menuItems: menuItems.length,
    unavailableItems: menuItems.filter((item) => !item.is_available).length,
    visibleReviews: visibleReviews.length,
    nextDays: summary.next_7_days,
  }
}
