// Shared option lists and labels for trips, bookings and fares.
export const TRIP_STATUSES = [
  { id: 'scheduled', label: 'Scheduled' },
  { id: 'boarding', label: 'Boarding' },
  { id: 'departed', label: 'Departed' },
  { id: 'arrived', label: 'Arrived' },
  { id: 'cancelled', label: 'Cancelled' }
]

export const BOOKING_STATUSES = [
  { id: 'pending', label: 'Pending' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'cancelled', label: 'Cancelled' },
  { id: 'expired', label: 'Expired' },
  { id: 'refunded', label: 'Refunded' }
]

export const BOOKING_CHANNELS = [
  { id: 'online', label: 'Online' },
  { id: 'terminal_counter', label: 'Counter' },
  { id: 'agent', label: 'Agent' }
]

export const CHANNEL_LABELS = { online: 'Online', terminal_counter: 'Counter', agent: 'Agent' }

/** 'standard' is the only fare type the spec confirms; the rest are accepted as free text by the API. Confirm the list with the backend. */
export const FARE_TYPES = [
  { id: 'standard', label: 'Standard' },
  { id: 'child', label: 'Child' },
  { id: 'vip', label: 'VIP' }
]

export const fareTypeLabel = (id) => FARE_TYPES.find((f) => f.id === id)?.label || String(id || '').replace(/_/g, ' ')
