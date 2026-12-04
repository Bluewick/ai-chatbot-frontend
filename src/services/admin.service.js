import apiClient from '@/services/api'

const DEFAULT_META = {
  page: 1,
  limit: 20,
  total: 0,
  total_pages: 1,
}

export async function getAdminAnalyticsOverview() {
  const response = await apiClient.get('/api/admin/analytics/overview')
  return response.data?.overview || null
}

export async function getAdminUsageAnalytics({ window = '7d', days } = {}) {
  const params = days !== undefined ? { days } : { window }
  const response = await apiClient.get('/api/admin/analytics/usage', { params })
  return {
    window_days: response.data?.window_days || 7,
    series: response.data?.series || [],
  }
}

export async function listAdminUsers({
  page = 1,
  limit = 20,
  q = '',
  role = '',
  is_active = '',
} = {}) {
  const params = { page, limit }
  if (typeof q === 'string' && q.trim()) params.q = q.trim()
  if (role && role !== 'all') params.role = role
  if (is_active !== '' && is_active !== 'all') {
    params.is_active = String(is_active)
  }

  const response = await apiClient.get('/api/admin/users', { params })
  return {
    users: response.data?.users || [],
    meta: response.meta || DEFAULT_META,
  }
}

export async function updateAdminUserStatus(userId, { is_active, role }) {
  const payload = {}
  if (is_active !== undefined) payload.is_active = Boolean(is_active)
  if (role !== undefined) payload.role = role

  const response = await apiClient.patch(
    `/api/admin/users/${userId}/status`,
    payload,
  )
  return response.data?.user || null
}

export async function listAdminFeedback({
  page = 1,
  limit = 20,
  sentiment = '',
  rating = '',
} = {}) {
  const params = { page, limit }
  if (sentiment && sentiment !== 'all') params.sentiment = sentiment
  if (rating !== '' && rating !== 'all') params.rating = rating

  const response = await apiClient.get('/api/admin/feedback', { params })
  return {
    feedback: response.data?.feedback || [],
    meta: response.meta || DEFAULT_META,
  }
}
