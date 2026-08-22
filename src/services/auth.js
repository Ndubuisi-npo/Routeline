const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://citos.onrender.com'
const TOKEN_STORAGE_KEY = 'routeline_auth_token'

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      Accept: 'application/json',
      ...options.headers
    },
    ...options
  })

  const data = await parseResponse(response)

  if (!response.ok) {
    throw new Error(getErrorMessage(data, response.statusText))
  }

  return data
}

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

function storeToken(data) {
  const token = data?.token || data?.access_token || data?.data?.token || data?.data?.access_token

  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token)
  }

  return token
}

export async function login({ email, password }) {
  const data = await request('/api/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ email, password })
  })

  storeToken(data)
  return data
}

export async function registerCompany(form) {
  const formData = new FormData()

  formData.append('company_name', form.companyName)
  formData.append('brand_name', form.tradingName || form.companyName)
  formData.append('company_logo', form.logoFile)
  formData.append('primary_business_email', form.businessEmail)
  formData.append('primary_phone_number', form.phoneNumber)
  formData.append('country', form.country)
  formData.append('state_region', form.region)
  formData.append('city', form.city)
  formData.append('head_office_address', form.headOfficeAddress)
  formData.append('postal_code', form.postalCode)
  formData.append('full_name', form.contactName)
  formData.append('job_title', form.contactTitle)
  formData.append('contact_email', form.contactEmail)
  formData.append('contact_phone_number', form.contactPhone)
  formData.append('name', form.contactName)
  formData.append('email', form.contactEmail)
  formData.append('password', form.password)
  formData.append('password_confirmation', form.confirmPassword)

  const data = await request('/api/register', {
    method: 'POST',
    body: formData
  })

  storeToken(data)
  return data
}

export async function logout() {
  const token = getAuthToken()

  if (!token) {
    clearAuthToken()
    return { message: 'Logged out' }
  }

  const data = await request('/api/logout', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

  clearAuthToken()
  return data
}

export function getAuthToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY)
}

export function clearAuthToken() {
  localStorage.removeItem(TOKEN_STORAGE_KEY)
}
