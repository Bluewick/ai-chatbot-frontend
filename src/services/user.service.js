import apiClient from '@/services/api'

export async function getCurrentUserProfile() {
  const response = await apiClient.get('/api/users/me')
  return response.data
}

export async function updateCurrentUserProfile({ full_name, email }) {
  const payload = {}
  if (full_name !== undefined) payload.full_name = full_name.trim()
  if (email !== undefined) payload.email = email.trim()

  const response = await apiClient.patch('/api/users/me', payload)
  return response.data
}

export async function changeCurrentUserPassword({
  current_password,
  new_password,
}) {
  const response = await apiClient.patch('/api/users/me/password', {
    current_password,
    new_password,
  })
  return response
}
