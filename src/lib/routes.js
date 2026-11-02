// Pure route helpers (no data). Dates are 'YYYY-MM-DD' strings as the API sends them.
import { toDateInput } from '../utils/datetime'

export const ROUTE_STATUSES = [
  { id: 'active', label: 'Active' },
  { id: 'seasonal', label: 'Seasonal' },
  { id: 'suspended', label: 'Suspended' }
]

export const ROUTE_STATUS_TONE = { active: 'green', seasonal: 'amber', suspended: 'neutral' }

export const routeLabel = (route) => `${route.origin_terminal?.city || '?'} → ${route.destination_terminal?.city || '?'}`

const day = (v) => (v ? String(v).slice(0, 10) : '')

/** Is a price row in effect on `on` (Date)? */
export function isPriceCurrent(p, on = new Date()) {
  const d = toDateInput(on)
  return (!p.effective_from || day(p.effective_from) <= d) && (!p.effective_to || day(p.effective_to) >= d)
}

/** The price for a fare type in effect on a date (latest start wins when several overlap). */
export function currentFare(route, fareType = 'standard', on = new Date()) {
  return (route?.prices || [])
    .filter((p) => p.fare_type === fareType && isPriceCurrent(p, on))
    .sort((a, b) => day(b.effective_from).localeCompare(day(a.effective_from)))[0]
}

/** Total minutes spent at stopovers. */
export const totalStopMinutes = (route) => (route?.stopovers || []).reduce((n, s) => n + (Number(s.stop_duration_minutes) || 0), 0)

export const emptyPrice = () => ({ fare_type: 'standard', price: '', currency: 'NGN', effective_from: toDateInput(new Date()), effective_to: '' })

/** Stopover rows from the editor -> API payload (sequence 1..n, location copied from the terminal). */
export function stopoversPayload(rows, terminals) {
  return rows.map((row, i) => {
    const t = terminals.find((x) => x.id === row.terminal_id)
    return {
      terminal_id: row.terminal_id,
      state: t?.state || '',
      city: t?.city || '',
      address: t?.address || '',
      sequence: i + 1,
      stop_duration_minutes: Number(row.stop_duration_minutes) || 0
    }
  })
}

/** Price rows from the editor -> API payload (the full array). */
export const pricesPayload = (rows) =>
  rows.map((p) => ({
    fare_type: p.fare_type,
    price: Number(p.price),
    currency: p.currency || 'NGN',
    effective_from: p.effective_from,
    effective_to: p.effective_to || null
  }))

/**
 * Client-side validation mirroring the API. Returns { errors: {field: msg}, ok }.
 * Keys: origin, destination, distance_km, duration, stopovers[i], prices[i] (objects).
 */
export function validateRoute(form) {
  const errors = { stopovers: {}, prices: {} }
  if (!form.origin_terminal_id) errors.origin = 'Choose an origin terminal.'
  if (!form.destination_terminal_id) errors.destination = 'Choose a destination terminal.'
  if (form.origin_terminal_id && form.origin_terminal_id === form.destination_terminal_id) errors.destination = 'Destination must differ from the origin.'
  if (!(Number(form.distance_km) > 0)) errors.distance_km = 'Enter the distance in km.'
  if (!(Number(form.estimated_duration_minutes) > 0)) errors.duration = 'Enter the travel time in minutes.'
  form.stopovers.forEach((s, i) => {
    if (!s.terminal_id) errors.stopovers[i] = 'Choose a terminal.'
    else if (s.terminal_id === form.origin_terminal_id || s.terminal_id === form.destination_terminal_id) errors.stopovers[i] = 'A stopover cannot be the origin or destination.'
    else if (form.stopovers.findIndex((x) => x.terminal_id === s.terminal_id) !== i) errors.stopovers[i] = 'This terminal is already a stopover.'
    else if (Number(s.stop_duration_minutes) < 0) errors.stopovers[i] = 'Stop time cannot be negative.'
  })
  form.prices.forEach((p, i) => {
    if (!p.fare_type) errors.prices[i] = 'Choose a fare type.'
    else if (!(Number(p.price) > 0)) errors.prices[i] = 'Price must be greater than 0.'
    else if (!p.effective_from) errors.prices[i] = 'Set the date the fare starts.'
    else if (p.effective_to && p.effective_to < p.effective_from) errors.prices[i] = 'End date must be on or after the start date.'
  })
  const ok = !errors.origin && !errors.destination && !errors.distance_km && !errors.duration && !Object.keys(errors.stopovers).length && !Object.keys(errors.prices).length
  return { errors, ok }
}
