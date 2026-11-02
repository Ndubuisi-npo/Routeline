import { request } from './http'
import { adaptPublicTrip, adaptSeatMap, adaptBooking, adaptPayment, adaptPage } from './adapters'

// Everything here is unauthenticated, except holdSeats which attaches the booking
// to a signed-in customer when a customer token exists.

/**
 * GET /api/public/trips (origin, destination, origin_city, destination_city, date, passengers, operator, sort, page)
 * Only trips still selling (open, future, booking window open) come back, across every operator unless `operator` is set.
 */
export async function searchTrips(params = {}) {
  return adaptPage(await request('/api/public/trips', { query: params, auth: 'none' }), adaptPublicTrip)
}

export async function getPublicTrip(tripId) {
  const res = await request(`/api/public/trips/${tripId}`, { auth: 'none' })
  return adaptPublicTrip(res?.trip)
}

/** GET /api/public/trips/{trip}/seats. Also used by staff to pick seats when selling at the counter. */
export async function getTripSeats(tripId) {
  return adaptSeatMap(await request(`/api/public/trips/${tripId}/seats`, { auth: 'none' }))
}

/**
 * POST /api/public/bookings  Holds seats.
 * { trip_id, contact_name, contact_phone, contact_email, passengers: [{ seat_number, passenger_name, passenger_phone, fare_type }] }
 * 422 reason seat_taken when two customers pick the same seat.
 */
export async function holdSeats(payload) {
  const res = await request('/api/public/bookings', { method: 'POST', body: payload, auth: 'customer-optional' })
  return adaptBooking(res?.booking)
}

/** GET /api/public/bookings/{reference}?contact=  The phone or email used to book is required. */
export async function lookupBooking(reference, contact) {
  const res = await request(`/api/public/bookings/${encodeURIComponent(reference)}`, { query: { contact }, auth: 'none' })
  return adaptBooking(res?.booking)
}

/**
 * POST /api/public/bookings/{reference}/pay  { contact, callback_url }
 * -> payment { access_code, authorization_url, ... }. 422 when the booking is not awaiting payment, the hold expired, or no email is on file.
 */
export async function startPayment(reference, { contact, callback_url }) {
  const res = await request(`/api/public/bookings/${encodeURIComponent(reference)}/pay`, {
    method: 'POST',
    body: { contact, callback_url },
    auth: 'none'
  })
  return adaptPayment(res?.payment)
}

/**
 * POST /api/public/bookings/{reference}/verify-payment  { contact, payment_reference }
 * Safe to repeat. Resolves { payment, booking, message }; booking.status is 'confirmed' once Paystack reports success,
 * and payment.status stays 'pending' while the charge is unfinished.
 * Rejects with 409 when the charge succeeded but seats were released (needs a refund), 422 when no payment was started, 502 when Paystack is unreachable.
 */
export async function verifyPayment(reference, { contact, payment_reference }) {
  const res = await request(`/api/public/bookings/${encodeURIComponent(reference)}/verify-payment`, {
    method: 'POST',
    body: { contact, payment_reference },
    auth: 'none'
  })
  return { message: res?.message || '', payment: adaptPayment(res?.payment), booking: adaptBooking(res?.booking) }
}

/** POST /api/public/bookings/{reference}/cancel  { contact } */
export async function cancelPublicBooking(reference, { contact }) {
  const res = await request(`/api/public/bookings/${encodeURIComponent(reference)}/cancel`, {
    method: 'POST',
    body: { contact },
    auth: 'none'
  })
  return adaptBooking(res?.booking)
}
