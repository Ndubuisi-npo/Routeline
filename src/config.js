export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://citos.onrender.com'

export const STAFF_TOKEN_KEY = 'routeline_auth_token'
export const STAFF_SESSION_KEY = 'routeline_session'
export const CUSTOMER_TOKEN_KEY = 'routeline_customer_token'
export const PLAN_KEY = 'routeline_plan'

/**
 * Screens that exist in the design but have no endpoint in the API contract yet.
 * Leave these false until the backend ships the matching endpoints, then wire
 * the stubs in src/api/auth.js.
 */
export const FEATURES = {
  /** Forgot-password flow (no reset endpoint in the spec). */
  passwordReset: false,
  /** Six-digit second factor after login (no MFA endpoint in the spec). */
  mfa: false,
  /** "Activate your account" invitation screen for new staff (no endpoint in the spec). */
  staffActivation: false
}

/** Assumed hold window shown in copy, until the backend confirms it. The API's own expires_at always wins. */
export const HOLD_MINUTES = 15

/** Hours before departure that booking closes, used as the default when publishing a trip. */
export const DEFAULT_BOOKING_CLOSE_HOURS = 1

/** Roles that get full access to every page, as opposed to the permission-slug roles in utils/permissions.js. */
export const FULL_ACCESS_ROLES = ['super_admin', 'admin', 'company_admin', 'owner']
