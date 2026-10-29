import { getAuthToken } from './auth'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://citos.onrender.com'

async function parseResponse(response) {
  const contentType = response.headers.get('content-type') || ''

  if (contentType.includes('application/json')) {
    return response.json()
  }

  const text = await response.text()
  return text ? { message: text } : {}
}

function getErrorMessage(data, fallback) {
  if (data?.message) return data.message

  if (data?.errors && typeof data.errors === 'object') {
    return Object.values(data.errors).flat().join(' ')
  }

  return fallback || 'Something went wrong. Please try again.'
}

async function apiRequest(path, options = {}) {
  const token = getAuthToken()

  const headers = {
    Accept: 'application/json',
    ...(options.headers || {})
  }

  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers
  })

  const data = await parseResponse(response)

  if (!response.ok) {
    // 422s on assignment create/reschedule carry a `reason` code
    // (licence_expired / vehicle_incompatible / schedule_overlap) mirroring
    // the client-side pre-flight checks.
    const error = new Error(getErrorMessage(data, response.statusText))
    error.status = response.status
    error.reason = data?.reason || null
    error.data = data
    throw error
  }

  return data
}

// ---------------------------------------------------------------------------
// Driver profiles — /api/drivers
// ---------------------------------------------------------------------------

export async function listDrivers({ status, licence_alert, days, licence_class, search, page } = {}) {
  const params = new URLSearchParams()
  if (status) params.set('status', status)
  if (licence_alert) params.set('licence_alert', licence_alert)
  if (days) params.set('days', String(days))
  if (licence_class) params.set('licence_class', licence_class)
  if (search) params.set('search', search)
  if (page) params.set('page', String(page))

  const query = params.toString()
  return apiRequest(`/api/drivers${query ? `?${query}` : ''}`)
}

/** Drivers whose licence has expired or is about to, soonest expiry first. */
export async function listLicenceAlerts(days = 30) {
  const params = new URLSearchParams()
  if (days) params.set('days', String(days))
  return apiRequest(`/api/drivers/licence-alerts?${params.toString()}`)
}

export async function createDriver(payload) {
  return apiRequest('/api/drivers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
}

export async function updateDriver(id, payload) {
  return apiRequest(`/api/drivers/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
}

export async function deleteDriver(id) {
  return apiRequest(`/api/drivers/${id}`, {
    method: 'DELETE'
  })
}

// ---------------------------------------------------------------------------
// Trip assignments — nested under a driver: /api/drivers/{driver}/assignments
// ---------------------------------------------------------------------------

export async function listDriverAssignments(driverId, { status, attendance_status, from, to, page } = {}) {
  const params = new URLSearchParams()
  if (status) params.set('status', status)
  if (attendance_status) params.set('attendance_status', attendance_status)
  if (from) params.set('from', from)
  if (to) params.set('to', to)
  if (page) params.set('page', String(page))

  const query = params.toString()
  return apiRequest(`/api/drivers/${driverId}/assignments${query ? `?${query}` : ''}`)
}

export async function createAssignment(driverId, payload) {
  return apiRequest(`/api/drivers/${driverId}/assignments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
}

/** Also how attendance is marked — pass { attendance_status, checked_in_at? } */
export async function updateAssignment(driverId, assignmentId, payload) {
  return apiRequest(`/api/drivers/${driverId}/assignments/${assignmentId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
}

export async function deleteAssignment(driverId, assignmentId) {
  return apiRequest(`/api/drivers/${driverId}/assignments/${assignmentId}`, {
    method: 'DELETE'
  })
}

/** Convenience wrapper — attendance has no dedicated endpoint, so PUT the full assignment payload. */
export async function markAttendance(driverId, assignmentId, assignment, attendance_status) {
  return updateAssignment(driverId, assignmentId, {
    vehicle_id: assignment.vehicle?.id || assignment.vehicle_id,
    route_id: assignment.route?.id || assignment.route_id,
    scheduled_departure_at: assignment.scheduled_departure_at,
    scheduled_arrival_at: assignment.scheduled_arrival_at,
    status: assignment.status,
    notes: assignment.notes || '',
    attendance_status
  })
}
