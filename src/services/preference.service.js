import apiClient from '@/services/api'

export const DEFAULT_USER_PREFERENCES = {
  chatbot_name: 'Assistant',
  theme: 'system',
  system_persona: null,
}

export async function getUserPreferences() {
  const response = await apiClient.get('/api/preferences')
  return response.data
}

export async function updateUserPreferences(partialPreferences) {
  const response = await apiClient.patch('/api/preferences', partialPreferences)
  return response.data
}

export async function resetUserPreferences(
  preferences = DEFAULT_USER_PREFERENCES,
) {
  const response = await apiClient.put('/api/preferences', preferences)
  return response.data
}
