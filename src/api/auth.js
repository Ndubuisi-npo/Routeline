import { request, ApiError } from './http'
import { adaptStaff } from './adapters'

/** POST /api/login -> { user, token } */
export async function login({ email, password }) {
  const data = await request('/api/login', { method: 'POST', body: { email, password }, auth: 'none' })
  return { token: data?.token || data?.access_token || null, user: adaptStaff(data?.user) }
}

/**
 * POST /api/register (multipart). `values` uses the API field names:
 * company_name, brand_name, company_logo (File), primary_business_email, primary_phone_number,
 * country, state_region, city, head_office_address, postal_code, full_name, job_title,
 * contact_email, contact_phone_number, name, email, password, password_confirmation.
 * The spec's 200 response is { message, user } with no token, so callers should sign in afterwards.
 */
export async function registerCompany(values) {
  const formData = new FormData()
  Object.entries(values).forEach(([key, value]) => {
    if (value === undefined || value === null) return
    formData.append(key, value)
  })
  const data = await request('/api/register', { method: 'POST', formData, auth: 'none' })
  return { token: data?.token || data?.access_token || null, user: adaptStaff(data?.user), message: data?.message || '' }
}

/** POST /api/logout (revokes the current token). */
export function logout() {
  return request('/api/logout', { method: 'POST' })
}

// --- Not in the API contract yet --------------------------------------------------
// The design includes these screens. They stay disabled (see FEATURES in config.js)
// until the backend publishes endpoints. Replace each body with a real request then.

function notAvailable(what) {
  return Promise.reject(new ApiError(`${what} is not available yet. Please contact your administrator.`, { status: 501, reason: 'not_available' }))
}

export const requestPasswordReset = () => notAvailable('Password reset')
export const verifyPasswordResetCode = () => notAvailable('Password reset')
export const resetPassword = () => notAvailable('Password reset')
export const verifySecondFactor = () => notAvailable('Two-factor verification')
export const activateStaffAccount = () => notAvailable('Account activation')
