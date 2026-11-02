import { request } from './http'
import { adaptCustomer, adaptBooking, adaptPage } from './adapters'

/** POST /api/customer/register { name, phone, email?, password (8+) } -> { token, customer }. Claims earlier guest bookings made with the same phone. */
export async function registerCustomer({ name, phone, email, password }) {
  const res = await request('/api/customer/register', { method: 'POST', body: { name, phone, email: email || undefined, password }, auth: 'none' })
  return { token: res?.token, customer: adaptCustomer(res?.customer) }
}

/** POST /api/customer/login { phone, password }. 401 invalid credentials, 403 blocked account. */
export async function loginCustomer({ phone, password }) {
  const res = await request('/api/customer/login', { method: 'POST', body: { phone, password }, auth: 'none' })
  return { token: res?.token, customer: adaptCustomer(res?.customer) }
}

export function logoutCustomer() {
  return request('/api/customer/logout', { method: 'POST', auth: 'customer' })
}

export async function getCustomerMe() {
  const res = await request('/api/customer/me', { auth: 'customer' })
  return adaptCustomer(res?.customer)
}

/** GET /api/customer/bookings (status, upcoming, page), most recent first. */
export async function listMyBookings({ status, upcoming, page = 1 } = {}) {
  return adaptPage(
    await request('/api/customer/bookings', { query: { status, upcoming: upcoming ? 1 : undefined, page }, auth: 'customer' }),
    adaptBooking
  )
}

export async function getMyBooking(reference) {
  const res = await request(`/api/customer/bookings/${encodeURIComponent(reference)}`, { auth: 'customer' })
  return adaptBooking(res?.booking)
}
