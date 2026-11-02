import { request, fetchAllPages } from './http'
import { adaptTrip, adaptTicket, adaptPage } from './adapters'

/** GET /api/trips  (status, route_id, from, to, page). Soonest departure first. */
export async function listTrips({ status, route_id, from, to, page = 1 } = {}) {
  return adaptPage(await request('/api/trips', { query: { status, route_id, from, to, page } }), adaptTrip)
}

export const listAllTrips = (params = {}) => fetchAllPages((page) => listTrips({ ...params, page }))

/**
 * POST /api/trips  { route_id, vehicle_id, departure_at, arrival_estimate_at, base_fare?, currency, booking_closes_at, status }
 * Omit base_fare to snapshot the route's current standard fare. 422 when the vehicle is not road ready or is double-booked.
 */
export async function publishTrip(payload) {
  const res = await request('/api/trips', { method: 'POST', body: payload })
  return adaptTrip(res?.trip || res?.data)
}

/**
 * PUT /api/trips/{id}. Include required route, vehicle, and schedule fields.
 * Only send base_fare when the operator edited it on purpose:
 * the fare snapshot is replaced only when it is supplied, so rescheduling never reprices sold seats.
 */
export async function updateTrip(id, payload) {
  const res = await request(`/api/trips/${id}`, { method: 'PUT', body: payload })
  return adaptTrip(res?.trip || res?.data)
}

export function updateTripStatus(trip, status) {
  return updateTrip(trip.id, {
    route_id: trip.route_id || trip.route?.id,
    vehicle_id: trip.vehicle_id || trip.vehicle?.id,
    departure_at: trip.departure_at,
    arrival_estimate_at: trip.arrival_estimate_at,
    status
  })
}

export function deleteTrip(id) {
  return request(`/api/trips/${id}`, { method: 'DELETE' })
}

/** GET /api/trips/{id}/manifest -> { trip, passengers[], summary: { expected, checked_in, seats_available } } */
export async function getManifest(tripId) {
  const res = await request(`/api/trips/${tripId}/manifest`)
  return {
    trip: adaptTrip(res?.trip),
    passengers: (res?.passengers || []).map(adaptTicket),
    summary: {
      expected: res?.summary?.expected || 0,
      checked_in: res?.summary?.checked_in || 0,
      seats_available: res?.summary?.seats_available || 0
    }
  }
}

/**
 * POST /api/trips/{trip}/check-in with exactly one of { checkin_code | ticket_number | seat_number }.
 * 422 reason ticket_not_confirmed when the booking is unpaid; 404 when the ticket is not on this trip.
 */
export async function checkInPassenger(tripId, identifier) {
  const res = await request(`/api/trips/${tripId}/check-in`, { method: 'POST', body: identifier })
  return { message: res?.message || '', ticket: res?.ticket ? adaptTicket(res.ticket) : null }
}

/**
 * Picks the right field for what an operator typed: a seat like 12A, a ticket number like TKT-..., else a check-in code.
 */
export function identifierFromInput(input) {
  const q = String(input || '').trim().toUpperCase()
  if (/^TKT-/.test(q)) return { ticket_number: q }
  if (/^\d{1,3}[A-H]$/.test(q)) return { seat_number: q }
  return { checkin_code: q }
}
