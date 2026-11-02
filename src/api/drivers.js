import { request, fetchAllPages } from './http'
import { adaptDriver, adaptAssignment, adaptPage } from './adapters'

/** GET /api/drivers  (status, licence_alert, days, licence_class, search, page) */
export async function listDrivers({ status, licence_alert, days, licence_class, search, page = 1 } = {}) {
  return adaptPage(
    await request('/api/drivers', { query: { status, licence_alert, days, licence_class, search: search?.trim(), page } }),
    adaptDriver
  )
}

export const listAllDrivers = (params = {}) => fetchAllPages((page) => listDrivers({ ...params, page }))

/** GET /api/drivers/licence-alerts  -> { days, counts: { expired, expiring_soon }, data[] } */
export async function listLicenceAlerts(days = 30) {
  const res = await request('/api/drivers/licence-alerts', { query: { days } })
  const counts = res?.counts || {}
  return {
    days: res?.days ?? days,
    counts: { expired: counts.expired || 0, expiring_soon: counts.expiring_soon || 0, total: (counts.expired || 0) + (counts.expiring_soon || 0) },
    data: (res?.data || []).map(adaptDriver)
  }
}

/** POST /api/drivers { user_id, licence_number, licence_class, licence_issuing_authority, licence_issued_at, licence_expiry_date, status, notes } */
export async function createDriver(payload) {
  const res = await request('/api/drivers', { method: 'POST', body: payload })
  return adaptDriver(res?.driver || res?.data)
}

export async function updateDriver(id, payload) {
  const res = await request(`/api/drivers/${id}`, { method: 'PUT', body: payload })
  return adaptDriver(res?.driver || res?.data)
}

export function deleteDriver(id) {
  return request(`/api/drivers/${id}`, { method: 'DELETE' })
}

/**
 * GET /api/drivers/{driver}/assignments (status, attendance_status, from, to, page)
 * -> { data, meta, summary: { total, by_status, attendance, attendance_rate } }
 * The summary covers every assignment matching the filters, not just the page.
 */
export async function listDriverAssignments(driverId, { status, attendance_status, from, to, page = 1 } = {}) {
  return adaptPage(
    await request(`/api/drivers/${driverId}/assignments`, { query: { status, attendance_status, from, to, page } }),
    adaptAssignment
  )
}

export const listAllDriverAssignments = (driverId, params = {}) => fetchAllPages((page) => listDriverAssignments(driverId, { ...params, page }))

/** POST body: { vehicle_id, route_id, scheduled_departure_at, scheduled_arrival_at, status, notes }. 422 carries `reason`. */
export async function createAssignment(driverId, payload) {
  const res = await request(`/api/drivers/${driverId}/assignments`, { method: 'POST', body: payload })
  return adaptAssignment(res?.assignment || res?.data)
}

/** PUT also records attendance: include { attendance_status, checked_in_at? } with the full payload. */
export async function updateAssignment(driverId, assignmentId, payload) {
  const res = await request(`/api/drivers/${driverId}/assignments/${assignmentId}`, { method: 'PUT', body: payload })
  return adaptAssignment(res?.assignment || res?.data)
}

export function deleteAssignment(driverId, assignmentId) {
  return request(`/api/drivers/${driverId}/assignments/${assignmentId}`, { method: 'DELETE' })
}

/** Attendance has no endpoint of its own, so PUT the assignment with the new attendance_status. */
export function markAttendance(driverId, assignment, attendance_status) {
  return updateAssignment(driverId, assignment.id, {
    vehicle_id: assignment.vehicle?.id || assignment.vehicle_id,
    route_id: assignment.route?.id || assignment.route_id,
    scheduled_departure_at: assignment.scheduled_departure_at,
    scheduled_arrival_at: assignment.scheduled_arrival_at,
    status: assignment.status,
    notes: assignment.notes || '',
    attendance_status
  })
}
