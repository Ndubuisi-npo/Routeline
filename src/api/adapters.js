import { toMoney } from '../utils/money'

/**
 * Adapters turn raw API payloads into the flat shapes the screens use, so the
 * components never depend on how the backend nests things. Every adapter is
 * defensive: the spec shows example values only, so optional fields fall back.
 */

const arr = (v) => (Array.isArray(v) ? v : [])

export function adaptCompany(c) {
  if (!c) return null
  return { ...c }
}

export function adaptTerminal(t) {
  if (!t) return null
  if (typeof t === 'string') return { id: '', title: t, code: '', country: '', state: '', city: '', address: '', status: 'active' }
  return {
    id: t.id,
    title: t.title || t.name || t.terminal || '',
    code: t.code || '',
    country: t.country || '',
    state: t.state || '',
    city: t.city || '',
    address: t.address || '',
    status: String(t.status || 'active').toLowerCase()
  }
}

export function adaptRoute(r) {
  if (!r) return null
  const origin = r.origin_terminal || r.origin || (r.origin_city || r.origin_terminal_name
    ? { city: r.origin_city, title: r.origin_terminal_name, code: r.origin_terminal_code }
    : null)
  const destination = r.destination_terminal || r.destination || (r.destination_city || r.destination_terminal_name
    ? { city: r.destination_city, title: r.destination_terminal_name, code: r.destination_terminal_code }
    : null)
  return {
    id: r.id,
    origin_terminal: adaptTerminal(origin),
    destination_terminal: adaptTerminal(destination),
    distance_km: Number(r.distance_km) || 0,
    estimated_duration_minutes: Number(r.estimated_duration_minutes) || 0,
    status: r.status || 'active',
    stopovers: arr(r.stopovers)
      .map((s) => ({
        id: s.id,
        terminal: adaptTerminal(s.terminal),
        state: s.state || s.terminal?.state || '',
        city: s.city || s.terminal?.city || '',
        address: s.address || s.terminal?.address || '',
        sequence: Number(s.sequence) || 0,
        stop_duration_minutes: Number(s.stop_duration_minutes) || 0
      }))
      .sort((a, b) => a.sequence - b.sequence),
    prices: arr(r.prices).map((p) => ({
      id: p.id,
      fare_type: p.fare_type || 'standard',
      price: toMoney(p.price),
      currency: p.currency || 'NGN',
      effective_from: p.effective_from || null,
      effective_to: p.effective_to || null
    }))
  }
}

export function adaptMaintenanceRecord(m) {
  return {
    id: m.id,
    description: m.description || '',
    cost: Number(m.cost) || 0,
    performed_at: m.performed_at || '',
    next_due_at: m.next_due_at || null,
    notes: m.notes || '',
    created_at: m.created_at || null
  }
}

export function adaptVehicle(v) {
  if (!v) return null
  const terminal = adaptTerminal(Array.isArray(v.assigned_terminal) ? v.assigned_terminal[0] : v.assigned_terminal || v.terminal)
  return {
    id: v.id,
    registration_number: v.registration_number || '',
    vin: v.vin || '',
    make: v.make || '',
    model: v.model || '',
    year: v.year || null,
    capacity: Number(v.capacity) || arr(v.seat_layout).length,
    required_licence_class: v.required_licence_class || null,
    seat_layout: arr(v.seat_layout),
    vehicle_image: v.vehicle_image || null,
    insurance_provider: v.insurance_provider || '',
    insurance_policy_number: v.insurance_policy_number || '',
    insurance_expiry_date: v.insurance_expiry_date || '',
    roadworthiness_certificate_number: v.roadworthiness_certificate_number || '',
    roadworthiness_expiry_date: v.roadworthiness_expiry_date || '',
    status: v.status || 'active',
    terminal_id: terminal?.id || v.terminal_id || '',
    assigned_terminal: terminal,
    // The API names this `maintenance_records`; older payloads used `maintenance`.
    maintenance: arr(v.maintenance_records || v.maintenance).map(adaptMaintenanceRecord)
  }
}

export function adaptStaff(u) {
  if (!u) return null
  return {
    id: u.id,
    name: u.name || '',
    email: u.email || '',
    phone: u.phone || '',
    role: u.role || '',
    permissions: Array.isArray(u.permissions) ? u.permissions : u.permissions ? [u.permissions] : [],
    status: u.status || 'active',
    created_at: u.created_at || null,
    company: adaptCompany(u.company)
  }
}

export function adaptDriver(d) {
  if (!d) return null
  return {
    id: d.id,
    user: adaptStaff(d.user) || { id: d.user_id || '', name: d.name || '', email: d.email || '', phone: d.phone || '', permissions: [] },
    licence_number: d.licence_number || '',
    licence_class: String(d.licence_class || 'd').toLowerCase(),
    licence_issuing_authority: d.licence_issuing_authority || '',
    licence_issued_at: d.licence_issued_at || '',
    licence_expiry_date: d.licence_expiry_date || '',
    licence_alert: d.licence_alert || null,
    days_until_licence_expiry: typeof d.days_until_licence_expiry === 'number' ? d.days_until_licence_expiry : null,
    status: d.status || 'active',
    notes: d.notes || '',
    assignments_count: typeof d.assignments_count === 'number' ? d.assignments_count : arr(d.assignments).length,
    assignments: arr(d.assignments).filter((a) => a && typeof a === 'object').map(adaptAssignment),
    created_at: d.created_at || null
  }
}

export function adaptAssignment(a) {
  if (!a) return null
  const route = [a.route, a.trip?.route, a.trip]
    .find((candidate) => candidate && typeof candidate === 'object' &&
      (candidate.origin_terminal || candidate.destination_terminal || candidate.origin || candidate.destination))
  const routeId = route?.id || a.route?.id || (typeof a.route === 'string' ? a.route : '') ||
    a.route_id || a.trip?.route_id || a.trip?.route?.id || ''
  return {
    id: a.id,
    driver_id: typeof a.driver === 'string' ? a.driver : a.driver?.id || a.driver_id || '',
    driver: a.driver && typeof a.driver === 'object' ? adaptDriver(a.driver) : null,
    vehicle: a.vehicle ? adaptVehicle(a.vehicle) : null,
    vehicle_id: a.vehicle?.id || a.vehicle_id || '',
    route: route ? adaptRoute(route) : null,
    route_id: routeId,
    scheduled_departure_at: a.scheduled_departure_at || '',
    scheduled_arrival_at: a.scheduled_arrival_at || '',
    status: a.status || 'scheduled',
    attendance_status: a.attendance_status || 'pending',
    checked_in_at: a.checked_in_at || null,
    notes: a.notes || ''
  }
}

/** A departure as returned by the company endpoints (/api/trips, manifest). */
export function adaptTrip(t) {
  if (!t) return null
  const seats_total = Number(t.seats_total) || 0
  const seats_available = Number(t.seats_available) || 0
  return {
    id: t.id,
    trip_code: t.trip_code || '',
    route: adaptRoute(t.route),
    route_id: t.route?.id || t.route_id || '',
    vehicle: adaptVehicle(t.vehicle),
    vehicle_id: t.vehicle?.id || t.vehicle_id || '',
    departure_at: t.departure_at,
    arrival_estimate_at: t.arrival_estimate_at,
    base_fare: toMoney(t.base_fare),
    currency: t.currency || 'NGN',
    booking_closes_at: t.booking_closes_at,
    status: t.status || 'scheduled',
    seats_total,
    seats_available,
    // The API reports seats left, not a sold/held split. Treat everything not
    // available as "booked" (sold plus unexpired holds).
    seats_booked: Math.max(0, seats_total - seats_available),
    accepts_bookings: Boolean(t.accepts_bookings),
    created_at: t.created_at || null
  }
}

/** A departure as embedded in bookings and returned by /api/public/trips. */
export function adaptPublicTrip(t) {
  if (!t) return null
  const fare = toMoney(t.fare ?? t.base_fare)
  return {
    id: t.id,
    trip_code: t.trip_code || '',
    operator: t.operator ? { id: t.operator.id, name: t.operator.name || '', logo: t.operator.logo || null } : null,
    origin: t.origin ? { terminal: t.origin.terminal || '', city: t.origin.city || '', state: t.origin.state || '' } : null,
    destination: t.destination ? { terminal: t.destination.terminal || '', city: t.destination.city || '', state: t.destination.state || '' } : null,
    stopovers: arr(t.stopovers),
    departure_at: t.departure_at,
    arrival_estimate_at: t.arrival_estimate_at,
    duration_minutes: Number(t.duration_minutes) || 0,
    fare,
    base_fare: fare,
    currency: t.currency || 'NGN',
    seats_total: Number(t.seats_total) || 0,
    seats_available: Number(t.seats_available) || 0,
    vehicle: t.vehicle || null,
    booking_closes_at: t.booking_closes_at || null,
    status: t.status || 'scheduled'
  }
}

export function adaptTicket(t) {
  return {
    id: t.id,
    ticket_number: t.ticket_number || '',
    seat_number: t.seat_number || '',
    passenger_name: t.passenger_name || '',
    passenger_phone: t.passenger_phone || '',
    fare_type: t.fare_type || 'standard',
    fare: toMoney(t.fare_amount ?? t.fare),
    status: t.status || 'held',
    checkin_code: t.checkin_code || '',
    checked_in_at: t.checked_in_at || null
  }
}

export function adaptBooking(b) {
  if (!b) return null
  const trip = adaptPublicTrip(b.trip)
  return {
    id: b.id,
    booking_reference: b.booking_reference || '',
    trip,
    trip_id: trip?.id || b.trip_id || '',
    contact_name: b.contact_name || '',
    contact_phone: b.contact_phone || '',
    contact_email: b.contact_email || '',
    seat_count: Number(b.seat_count) || arr(b.tickets).length,
    seats: arr(b.seats),
    total_amount: toMoney(b.total_amount),
    currency: b.currency || 'NGN',
    channel: b.channel || 'online',
    status: b.status || 'pending',
    expires_at: b.expires_at || null,
    confirmed_at: b.confirmed_at || null,
    cancelled_at: b.cancelled_at || null,
    created_at: b.created_at || null,
    tickets: arr(b.tickets).map(adaptTicket)
  }
}

export function adaptSeatMap(s) {
  return {
    trip_id: s.trip_id,
    seats_total: Number(s.seats_total) || 0,
    seats_available: Number(s.seats_available) || 0,
    fare: toMoney(s.fare),
    currency: s.currency || 'NGN',
    seats: arr(s.seats).map((x) => ({
      seat_number: x.seat_number,
      row: Number(x.row) || 0,
      column: Number(x.column) || 0,
      type: x.type || 'middle',
      available: Boolean(x.available)
    }))
  }
}

export function adaptPayment(p) {
  if (!p) return null
  return {
    id: p.id,
    provider: p.provider || 'paystack',
    provider_reference: p.provider_reference || '',
    access_code: p.access_code || '',
    amount: toMoney(p.amount),
    currency: p.currency || 'NGN',
    status: p.status || 'pending',
    authorization_url: p.authorization_url || '',
    paid_at: p.paid_at || null
  }
}

export function adaptCustomer(c) {
  if (!c) return null
  return {
    id: c.id,
    name: c.name || '',
    phone: c.phone || '',
    email: c.email || null,
    status: c.status || 'active',
    is_registered: Boolean(c.is_registered),
    created_at: c.created_at || null
  }
}

/** Passes a paginated envelope through an item adapter, keeping meta, links and summary. */
export function adaptPage(res, adapter) {
  return {
    data: arr(res?.data).map(adapter),
    meta: res?.meta || {},
    links: res?.links || {},
    summary: res?.summary || null
  }
}
