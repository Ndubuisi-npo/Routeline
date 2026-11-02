import { request, fetchAllPages, toFormData } from './http'
import { adaptVehicle, adaptMaintenanceRecord, adaptPage } from './adapters'

/** API vehicle statuses: active, under_maintenance, retired, unavailable, in_transit */
const LEGACY_STATUS = { maintenance: 'under_maintenance', inactive: 'unavailable' }
export const normaliseVehicleStatus = (s) => (s ? LEGACY_STATUS[String(s).toLowerCase()] || String(s).toLowerCase() : s)

/** GET /api/vehicles  (status, search, page) */
export async function listVehicles({ status, search, page = 1 } = {}) {
  return adaptPage(
    await request('/api/vehicles', { query: { status: normaliseVehicleStatus(status), search: search?.trim(), page } }),
    adaptVehicle
  )
}

export const listAllVehicles = (params = {}) => fetchAllPages((page) => listVehicles({ ...params, page }))

function prepare(values) {
  const body = { ...values }
  if (body.status) body.status = normaliseVehicleStatus(body.status)
  return body
}

/**
 * POST /api/vehicles. Pass `vehicle_image` as a File to upload a photo (sent as multipart);
 * otherwise the body is plain JSON.
 */
export async function createVehicle(values) {
  const body = prepare(values)
  const hasFile = body.vehicle_image instanceof File
  const res = await request('/api/vehicles', hasFile ? { method: 'POST', formData: toFormData(body) } : { method: 'POST', body })
  return adaptVehicle(res?.vehicle || res?.data)
}

/**
 * PUT /api/vehicles/{id}. Multipart cannot ride on PUT, so a photo upload goes as
 * POST with _method=PUT. `vehicle_image: null` clears the photo; omit the key to keep it.
 */
export async function updateVehicle(id, values) {
  const body = prepare(values)
  const hasFile = body.vehicle_image instanceof File
  const res = hasFile
    ? await request(`/api/vehicles/${id}`, { method: 'POST', formData: toFormData({ ...body, _method: 'PUT' }) })
    : await request(`/api/vehicles/${id}`, { method: 'PUT', body })
  return adaptVehicle(res?.vehicle || res?.data)
}

export function deleteVehicle(id) {
  return request(`/api/vehicles/${id}`, { method: 'DELETE' })
}

export async function listMaintenanceRecords(vehicleId) {
  const res = await request(`/api/vehicles/${vehicleId}/maintenance-records`)
  const rows = [res?.data, res?.maintenance_records, res?.data?.maintenance_records, res]
    .find(Array.isArray) || []
  return rows.map(adaptMaintenanceRecord)
}

/** POST body: { description, cost, performed_at, next_due_at, notes } */
export async function addMaintenanceRecord(vehicleId, payload) {
  const res = await request(`/api/vehicles/${vehicleId}/maintenance-records`, { method: 'POST', body: payload })
  const record = [
    res?.maintenance_record,
    res?.record,
    res?.data?.maintenance_record,
    res?.data?.record,
    res?.data
  ].find((candidate) => candidate && !Array.isArray(candidate) && typeof candidate === 'object' && candidate.id)
  return record ? adaptMaintenanceRecord(record) : null
}

export function removeMaintenanceRecord(vehicleId, recordId) {
  return request(`/api/vehicles/${vehicleId}/maintenance-records/${recordId}`, { method: 'DELETE' })
}
