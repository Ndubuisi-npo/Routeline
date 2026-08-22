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
    throw new Error(getErrorMessage(data, response.statusText))
  }

  return data
}

export async function listTerminals() {
  return apiRequest('/api/terminals')
}

export async function createTerminal(payload) {
  const body = { ...payload }
  if (body.status) {
    const s = String(body.status).toLowerCase()
    if (s === 'active') body.status = 'active'
    if (s === 'inactive') body.status = 'inactive'
  }

  return apiRequest('/api/terminals', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  })
}

export async function updateTerminal(id, payload) {
  const body = { ...payload }
  if (body.status) {
    const s = String(body.status).toLowerCase()
    if (s === 'active') body.status = 'active'
    if (s === 'inactive') body.status = 'inactive'
  }

  return apiRequest(`/api/terminals/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  })
}

export async function deleteTerminal(id) {
  return apiRequest(`/api/terminals/${id}`, {
    method: 'DELETE'
  })
}
