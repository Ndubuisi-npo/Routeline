import { ApiError } from '../api/http'

/** Friendly copy for the backend's 422 `reason` codes plus the codes used inside the UI. */
export const REASONS = {
  seat_taken: {
    title: 'Seat no longer available',
    action: 'The seat map has been refreshed. Pick another seat to continue.'
  },
  licence_expired: {
    title: 'Driver licence expired',
    action: 'Choose another driver or update the licence on the driver profile.'
  },
  vehicle_incompatible: {
    title: 'Vehicle not compatible',
    action: 'Pick a road-ready vehicle the driver is licensed for.'
  },
  schedule_overlap: {
    title: 'Schedule conflict',
    action: 'Move the trip times or choose a different driver.'
  },
  ticket_not_confirmed: {
    title: 'Booking unpaid',
    action: 'Take payment and confirm the booking before boarding.'
  },
  vehicle_unavailable: {
    title: 'Vehicle unavailable',
    action: 'Choose another vehicle or change the departure window.'
  },
  booking_closed: {
    title: 'Bookings closed',
    action: 'This departure no longer accepts bookings. Choose another trip.'
  },
  hold_expired: {
    title: 'Hold expired',
    action: 'The seats were released. Create a new booking.'
  },
  not_pending: {
    title: 'Booking is not pending',
    action: 'Only held bookings can be marked as paid.'
  },
  already_checked_in: {
    title: 'Already checked in',
    action: 'This passenger has already boarded.'
  },
  ticket_not_found: {
    title: 'Ticket not on this trip',
    action: 'Check the departure, or look the booking up by reference.'
  }
}

/**
 * Turns anything thrown by an API call into { status, message, reason, title, action, field }.
 * Safe to call with non-ApiError values.
 */
export function describeError(error) {
  if (!(error instanceof ApiError)) {
    return { status: 0, message: error?.message || 'Something went wrong.', reason: null, title: null, action: null, field: null }
  }
  const known = error.reason ? REASONS[error.reason] : null
  const firstField = error.errors ? Object.keys(error.errors)[0] : null
  return {
    status: error.status,
    message: error.message,
    reason: error.reason,
    title: known?.title || null,
    action: known?.action || null,
    field: firstField
  }
}
