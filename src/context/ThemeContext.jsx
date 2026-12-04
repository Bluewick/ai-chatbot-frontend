import { useCallback, useEffect, useMemo, useState } from 'react'
import { ThemeContext } from '@/context/contexts'
import { useAuth } from '@/hooks/useAuth'
import {
  DEFAULT_USER_PREFERENCES,
  resetUserPreferences,
  updateUserPreferences,
} from '@/services/preference.service'
import {
  COLOR_SCHEME_KEY,
  applyColorSchemeToDocument,
  getStoredColorScheme,
} from '@/utils/storage.util'

export function ThemeProvider({ children }) {
  const { user, isAuthenticated, syncUserPreferences } = useAuth()

  const [localTheme, setLocalTheme] = useState(() => getStoredColorScheme())
  const [systemPrefersDark, setSystemPrefersDark] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false,
  )

  const userPreferenceTheme = user?.preferences?.theme
  const activeTheme =
    isAuthenticated &&
    (userPreferenceTheme === 'light' ||
      userPreferenceTheme === 'dark' ||
      userPreferenceTheme === 'system')
      ? userPreferenceTheme
      : localTheme

  const resolvedTheme =
    activeTheme === 'system'
      ? systemPrefersDark
        ? 'dark'
        : 'light'
      : activeTheme

  useEffect(() => {
    applyColorSchemeToDocument(activeTheme)
  }, [activeTheme, systemPrefersDark])

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleMediaChange = (event) => {
      setSystemPrefersDark(event.matches)
    }

    const handleStorageChange = (event) => {
      if (event.key === COLOR_SCHEME_KEY) {
        setLocalTheme(getStoredColorScheme())
      }
    }

    mediaQuery.addEventListener('change', handleMediaChange)
    window.addEventListener('storage', handleStorageChange)

    return () => {
      mediaQuery.removeEventListener('change', handleMediaChange)
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [])

  const setTheme = useCallback(
    async (nextTheme, { persistToServer = true } = {}) => {
      const normalized =
        nextTheme === 'light' || nextTheme === 'dark' ? nextTheme : 'system'

      setLocalTheme(normalized)
      applyColorSchemeToDocument(normalized)

      if (isAuthenticated && persistToServer) {
        syncUserPreferences({ theme: normalized })
        const data = await updateUserPreferences({ theme: normalized })
        if (data?.preferences) {
          syncUserPreferences(data.preferences)
        }
      }
    },
    [isAuthenticated, syncUserPreferences],
  )

  const toggleQuickTheme = useCallback(async () => {
    const targetVisual = resolvedTheme === 'dark' ? 'light' : 'dark'
    const systemVisual = systemPrefersDark ? 'dark' : 'light'
    // Follow dark-mode-toggle rule: if target matches current OS setting, revert to 'system'
    const nextTheme = targetVisual === systemVisual ? 'system' : targetVisual
    await setTheme(nextTheme)
  }, [resolvedTheme, setTheme, systemPrefersDark])

  const savePreferences = useCallback(
    async (partialPreferences) => {
      if (partialPreferences.theme !== undefined) {
        setLocalTheme(partialPreferences.theme)
        applyColorSchemeToDocument(partialPreferences.theme)
      }
      const data = await updateUserPreferences(partialPreferences)
      if (data?.preferences) {
        syncUserPreferences(data.preferences)
      }
      return data?.preferences || null
    },
    [syncUserPreferences],
  )

  const resetPreferences = useCallback(async () => {
    setLocalTheme(DEFAULT_USER_PREFERENCES.theme)
    applyColorSchemeToDocument(DEFAULT_USER_PREFERENCES.theme)
    const data = await resetUserPreferences(DEFAULT_USER_PREFERENCES)
    if (data?.preferences) {
      syncUserPreferences(data.preferences)
    }
    return data?.preferences || null
  }, [syncUserPreferences])

  const preferences = useMemo(
    () => ({
      chatbot_name:
        user?.preferences?.chatbot_name || DEFAULT_USER_PREFERENCES.chatbot_name,
      theme: activeTheme,
      system_persona: user?.preferences?.system_persona ?? null,
    }),
    [activeTheme, user?.preferences?.chatbot_name, user?.preferences?.system_persona],
  )

  const value = useMemo(
    () => ({
      theme: activeTheme,
      resolvedTheme,
      systemPrefersDark,
      preferences,
      chatbotName: preferences.chatbot_name,
      setTheme,
      toggleQuickTheme,
      savePreferences,
      resetPreferences,
    }),
    [
      activeTheme,
      preferences,
      resetPreferences,
      resolvedTheme,
      savePreferences,
      setTheme,
      systemPrefersDark,
      toggleQuickTheme,
    ],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export default ThemeProvider
