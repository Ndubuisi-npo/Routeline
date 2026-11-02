import { request, fetchAllPages } from './http'
import { adaptStaff, adaptPage } from './adapters'

/** GET /api/staff  (search, page) */
export async function listStaff({ search, page = 1 } = {}) {
  return adaptPage(await request('/api/staff', { query: { search: search?.trim(), page } }), adaptStaff)
}

export const listAllStaff = (params = {}) => fetchAllPages((page) => listStaff({ ...params, page }))

/** POST /api/staff  { name, email, phone, password, password_confirmation, permissions[] } */
export async function createStaff(payload) {
  const res = await request('/api/staff', { method: 'POST', body: payload })
  return adaptStaff(res?.user || res?.data)
}

/** PUT /api/staff/{id}  { name, email, phone, permissions[], status } */
export async function updateStaff(id, payload) {
  const res = await request(`/api/staff/${id}`, { method: 'PUT', body: payload })
  return adaptStaff(res?.user || res?.data)
}

export function deleteStaff(id) {
  return request(`/api/staff/${id}`, { method: 'DELETE' })
}
