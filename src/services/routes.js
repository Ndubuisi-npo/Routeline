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

export async function listRoutes({ status, page } = {}) {
  const params = new URLSearchParams()
  if (status && status !== 'All') params.set('status', status.toLowerCase())
  if (page) params.set('page', page)

  const query = params.toString()
  return apiRequest(`/api/routes${query ? `?${query}` : ''}`)
}

export async function createRoute(payload) {
  return apiRequest('/api/routes', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  })
}

export async function updateRoute(id, payload) {
  return apiRequest(`/api/routes/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  })
}

export async function deleteRoute(id) {
  return apiRequest(`/api/routes/${id}`, {
    method: 'DELETE'
  })
}
