export const TOKEN_STORAGE_KEY = 'ai_chatbot_token'
export const USER_CACHE_KEY = 'ai_chatbot_user'
export const COLOR_SCHEME_KEY = 'color-scheme'

export const AUTH_EXPIRED_EVENT = 'auth:session-expired'
export const ACCOUNT_DEACTIVATED_EVENT = 'auth:account-deactivated'

export function getStoredToken() {
  try {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY)
    return token && token.trim().length > 0 ? token.trim() : null
  } catch {
    return null
  }
}

export function setStoredToken(token) {
  try {
    if (typeof token === 'string' && token.trim().length > 0) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token.trim())
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
    }
  } catch {
    // Ignore storage errors in private/restricted contexts
  }
}

export function clearStoredToken() {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_CACHE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function setStoredUser(user) {
  try {
    if (user && typeof user === 'object') {
      localStorage.setItem(USER_CACHE_KEY, JSON.stringify(user))
    } else {
      localStorage.removeItem(USER_CACHE_KEY)
    }
  } catch {
    // Ignore storage errors
  }
}

export function clearStoredAuth() {
  clearStoredToken()
  try {
    localStorage.removeItem(USER_CACHE_KEY)
  } catch {
    // Ignore storage errors
  }
}

export function getStoredColorScheme() {
  try {
    const stored = localStorage.getItem(COLOR_SCHEME_KEY)
    if (stored === 'light' || stored === 'dark') {
      return stored
    }
    return 'system'
  } catch {
    return 'system'
  }
}

export function applyColorSchemeToDocument(theme) {
  if (typeof document === 'undefined') return

  const normalized =
    theme === 'light' || theme === 'dark' ? theme : 'system'

  try {
    if (normalized === 'system') {
      localStorage.removeItem(COLOR_SCHEME_KEY)
    } else {
      localStorage.setItem(COLOR_SCHEME_KEY, normalized)
    }
  } catch {
    // Still apply visual scheme even when localStorage is unavailable
  }

  const meta = document.querySelector('meta[name="color-scheme"]')
  if (meta) {
    meta.content = normalized === 'system' ? 'light dark' : normalized
  }

  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches

  const isDark =
    normalized === 'dark' || (normalized === 'system' && prefersDark)

  document.documentElement.classList.toggle('dark', isDark)
  document.documentElement.classList.toggle('light', normalized === 'light')
}

export function dispatchAuthLifecycleEvent(eventName, detail = {}) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(eventName, { detail }))
}
