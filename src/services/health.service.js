import apiClient from '@/services/api'

export async function getServerStatus() {
  const response = await apiClient.get('/')
  return response.data
}

export async function getHealthCheck() {
  const response = await apiClient.get('/api/health')
  return response.data
}
