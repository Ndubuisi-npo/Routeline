import { API_BASE_URL, STAFF_TOKEN_KEY, CUSTOMER_TOKEN_KEY } from '../config'

/**
 * Error thrown by every API call. `reason` carries the backend's machine code
 * (seat_taken, licence_expired, vehicle_incompatible, schedule_overlap,
 * ticket_not_confirmed ...), `errors` the Laravel field errors, `data` the raw body.
 */
export class ApiError extends Error {
  constructor(message, { status = 0, reason = null, details = null, errors = null, data = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.reason = reason
    this.details = details
    this.errors = errors
    this.data = data
  }

  /** First validation message for a field, if the API returned one. */
  fieldError(field) {
    const list = this.errors?.[field]
    return Array.isArray(list) ? list[0] : list || null
  }
}

// --- token storage -----------------------------------------------------------
// A token lives in localStorage when "remember this device" is on, otherwise in
// sessionStorage. Reads check both.

function read(storage, key) {
  try {
    return storage.getItem(key)
  } catch {
    return null
  }
}

function write(storage, key, value) {
  try {
    storage.setItem(key, value)
  } catch {
    /* storage unavailable (private mode): the session just won't persist */
  }
}

function remove(storage, key) {
  try {
    storage.removeItem(key)
  } catch {
    /* ignore */
  }
}

export function getToken(key) {
  return read(localStorage, key) || read(sessionStorage, key)
}

export function setToken(key, token, persist = true) {
  remove(localStorage, key)
  remove(sessionStorage, key)
  write(persist ? localStorage : sessionStorage, key, token)
}

export function clearToken(key) {
  remove(localStorage, key)
  remove(sessionStorage, key)
}

export const getStaffToken = () => getToken(STAFF_TOKEN_KEY)
export const getCustomerToken = () => getToken(CUSTOMER_TOKEN_KEY)

// --- 401 handling --------------------------------------------------------------

let staffUnauthorizedHandler = null
let customerUnauthorizedHandler = null

export function onStaffUnauthorized(fn) {
  staffUnauthorizedHandler = fn
}

export function onCustomerUnauthorized(fn) {
  customerUnauthorizedHandler = fn
}

// --- request -------------------------------------------------------------------

function buildQuery(query) {
  if (!query) return ''
  const params = new URLSearchParams()
  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '' || value === 'All') return
    params.set(key, String(value))
  })
  const text = params.toString()
  return text ? `?${text}` : ''
}

async function parseBody(response) {
  const type = response.headers.get('content-type') || ''
  if (type.includes('application/json')) {
    try {
      return await response.json()
    } catch {
      return {}
    }
  }
  const text = await response.text()
  return text ? { message: text } : {}
}

function messageFrom(data, fallback) {
  if (data?.message) return data.message
  if (data?.errors && typeof data.errors === 'object') {
    return Object.values(data.errors).flat().join(' ')
  }
  return fallback || 'Something went wrong. Please try again.'
}

/**
 * @param {string} path  e.g. '/api/staff'
 * @param {object} opts
 * @param {string} [opts.method]
 * @param {object} [opts.query]   query-string params; empty values and 'All' are dropped
 * @param {object} [opts.body]    JSON body
 * @param {FormData} [opts.formData]  multipart body (wins over body)
 * @param {'staff'|'customer'|'customer-optional'|'none'} [opts.auth]  which bearer token to send (default 'staff')
 */
export async function request(path, { method = 'GET', query, body, formData, auth = 'staff', signal } = {}) {
  const headers = { Accept: 'application/json' }

  let token = null
  if (auth === 'staff') token = getStaffToken()
  if (auth === 'customer' || auth === 'customer-optional') token = getCustomerToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let payload
  if (formData) {
    payload = formData
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}${buildQuery(query)}`, { method, headers, body: payload, signal })
  } catch (error) {
    if (error?.name === 'AbortError') throw error
    throw new ApiError('We could not reach the server. Check your connection and try again.', { status: 0, reason: 'network' })
  }

  const data = await parseBody(response)

  if (!response.ok) {
    if (response.status === 401) {
      if (auth === 'staff' && token) staffUnauthorizedHandler?.()
      if (auth === 'customer' && token) customerUnauthorizedHandler?.()
    }
    throw new ApiError(messageFrom(data, response.statusText), {
      status: response.status,
      reason: data?.reason || null,
      details: data?.details || null,
      errors: data?.errors || null,
      data
    })
  }

  return data
}

/**
 * Loads every page of a paginated list endpoint. Use for dropdowns and lookups
 * where truncating to page 1 would hide records. `fetchPage(page)` must resolve to { data, meta }.
 */
export async function fetchAllPages(fetchPage, { maxPages = 50 } = {}) {
  const first = await fetchPage(1)
  const items = [...(first?.data || [])]
  const last = Math.min(first?.meta?.last_page || 1, maxPages)
  for (let page = 2; page <= last; page += 1) {
    const next = await fetchPage(page)
    items.push(...(next?.data || []))
  }
  return items
}

/** Builds a multipart body, expanding nested arrays/objects as key[0][field] the way Laravel expects. */
export function toFormData(values, form = new FormData(), prefix = '') {
  Object.entries(values).forEach(([key, value]) => {
    if (value === undefined) return
    const name = prefix ? `${prefix}[${key}]` : key
    if (value === null) {
      form.append(name, '')
    } else if (value instanceof File || value instanceof Blob) {
      form.append(name, value)
    } else if (typeof value === 'boolean') {
      form.append(name, value ? '1' : '0')
    } else if (Array.isArray(value) || (typeof value === 'object' && value !== null)) {
      toFormData(value, form, name)
    } else {
      form.append(name, String(value))
    }
  })
  return form
}
