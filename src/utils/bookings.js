/** Milliseconds left on a pending hold, 0 when not applicable or expired. */
export function holdRemainingMs(booking, now = Date.now()) {
  if (!booking || booking.status !== 'pending' || !booking.expires_at) return 0
  return Math.max(0, new Date(booking.expires_at).getTime() - now)
}

export function initials(name) {
  return String(name || '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
}

/** Seats sold so far as a 0 to 1 share of capacity. */
export function loadFactor(trip) {
  if (!trip?.seats_total) return 0
  return (trip.seats_total - trip.seats_available) / trip.seats_total
}

/** Short route label such as "Lagos → Abuja" from a trip or route with terminals. */
export function routeLabel(route) {
  if (!route) return 'Unknown route'
  const o = route.origin_terminal?.city || route.origin_terminal?.title || route.origin_terminal?.name || route.origin_terminal?.code ||
    (typeof route.origin_terminal === 'string' ? route.origin_terminal : '') ||
    route.origin?.city || route.origin?.terminal || route.origin?.title || route.origin?.name ||
    (typeof route.origin === 'string' ? route.origin : '') || route.origin_city || route.origin_terminal_name || route.origin_terminal_code
  const d = route.destination_terminal?.city || route.destination_terminal?.title || route.destination_terminal?.name || route.destination_terminal?.code ||
    (typeof route.destination_terminal === 'string' ? route.destination_terminal : '') ||
    route.destination?.city || route.destination?.terminal || route.destination?.title || route.destination?.name ||
    (typeof route.destination === 'string' ? route.destination : '') || route.destination_city || route.destination_terminal_name || route.destination_terminal_code
  return `${o || 'Unknown'} → ${d || 'Unknown'}`
}
