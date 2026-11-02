import { request, fetchAllPages } from './http'
import { adaptTerminal, adaptPage } from './adapters'

/** GET /api/terminals  (search, page) */
export async function listTerminals({ search, page = 1 } = {}) {
  return adaptPage(await request('/api/terminals', { query: { search: search?.trim(), page } }), adaptTerminal)
}

/** Every terminal across all pages, for dropdowns. */
export const listAllTerminals = (params = {}) => fetchAllPages((page) => listTerminals({ ...params, page }))

/** POST /api/terminals  { title, country, state, city, address, code, status } */
export async function createTerminal(payload) {
  const res = await request('/api/terminals', { method: 'POST', body: payload })
  return adaptTerminal(res?.terminal || res?.data)
}

export async function updateTerminal(id, payload) {
  const res = await request(`/api/terminals/${id}`, { method: 'PUT', body: payload })
  return adaptTerminal(res?.terminal || res?.data)
}

export function deleteTerminal(id) {
  return request(`/api/terminals/${id}`, { method: 'DELETE' })
}
