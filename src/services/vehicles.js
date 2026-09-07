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

function normalizeVehicleStatus(status) {
  if (status === null || status === undefined || status === '') return status

  const value = String(status).trim().toLowerCase()

  const validStatuses = {
    active: 'active',
    under_maintenance: 'under_maintenance',
    retired: 'retired',
    unavailable: 'unavailable',
    in_transit: 'in_transit',
    inactive: 'unavailable',
    maintenance: 'under_maintenance'
  }

  return validStatuses[value] || value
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

export async function listVehicles({ status, search, page } = {}) {
  const params = new URLSearchParams()

  if (status) {
    const normalizedStatus = normalizeVehicleStatus(status)
    if (normalizedStatus) params.set('status', normalizedStatus)
  }

  if (search) params.set('search', search)
  if (page) params.set('page', String(page))

  const query = params.toString()
  return apiRequest(`/api/vehicles${query ? `?${query}` : ''}`)
}

export async function createVehicle(payload) {
  const body = { ...payload }

  if (body.status) {
    body.status = normalizeVehicleStatus(body.status)
  }

  return apiRequest('/api/vehicles', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  })
}

export async function updateVehicle(id, payload) {
  const body = { ...payload }

  if (body.status) {
    body.status = normalizeVehicleStatus(body.status)
  }

  return apiRequest(`/api/vehicles/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  })
}

export async function deleteVehicle(id) {
  return apiRequest(`/api/vehicles/${id}`, {
    method: 'DELETE'
  })
}

export async function listVehicleMaintenanceRecords(vehicleId) {
  return apiRequest(`/api/vehicles/${vehicleId}/maintenance-records`)
}

export async function addMaintenanceRecord(vehicleId, payload) {
  return apiRequest(`/api/vehicles/${vehicleId}/maintenance-records`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  })
}

export async function removeMaintenanceRecord(vehicleId, maintenanceRecordId) {
  return apiRequest(`/api/vehicles/${vehicleId}/maintenance-records/${maintenanceRecordId}`, {
    method: 'DELETE'
  })
}

export async function listMaintenanceRecords(vehicleId) {
  return listVehicleMaintenanceRecords(vehicleId)
}
