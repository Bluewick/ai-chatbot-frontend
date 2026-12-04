import axios from 'axios'
import { normalizeApiError } from '@/utils/error.util'
import {
  ACCOUNT_DEACTIVATED_EVENT,
  AUTH_EXPIRED_EVENT,
  clearStoredAuth,
  dispatchAuthLifecycleEvent,
  getStoredToken,
} from '@/utils/storage.util'

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5213'
).replace(/\/+$/, '')

export const WS_BASE_URL = (
  import.meta.env.VITE_WS_URL || API_BASE_URL
).replace(/\/+$/, '')

const CREDENTIAL_VERIFICATION_PATHS = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/signup',
  '/api/users/me/password',
]

function isCredentialVerificationRequest(url = '') {
  return CREDENTIAL_VERIFICATION_PATHS.some((path) => url.includes(path))
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use(
  (config) => {
    const token = getStoredToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(normalizeApiError(error)),
)

apiClient.interceptors.response.use(
  (response) => {
    const payload = response.data
    if (payload && typeof payload === 'object' && payload.success === false) {
      return Promise.reject(
        normalizeApiError({
          response,
          message: payload?.error?.message,
        }),
      )
    }

    return {
      success: payload?.success ?? true,
      message: payload?.message ?? '',
      data: payload?.data ?? null,
      meta: payload?.meta ?? null,
    }
  },
  (error) => {
    const normalized = normalizeApiError(error)
    const requestUrl = error?.config?.url || ''

    if (
      normalized.status === 401 &&
      !isCredentialVerificationRequest(requestUrl) &&
      getStoredToken()
    ) {
      clearStoredAuth()
      dispatchAuthLifecycleEvent(AUTH_EXPIRED_EVENT, {
        message: normalized.message,
      })
    } else if (
      normalized.status === 403 &&
      normalized.message.toLowerCase().includes('deactivated') &&
      getStoredToken()
    ) {
      clearStoredAuth()
      dispatchAuthLifecycleEvent(ACCOUNT_DEACTIVATED_EVENT, {
        message: normalized.message,
      })
    }

    return Promise.reject(normalized)
  },
)

export default apiClient
