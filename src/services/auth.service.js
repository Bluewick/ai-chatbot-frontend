import apiClient from '@/services/api'

export async function registerUser({ full_name, email, password }) {
  const response = await apiClient.post('/api/auth/register', {
    full_name: full_name?.trim(),
    email: email?.trim(),
    password,
  })
  return response.data
}

export async function loginUser({ email, password }) {
  const response = await apiClient.post('/api/auth/login', {
    email: email?.trim(),
    password,
  })
  return response.data
}

export async function getCurrentSession() {
  const response = await apiClient.get('/api/auth/me')
  return response.data
}

export async function getAuthProfile() {
  const response = await apiClient.get('/api/auth/profile')
  return response.data
}
