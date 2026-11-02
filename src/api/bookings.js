import { request } from './http'
import { adaptBooking, adaptPage } from './adapters'

/**
 * GET /api/bookings (status, channel, trip_id, search, from, to, page)
 * -> { data, meta, summary: { total, by_status, seats_sold, confirmed_revenue } }
 * The summary covers every booking matching the filters. Render it, do not recompute it.
 */
export async function listBookings({ status, channel, trip_id, search, from, to, page = 1 } = {}) {
  const res = adaptPage(
    await request('/api/bookings', { query: { status, channel, trip_id, search: search?.trim(), from, to, page } }),
    adaptBooking
  )
  const s = res.summary || {}
  res.summary = {
    total: s.total || 0,
    by_status: { pending: 0, confirmed: 0, cancelled: 0, expired: 0, refunded: 0, ...(s.by_status || {}) },
    seats_sold: s.seats_sold || 0,
    confirmed_revenue: String(s.confirmed_revenue ?? 0)
  }
  return res
}

/**
 * POST /api/bookings  Sell at the counter or as an agent.
 * { trip_id, contact_name, contact_phone, contact_email?, channel: 'terminal_counter'|'agent', confirm, passengers: [{ seat_number, passenger_name, passenger_phone?, fare_type }] }
 * Pass confirm: true once cash or POS has been taken. 422 reason seat_taken when a seat is gone.
 */
export async function sellTicket(payload) {
  const res = await request('/api/bookings', { method: 'POST', body: payload })
  return adaptBooking(res?.booking)
}

/** POST /api/bookings/{reference}/confirm  Marks a held booking as paid (off-platform settlement). */
export async function confirmBooking(reference) {
  const res = await request(`/api/bookings/${encodeURIComponent(reference)}/confirm`, { method: 'POST' })
  return res?.booking ? adaptBooking(res.booking) : null
}

/** POST /api/bookings/{reference}/cancel  { refund } */
export async function cancelBooking(reference, { refund = false } = {}) {
  const res = await request(`/api/bookings/${encodeURIComponent(reference)}/cancel`, { method: 'POST', body: { refund } })
  return res?.booking ? adaptBooking(res.booking) : null
}
