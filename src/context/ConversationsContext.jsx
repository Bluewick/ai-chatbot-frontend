import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ConversationsContext } from '@/context/contexts'
import { useAuth } from '@/hooks/useAuth'
import { useDebounce } from '@/hooks/useDebounce'
import {
  DEFAULT_GEMINI_MODEL,
  createConversation,
  deleteConversation,
  listConversations,
  updateConversation,
} from '@/services/conversation.service'

const DEFAULT_META = {
  page: 1,
  limit: 20,
  total: 0,
  total_pages: 1,
}

export function ConversationsProvider({ children }) {
  const { isAuthenticated, token } = useAuth()

  const [activeTab, setActiveTab] = useState('active') // 'active' | 'archived'
  const [searchQuery, setSearchQuery] = useState('')
  const debouncedSearch = useDebounce(searchQuery, 280)

  const [selectedModel, setSelectedModel] = useState(DEFAULT_GEMINI_MODEL)
  const [conversations, setConversations] = useState([])
  const [meta, setMeta] = useState(DEFAULT_META)
  const [loadedQueryKey, setLoadedQueryKey] = useState(null)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState(null)

  const requestCounterRef = useRef(0)
  const isArchivedFilter = activeTab === 'archived'
  const currentQueryKey =
    isAuthenticated && token
      ? `${token}:${activeTab}:${debouncedSearch.trim()}`
      : null

  const isLoading =
    Boolean(currentQueryKey && loadedQueryKey !== currentQueryKey) ||
    isRefreshing

  useEffect(() => {
    if (!currentQueryKey) {
      return undefined
    }

    let active = true
    const requestId = ++requestCounterRef.current

    listConversations({
      page: 1,
      limit: 20,
      is_archived: isArchivedFilter,
      q: debouncedSearch,
    })
      .then((result) => {
        if (!active || requestId !== requestCounterRef.current) return
        setConversations(result.conversations)
        setMeta(result.meta)
        setError(null)
        setLoadedQueryKey(currentQueryKey)
      })
      .catch((err) => {
        if (!active || requestId !== requestCounterRef.current) return
        setError(err)
        setLoadedQueryKey(currentQueryKey)
      })

    return () => {
      active = false
    }
  }, [currentQueryKey, debouncedSearch, isArchivedFilter])

  const refreshConversations = useCallback(async () => {
    if (!isAuthenticated || !token) return
    const requestId = ++requestCounterRef.current
    setIsRefreshing(true)
    setError(null)

    try {
      const result = await listConversations({
        page: 1,
        limit: 20,
        is_archived: isArchivedFilter,
        q: debouncedSearch,
      })
      if (requestId !== requestCounterRef.current) return
      setConversations(result.conversations)
      setMeta(result.meta)
      setLoadedQueryKey(currentQueryKey)
    } catch (err) {
      if (requestId !== requestCounterRef.current) return
      setError(err)
    } finally {
      if (requestId === requestCounterRef.current) {
        setIsRefreshing(false)
      }
    }
  }, [currentQueryKey, debouncedSearch, isArchivedFilter, isAuthenticated, token])

  const loadMoreConversations = useCallback(async () => {
    if (isLoading || isLoadingMore || meta.page >= meta.total_pages) {
      return
    }

    const nextPage = meta.page + 1
    setIsLoadingMore(true)

    try {
      const result = await listConversations({
        page: nextPage,
        limit: meta.limit || 20,
        is_archived: isArchivedFilter,
        q: debouncedSearch,
      })

      setConversations((prev) => {
        const existingIds = new Set(prev.map((item) => item.id))
        const uniqueNext = result.conversations.filter(
          (item) => !existingIds.has(item.id),
        )
        return [...prev, ...uniqueNext]
      })
      setMeta(result.meta)
    } finally {
      setIsLoadingMore(false)
    }
  }, [
    debouncedSearch,
    isArchivedFilter,
    isLoading,
    isLoadingMore,
    meta.limit,
    meta.page,
    meta.total_pages,
  ])

  const startNewConversation = useCallback(
    async ({ title = 'New Conversation', model } = {}) => {
      setIsCreating(true)
      try {
        const data = await createConversation({
          title,
          model: model || selectedModel,
        })
        const created = data?.conversation
        if (created && activeTab === 'active') {
          setConversations((prev) => [
            created,
            ...prev.filter((item) => item.id !== created.id),
          ])
          setMeta((prev) => ({
            ...prev,
            total: prev.total + 1,
          }))
        }
        return created
      } finally {
        setIsCreating(false)
      }
    },
    [activeTab, selectedModel],
  )

  const renameConversationById = useCallback(async (conversationId, title) => {
    const data = await updateConversation(conversationId, {
      title: title.trim(),
    })
    const updated = data?.conversation
    if (updated) {
      setConversations((prev) =>
        prev.map((item) =>
          item.id === conversationId ? { ...item, ...updated } : item,
        ),
      )
    }
    return updated
  }, [])

  const toggleArchiveConversation = useCallback(
    async (conversationId, nextArchived) => {
      const data = await updateConversation(conversationId, {
        is_archived: Boolean(nextArchived),
      })
      const updated = data?.conversation

      setConversations((prev) => {
        const belongsInCurrentTab =
          Boolean(updated?.is_archived ?? nextArchived) === isArchivedFilter
        if (belongsInCurrentTab && updated) {
          const exists = prev.some((item) => item.id === conversationId)
          if (exists) {
            return prev.map((item) =>
              item.id === conversationId ? { ...item, ...updated } : item,
            )
          }
          return [updated, ...prev]
        }
        return prev.filter((item) => item.id !== conversationId)
      })

      return updated
    },
    [isArchivedFilter],
  )

  const deleteConversationById = useCallback(async (conversationId) => {
    await deleteConversation(conversationId)
    setConversations((prev) =>
      prev.filter((item) => item.id !== conversationId),
    )
    setMeta((prev) => ({
      ...prev,
      total: Math.max(0, prev.total - 1),
    }))
  }, [])

  const upsertConversationInList = useCallback(
    (updatedConversation) => {
      if (!updatedConversation?.id) return

      setConversations((prev) => {
        const belongsInCurrentTab =
          Boolean(updatedConversation.is_archived) === isArchivedFilter

        if (!belongsInCurrentTab) {
          return prev.filter((item) => item.id !== updatedConversation.id)
        }

        const existingIndex = prev.findIndex(
          (item) => item.id === updatedConversation.id,
        )

        if (existingIndex === -1) {
          if (debouncedSearch.trim().length > 0) {
            const needle = debouncedSearch.trim().toLowerCase()
            const matches = updatedConversation.title
              ?.toLowerCase()
              .includes(needle)
            if (!matches) return prev
          }
          return [updatedConversation, ...prev]
        }

        const merged = { ...prev[existingIndex], ...updatedConversation }
        const withoutCurrent = prev.filter(
          (item) => item.id !== updatedConversation.id,
        )
        return [merged, ...withoutCurrent].toSorted(
          (a, b) =>
            new Date(b.last_message_at || b.updated_at || 0).getTime() -
            new Date(a.last_message_at || a.updated_at || 0).getTime(),
        )
      })
    },
    [debouncedSearch, isArchivedFilter],
  )

  const hasMore = meta.page < meta.total_pages

  const value = useMemo(
    () => ({
      activeTab,
      setActiveTab,
      searchQuery,
      setSearchQuery,
      selectedModel,
      setSelectedModel,
      conversations: currentQueryKey ? conversations : [],
      meta,
      hasMore,
      isLoading,
      isLoadingMore,
      isCreating,
      error,
      refreshConversations,
      loadMoreConversations,
      startNewConversation,
      renameConversationById,
      toggleArchiveConversation,
      deleteConversationById,
      upsertConversationInList,
    }),
    [
      activeTab,
      conversations,
      currentQueryKey,
      deleteConversationById,
      error,
      refreshConversations,
      hasMore,
      isCreating,
      isLoading,
      isLoadingMore,
      loadMoreConversations,
      meta,
      renameConversationById,
      searchQuery,
      selectedModel,
      startNewConversation,
      toggleArchiveConversation,
      upsertConversationInList,
    ],
  )

  return (
    <ConversationsContext.Provider value={value}>
      {children}
    </ConversationsContext.Provider>
  )
}

export default ConversationsProvider
