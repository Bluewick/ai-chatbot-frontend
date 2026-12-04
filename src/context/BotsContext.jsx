import { useCallback, useEffect, useMemo, useState } from 'react'
import { BotsContext } from '@/context/contexts'
import {
  DEFAULT_BOTS,
  getDefaultBotById,
  isBuiltinBotModified,
} from '@/data/defaultBots'
import { useAuth } from '@/hooks/useAuth'
import { useConversations } from '@/hooks/useConversations'
import { useTheme } from '@/hooks/useTheme'
import {
  DEFAULT_GEMINI_MODEL,
  RETIRED_GEMINI_MODELS,
} from '@/services/conversation.service'

const BOTS_STORAGE_PREFIX = 'ai_chatbot_bots_v1'
const ACTIVE_BOT_STORAGE_PREFIX = 'ai_chatbot_active_bot_v1'

function getBotsStorageKey(userId) {
  return `${BOTS_STORAGE_PREFIX}:${userId || 'guest'}`
}

function getActiveBotStorageKey(userId) {
  return `${ACTIVE_BOT_STORAGE_PREFIX}:${userId || 'guest'}`
}

function normalizeStarterPrompts(prompts) {
  if (!Array.isArray(prompts)) return []
  return prompts
    .map((item) => {
      if (typeof item === 'string') {
        const text = item.trim()
        if (!text) return null
        return {
          title: text.length > 42 ? `${text.slice(0, 42)}…` : text,
          description: text,
          prompt: text,
        }
      }
      if (item && typeof item === 'object') {
        const prompt = String(item.prompt || '').trim()
        if (!prompt) return null
        const title = String(item.title || '').trim()
        const description = String(item.description || '').trim()
        return {
          title: title || (prompt.length > 42 ? `${prompt.slice(0, 42)}…` : prompt),
          description: description || prompt,
          prompt,
        }
      }
      return null
    })
    .filter(Boolean)
    .slice(0, 4)
}

function loadBotsForUser(userId) {
  if (typeof window === 'undefined') return DEFAULT_BOTS
  try {
    const raw = localStorage.getItem(getBotsStorageKey(userId))
    if (!raw) return DEFAULT_BOTS

    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_BOTS

    const retiredSet = new Set(RETIRED_GEMINI_MODELS)
    const normalizedStored = parsed.map((bot) => {
      if (!bot || typeof bot !== 'object') return bot
      const factory = bot.is_builtin ? getDefaultBotById(bot.id) : null

      // Refresh untouched built-in bots to latest factory defaults
      if (factory && !bot.updated_at) {
        return { ...factory }
      }

      // Migrate any stored bot still pointing at a retired model ID
      if (retiredSet.has(bot.default_model)) {
        return {
          ...bot,
          default_model: factory?.default_model || DEFAULT_GEMINI_MODEL,
        }
      }

      return bot
    })

    const byId = new Map(normalizedStored.map((bot) => [bot.id, bot]))
    const merged = [...normalizedStored]

    for (const builtin of DEFAULT_BOTS) {
      if (!byId.has(builtin.id)) {
        merged.push(builtin)
      }
    }

    return merged
  } catch {
    return DEFAULT_BOTS
  }
}

function loadActiveBotIdForUser(userId) {
  if (typeof window === 'undefined') return null
  try {
    return localStorage.getItem(getActiveBotStorageKey(userId)) || null
  } catch {
    return null
  }
}

function persistBots(userId, bots) {
  try {
    localStorage.setItem(getBotsStorageKey(userId), JSON.stringify(bots))
  } catch {
    // Ignore storage quota / private mode failures
  }
}

function persistActiveBotId(userId, botId) {
  try {
    if (botId) {
      localStorage.setItem(getActiveBotStorageKey(userId), botId)
    } else {
      localStorage.removeItem(getActiveBotStorageKey(userId))
    }
  } catch {
    // Ignore storage failures
  }
}

export function BotsProvider({ children }) {
  const { user } = useAuth()
  const { preferences, savePreferences } = useTheme()
  const { setSelectedModel } = useConversations()

  const userId = user?.id || null

  const [bots, setBots] = useState(() => loadBotsForUser(userId))
  const [activeBotId, setActiveBotId] = useState(() =>
    loadActiveBotIdForUser(userId),
  )
  const [loadedUserId, setLoadedUserId] = useState(userId)

  if (loadedUserId !== userId) {
    setLoadedUserId(userId)
    setBots(loadBotsForUser(userId))
    setActiveBotId(loadActiveBotIdForUser(userId))
  }

  useEffect(() => {
    persistBots(userId, bots)
  }, [bots, userId])

  useEffect(() => {
    persistActiveBotId(userId, activeBotId)
  }, [activeBotId, userId])

  // Resolve active bot: prefer explicit activeBotId if preferences still match,
  // otherwise auto-detect if current backend preferences match a bot in the roster.
  const activeBot = useMemo(() => {
    const prefName = (preferences.chatbot_name || '').trim()
    const prefPersona = (preferences.system_persona || '').trim()

    if (activeBotId) {
      const candidate = bots.find((item) => item.id === activeBotId)
      if (
        candidate &&
        candidate.name.trim() === prefName &&
        (candidate.system_persona || '').trim() === prefPersona
      ) {
        return candidate
      }
    }

    return (
      bots.find(
        (item) =>
          item.name.trim() === prefName &&
          (item.system_persona || '').trim() === prefPersona,
      ) || null
    )
  }, [activeBotId, bots, preferences.chatbot_name, preferences.system_persona])

  const activateBot = useCallback(
    async (bot) => {
      if (!bot) return null
      const normalizedPersona = bot.system_persona?.trim()
        ? bot.system_persona.trim()
        : null

      await savePreferences({
        chatbot_name: bot.name.trim(),
        system_persona: normalizedPersona,
      })

      if (bot.default_model) {
        setSelectedModel(bot.default_model)
      }

      setActiveBotId(bot.id)
      return bot
    },
    [savePreferences, setSelectedModel],
  )

  const createBot = useCallback((input) => {
    const now = new Date().toISOString()
    const id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `custom-${crypto.randomUUID()}`
        : `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

    const nextBot = {
      id,
      name: input.name.trim(),
      tagline: (input.tagline || '').trim(),
      category: input.category || 'Custom',
      icon: input.icon || 'bot',
      avatar_url: (input.avatar_url || '').trim(),
      default_model: input.default_model || DEFAULT_GEMINI_MODEL,
      system_persona: (input.system_persona || '').trim(),
      starter_prompts: normalizeStarterPrompts(input.starter_prompts),
      is_builtin: false,
      created_at: now,
      updated_at: now,
    }

    setBots((prev) => [nextBot, ...prev])
    return nextBot
  }, [])

  const updateBot = useCallback(
    async (botId, patch) => {
      let updatedBot = null
      const now = new Date().toISOString()

      setBots((prev) =>
        prev.map((item) => {
          if (item.id !== botId) return item
          updatedBot = {
            ...item,
            name: patch.name !== undefined ? patch.name.trim() : item.name,
            tagline:
              patch.tagline !== undefined
                ? patch.tagline.trim()
                : item.tagline,
            category:
              patch.category !== undefined ? patch.category : item.category,
            icon: patch.icon !== undefined ? patch.icon : item.icon,
            avatar_url:
              patch.avatar_url !== undefined
                ? patch.avatar_url.trim()
                : item.avatar_url,
            default_model:
              patch.default_model !== undefined
                ? patch.default_model
                : item.default_model,
            system_persona:
              patch.system_persona !== undefined
                ? patch.system_persona.trim()
                : item.system_persona,
            starter_prompts:
              patch.starter_prompts !== undefined
                ? normalizeStarterPrompts(patch.starter_prompts)
                : item.starter_prompts,
            updated_at: now,
          }
          return updatedBot
        }),
      )

      if (updatedBot && activeBot?.id === botId) {
        await activateBot(updatedBot)
      }

      return updatedBot
    },
    [activateBot, activeBot?.id],
  )

  const duplicateBot = useCallback(
    (botId) => {
      const source = bots.find((item) => item.id === botId)
      if (!source) return null
      const baseName = `${source.name} Copy`.slice(0, 50)
      return createBot({
        ...source,
        name: baseName,
      })
    },
    [bots, createBot],
  )

  const resetBuiltinBot = useCallback(
    async (botId) => {
      const factory = getDefaultBotById(botId)
      if (!factory) return null

      setBots((prev) =>
        prev.map((item) => (item.id === botId ? { ...factory } : item)),
      )

      if (activeBot?.id === botId) {
        await activateBot(factory)
      }

      return factory
    },
    [activateBot, activeBot?.id],
  )

  const deleteBot = useCallback(
    (botId) => {
      setBots((prev) =>
        prev.filter((item) => item.id !== botId || item.is_builtin),
      )
      if (activeBotId === botId) {
        setActiveBotId(null)
      }
    },
    [activeBotId],
  )

  const value = useMemo(
    () => ({
      bots,
      activeBot,
      activeBotId: activeBot?.id || null,
      activateBot,
      createBot,
      updateBot,
      duplicateBot,
      resetBuiltinBot,
      deleteBot,
      isBuiltinBotModified,
    }),
    [
      activeBot,
      activateBot,
      bots,
      createBot,
      deleteBot,
      duplicateBot,
      resetBuiltinBot,
      updateBot,
    ],
  )

  return <BotsContext.Provider value={value}>{children}</BotsContext.Provider>
}

export default BotsProvider
