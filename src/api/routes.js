import { request, fetchAllPages } from './http'
import { adaptRoute, adaptPage } from './adapters'

/** GET /api/routes  (status, page) */
export async function listRoutes({ status, page = 1 } = {}) {
  return adaptPage(await request('/api/routes', { query: { status, page } }), adaptRoute)
}

export const listAllRoutes = (params = {}) => fetchAllPages((page) => listRoutes({ ...params, page }))

/**
 * POST /api/routes
 * { origin_terminal_id, destination_terminal_id, distance_km, estimated_duration_minutes, status,
 *   stopovers: [{ terminal_id, state, city, address, sequence, stop_duration_minutes }],
 *   prices: [{ fare_type, price, currency, effective_from, effective_to }] }
 */
export async function createRoute(payload) {
  const res = await request('/api/routes', { method: 'POST', body: payload })
  return adaptRoute(res?.route || res?.data)
}

/** PUT /api/routes/{id}. Send the full stopovers and prices arrays: they replace the stored ones. */
export async function updateRoute(id, payload) {
  const res = await request(`/api/routes/${id}`, { method: 'PUT', body: payload })
  return adaptRoute(res?.route || res?.data)
}

export function deleteRoute(id) {
  return request(`/api/routes/${id}`, { method: 'DELETE' })
}
