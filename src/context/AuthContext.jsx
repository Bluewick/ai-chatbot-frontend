import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from '@/context/contexts'
import { appToast } from '@/hooks/useToast'
import {
  getCurrentSession,
  loginUser,
  registerUser,
} from '@/services/auth.service'
import {
  ACCOUNT_DEACTIVATED_EVENT,
  AUTH_EXPIRED_EVENT,
  TOKEN_STORAGE_KEY,
  clearStoredAuth,
  getStoredToken,
  getStoredUser,
  setStoredToken,
  setStoredUser,
} from '@/utils/storage.util'

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken())
  const [user, setUser] = useState(() => getStoredUser())
  const [isInitializing, setIsInitializing] = useState(() =>
    Boolean(getStoredToken()),
  )

  useEffect(() => {
    const existingToken = getStoredToken()
    if (!existingToken) {
      return undefined
    }

    let active = true

    getCurrentSession()
      .then((data) => {
        if (!active) return
        if (data?.user) {
          setUser(data.user)
          setStoredUser(data.user)
        }
      })
      .catch(() => {
        if (!active) return
        clearStoredAuth()
        setToken(null)
        setUser(null)
      })
      .finally(() => {
        if (active) {
          setIsInitializing(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const handleExpired = (event) => {
      setToken(null)
      setUser(null)
      appToast.warning(
        'Session Expired',
        event?.detail?.message || 'Please sign in again to continue.',
        { id: 'auth-session-expired' },
      )
    }

    const handleDeactivated = (event) => {
      setToken(null)
      setUser(null)
      appToast.error(
        'Account Deactivated',
        event?.detail?.message ||
          'Your account has been deactivated by an administrator.',
        { id: 'auth-account-deactivated' },
      )
    }

    const handleStorageSync = (event) => {
      if (event.key === TOKEN_STORAGE_KEY) {
        const nextToken = getStoredToken()
        const nextUser = getStoredUser()
        setToken(nextToken)
        setUser(nextToken ? nextUser : null)
      }
    }

    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired)
    window.addEventListener(ACCOUNT_DEACTIVATED_EVENT, handleDeactivated)
    window.addEventListener('storage', handleStorageSync)

    return () => {
      window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired)
      window.removeEventListener(ACCOUNT_DEACTIVATED_EVENT, handleDeactivated)
      window.removeEventListener('storage', handleStorageSync)
    }
  }, [])

  const applyAuthenticatedSession = useCallback((sessionData) => {
    const nextToken = sessionData?.token || null
    const nextUser = sessionData?.user || null
    setStoredToken(nextToken)
    setStoredUser(nextUser)
    setToken(nextToken)
    setUser(nextUser)
  }, [])

  const login = useCallback(
    async (credentials) => {
      const data = await loginUser(credentials)
      applyAuthenticatedSession(data)
      return data
    },
    [applyAuthenticatedSession],
  )

  const register = useCallback(
    async (payload) => {
      const data = await registerUser(payload)
      applyAuthenticatedSession(data)
      return data
    },
    [applyAuthenticatedSession],
  )

  const logout = useCallback(({ silent = false } = {}) => {
    clearStoredAuth()
    setToken(null)
    setUser(null)
    if (!silent) {
      appToast.info('Signed out', 'Your session has been closed.', {
        id: 'auth-logout',
      })
    }
  }, [])

  const syncUser = useCallback((nextUser) => {
    setUser((prev) => {
      const merged =
        typeof nextUser === 'function' ? nextUser(prev) : nextUser
      setStoredUser(merged)
      return merged
    })
  }, [])

  const syncUserPreferences = useCallback((nextPreferences) => {
    setUser((prev) => {
      if (!prev) return prev
      const updated = {
        ...prev,
        preferences: {
          ...prev.preferences,
          ...nextPreferences,
        },
      }
      setStoredUser(updated)
      return updated
    })
  }, [])

  const refreshSession = useCallback(async () => {
    const data = await getCurrentSession()
    if (data?.user) {
      setUser(data.user)
      setStoredUser(data.user)
    }
    return data?.user || null
  }, [])

  const isAuthenticated = Boolean(token && user)
  const isAdmin = Boolean(isAuthenticated && user?.role === 'admin')

  const value = useMemo(
    () => ({
      user,
      token,
      isInitializing,
      isAuthenticated,
      isAdmin,
      login,
      register,
      logout,
      syncUser,
      syncUserPreferences,
      refreshSession,
    }),
    [
      isAdmin,
      isAuthenticated,
      isInitializing,
      login,
      logout,
      refreshSession,
      register,
      syncUser,
      syncUserPreferences,
      token,
      user,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
