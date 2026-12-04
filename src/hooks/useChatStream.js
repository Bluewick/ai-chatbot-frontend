import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useConversations } from '@/hooks/useConversations'
import { useRateLimitCooldown } from '@/hooks/useRateLimitCooldown'
import { useSocket } from '@/hooks/useSocket'
import { useToast } from '@/hooks/useToast'
import {
  getConversationById,
  getConversationMessages,
  sendConversationMessageRest,
} from '@/services/conversation.service'
import { getErrorMessage, normalizeApiError } from '@/utils/error.util'
import {
  ACCOUNT_DEACTIVATED_EVENT,
  AUTH_EXPIRED_EVENT,
  clearStoredAuth,
  dispatchAuthLifecycleEvent,
} from '@/utils/storage.util'

// Holds a prompt submitted on `/chat` so `/chat/:newId` immediately sends it after navigation
const pendingFirstPrompts = new Map()

function mergeUniqueMessages(existing, incoming) {
  const byId = new Map()
  for (const msg of existing) {
    if (msg?.id) byId.set(msg.id, msg)
  }
  for (const msg of incoming) {
    if (msg?.id) {
      byId.set(msg.id, { ...byId.get(msg.id), ...msg })
    }
  }
  return Array.from(byId.values()).toSorted(
    (a, b) =>
      new Date(a.created_at || 0).getTime() -
      new Date(b.created_at || 0).getTime(),
  )
}

export function useChatStream(conversationId) {
  const navigate = useNavigate()
  const toast = useToast()
  const { socket, isConnected, emitAck } = useSocket()
  const {
    conversations,
    selectedModel,
    startNewConversation,
    upsertConversationInList,
  } = useConversations()

  const cachedConversation = conversationId
    ? conversations.find((item) => item.id === conversationId) || null
    : null

  const [loadedConversationId, setLoadedConversationId] = useState(null)
  const [conversationDetail, setConversationDetail] = useState(null)
  const [messages, setMessages] = useState([])
  const [messagesMeta, setMessagesMeta] = useState({
    page: 1,
    limit: 100,
    total: 0,
    total_pages: 1,
  })
  const [loadError, setLoadError] = useState(null)
  const [isLoadingOlder, setIsLoadingOlder] = useState(false)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isAiTyping, setIsAiTyping] = useState(false)
  const [isStreaming, setIsStreaming] = useState(false)
  const [isStopping, setIsStopping] = useState(false)
  const [streamingContent, setStreamingContent] = useState('')
  const [streamError, setStreamError] = useState(null)
  const { cooldownSeconds, isCoolingDown, startCooldown } =
    useRateLimitCooldown()

  const dispatchPromptRef = useRef(null)

  // Reset transient stream state when switching conversation threads
  const [prevConversationId, setPrevConversationId] = useState(conversationId)
  if (prevConversationId !== conversationId) {
    setPrevConversationId(conversationId)
    if (!conversationId) {
      if (messages.length > 0) setMessages([])
      if (conversationDetail !== null) setConversationDetail(null)
    }
    if (streamingContent !== '') setStreamingContent('')
    if (isStreaming) setIsStreaming(false)
    if (isAiTyping) setIsAiTyping(false)
    if (isStopping) setIsStopping(false)
    if (streamError !== null) setStreamError(null)
    if (loadError !== null) setLoadError(null)
  }

  // Load initial conversation & messages
  useEffect(() => {
    if (!conversationId) {
      return undefined
    }

    let active = true
    const hasPendingFirstPrompt = pendingFirstPrompts.has(conversationId)

    getConversationById(conversationId, { page: 1, limit: 100 })
      .then(async (res) => {
        if (!active) return

        let resolvedMessages = res.messages || []
        let resolvedMeta = res.meta || {
          page: 1,
          limit: 100,
          total: resolvedMessages.length,
          total_pages: 1,
        }

        // If the conversation has multiple pages (ASC ordered), load the latest page as well
        if (resolvedMeta.total_pages > 1) {
          const latestPage = await getConversationMessages(conversationId, {
            page: resolvedMeta.total_pages,
            limit: 100,
          })
          resolvedMessages = latestPage.messages || resolvedMessages
          resolvedMeta = latestPage.meta || resolvedMeta
        }

        if (!active) return

        if (res.conversation) {
          setConversationDetail(res.conversation)
          upsertConversationInList(res.conversation)
        }

        setMessages((prev) =>
          hasPendingFirstPrompt
            ? mergeUniqueMessages(resolvedMessages, prev)
            : resolvedMessages,
        )
        setMessagesMeta(resolvedMeta)
        setLoadError(null)
        setLoadedConversationId(conversationId)
      })
      .catch((err) => {
        if (!active) return
        setLoadError(err)
        setLoadedConversationId(conversationId)
      })

    return () => {
      active = false
    }
  }, [conversationId, upsertConversationInList])

  // Join / leave Socket.io room and wire live stream listeners
  useEffect(() => {
    if (!conversationId || !socket) {
      return undefined
    }

    if (isConnected) {
      socket.emit('chat:join', { conversation_id: conversationId })
    }

    const handleUserMessage = (payload) => {
      if (payload?.conversation_id !== conversationId || !payload?.message) {
        return
      }
      setMessages((prev) => {
        const withoutOptimistic = prev.filter(
          (item) => !String(item.id).startsWith('optimistic-user-'),
        )
        return mergeUniqueMessages(withoutOptimistic, [payload.message])
      })
    }

    const handleAiTyping = (payload) => {
      if (payload?.conversation_id !== conversationId) return
      setIsAiTyping(Boolean(payload.is_typing))
    }

    const handleAiChunk = (payload) => {
      if (
        payload?.conversation_id !== conversationId ||
        typeof payload?.chunk !== 'string'
      ) {
        return
      }
      setIsAiTyping(false)
      setIsStreaming(true)
      setStreamingContent((prev) => prev + payload.chunk)
    }

    const handleAiComplete = (payload) => {
      if (payload?.conversation_id !== conversationId) return

      setIsAiTyping(false)
      setIsStreaming(false)
      setIsSubmitting(false)
      setIsStopping(false)
      setStreamingContent('')

      if (payload?.message) {
        const completedMessage = {
          ...payload.message,
          was_aborted: Boolean(payload.was_aborted),
        }
        setMessages((prev) => mergeUniqueMessages(prev, [completedMessage]))
      }

      if (payload?.conversation) {
        setConversationDetail(payload.conversation)
        upsertConversationInList(payload.conversation)
      }
    }

    const handleConversationUpdated = (payload) => {
      if (payload?.conversation?.id === conversationId) {
        setConversationDetail((prev) => ({
          ...prev,
          ...payload.conversation,
        }))
      }
    }

    const handleChatError = (payload) => {
      if (
        payload?.conversation_id &&
        payload.conversation_id !== conversationId
      ) {
        return
      }
      const normalized = normalizeApiError(
        payload,
        'An error occurred while generating a response.',
      )
      setIsAiTyping(false)
      setIsStreaming(false)
      setIsSubmitting(false)
      setIsStopping(false)
      setStreamingContent('')

      if (normalized.code === 'UNAUTHORIZED_ACCESS') {
        clearStoredAuth()
        dispatchAuthLifecycleEvent(AUTH_EXPIRED_EVENT, {
          message: normalized.message,
        })
        return
      }

      if (
        normalized.code === 'FORBIDDEN' &&
        normalized.message.toLowerCase().includes('deactivated')
      ) {
        clearStoredAuth()
        dispatchAuthLifecycleEvent(ACCOUNT_DEACTIVATED_EVENT, {
          message: normalized.message,
        })
        return
      }

      if (
        normalized.code === 'RATE_LIMITED' ||
        Boolean(normalized.retryAfterSeconds)
      ) {
        startCooldown(normalized.retryAfterSeconds || 10)
      }

      setStreamError(normalized)

      // Remove unacknowledged optimistic user bubble if server rejected before persisting
      setMessages((prev) =>
        prev.filter((msg) => !String(msg.id).startsWith('optimistic-user-')),
      )

      toast.error(
        'Chat error',
        normalized.retryAfterSeconds
          ? `${normalized.message} Retry in ${normalized.retryAfterSeconds}s.`
          : normalized.message,
      )
    }

    socket.on('chat:user_message', handleUserMessage)
    socket.on('chat:ai_typing', handleAiTyping)
    socket.on('chat:ai_chunk', handleAiChunk)
    socket.on('chat:ai_complete', handleAiComplete)
    socket.on('conversation:updated', handleConversationUpdated)
    socket.on('chat:error', handleChatError)

    return () => {
      socket.off('chat:user_message', handleUserMessage)
      socket.off('chat:ai_typing', handleAiTyping)
      socket.off('chat:ai_chunk', handleAiChunk)
      socket.off('chat:ai_complete', handleAiComplete)
      socket.off('conversation:updated', handleConversationUpdated)
      socket.off('chat:error', handleChatError)

      if (socket.connected) {
        socket.emit('chat:leave', { conversation_id: conversationId })
      }
    }
  }, [
    conversationId,
    isConnected,
    socket,
    startCooldown,
    toast,
    upsertConversationInList,
  ])

  const dispatchMessageToConversation = useCallback(
    async (targetConversationId, rawContent) => {
      const trimmed = rawContent.trim()
      if (!trimmed || !targetConversationId) return false

      setStreamError(null)
      setIsSubmitting(true)

      const optimisticId = `optimistic-user-${Date.now()}`
      const optimisticMessage = {
        id: optimisticId,
        conversation_id: targetConversationId,
        sender_role: 'user',
        content: trimmed,
        created_at: new Date().toISOString(),
        isOptimistic: true,
      }

      setMessages((prev) => [...prev, optimisticMessage])

      // Prefer real-time Socket.io streaming when connected
      if (socket && socket.connected && isConnected) {
        try {
          const ack = await emitAck(
            'chat:send_message',
            {
              conversation_id: targetConversationId,
              content: trimmed,
            },
            20000,
          )

          if (ack?.data?.user_message) {
            setMessages((prev) => {
              const withoutOptimistic = prev.filter(
                (item) => item.id !== optimisticId,
              )
              return mergeUniqueMessages(withoutOptimistic, [
                ack.data.user_message,
              ])
            })
          }
          return true
        } catch (err) {
          const normalized = normalizeApiError(err)
          // If socket dropped right as we sent, fall through to REST only for disconnect/timeout
          if (
            normalized.code !== 'SOCKET_DISCONNECTED' &&
            normalized.code !== 'SOCKET_TIMEOUT'
          ) {
            if (
              normalized.code === 'RATE_LIMITED' ||
              Boolean(normalized.retryAfterSeconds)
            ) {
              startCooldown(normalized.retryAfterSeconds || 10)
            }
            setMessages((prev) =>
              prev.filter((item) => item.id !== optimisticId),
            )
            setIsSubmitting(false)
            setIsAiTyping(false)
            setStreamError(normalized)
            return false
          }
        }
      }

      // Automatic REST fallback when WebSocket is offline
      setIsAiTyping(true)
      try {
        const data = await sendConversationMessageRest(targetConversationId, {
          content: trimmed,
        })

        setMessages((prev) => {
          const withoutOptimistic = prev.filter(
            (item) => item.id !== optimisticId,
          )
          const persistedPair = [
            data?.user_message,
            data?.assistant_message,
          ].filter(Boolean)
          return mergeUniqueMessages(withoutOptimistic, persistedPair)
        })

        if (data?.conversation) {
          setConversationDetail(data.conversation)
          upsertConversationInList(data.conversation)
        }

        return true
      } catch (err) {
        const normalized = normalizeApiError(
          err,
          'Unable to send message right now.',
        )
        if (
          normalized.code === 'RATE_LIMITED' ||
          Boolean(normalized.retryAfterSeconds)
        ) {
          startCooldown(normalized.retryAfterSeconds || 10)
        }
        setMessages((prev) => prev.filter((item) => item.id !== optimisticId))
        setStreamError(normalized)
        toast.error(
          'Message failed',
          normalized.retryAfterSeconds
            ? `${normalized.message} Retry in ${normalized.retryAfterSeconds}s.`
            : normalized.message,
        )
        return false
      } finally {
        setIsAiTyping(false)
        setIsSubmitting(false)
      }
    },
    [
      emitAck,
      isConnected,
      socket,
      startCooldown,
      toast,
      upsertConversationInList,
    ],
  )

  useEffect(() => {
    dispatchPromptRef.current = dispatchMessageToConversation
  }, [dispatchMessageToConversation])

  // Flush any prompt queued from `/chat` right after navigating to `/chat/:newId`
  useEffect(() => {
    if (!conversationId || !pendingFirstPrompts.has(conversationId)) {
      return
    }
    const queuedContent = pendingFirstPrompts.get(conversationId)
    pendingFirstPrompts.delete(conversationId)

    if (queuedContent) {
      queueMicrotask(() => {
        dispatchPromptRef.current?.(conversationId, queuedContent)
      })
    }
  }, [conversationId])

  const sendPrompt = useCallback(
    async (rawContent) => {
      const trimmed = rawContent.trim()
      if (!trimmed) return false

      if (!conversationId) {
        setIsSubmitting(true)
        setStreamError(null)
        try {
          const created = await startNewConversation({
            model: selectedModel,
          })
          if (!created?.id) {
            setIsSubmitting(false)
            return false
          }
          pendingFirstPrompts.set(created.id, trimmed)
          setLoadedConversationId(created.id)
          setConversationDetail(created)
          navigate(`/chat/${created.id}`)
          return true
        } catch (err) {
          setIsSubmitting(false)
          const normalized = normalizeApiError(
            err,
            'Could not start a new conversation.',
          )
          setStreamError(normalized)
          toast.error('Could not start chat', getErrorMessage(normalized))
          return false
        }
      }

      return dispatchMessageToConversation(conversationId, trimmed)
    },
    [
      conversationId,
      dispatchMessageToConversation,
      navigate,
      selectedModel,
      startNewConversation,
      toast,
    ],
  )

  const stopGeneration = useCallback(async () => {
    if (!conversationId || !socket?.connected) return
    setIsStopping(true)
    try {
      await emitAck('chat:stop_generation', {
        conversation_id: conversationId,
      })
    } catch (err) {
      toast.error('Could not stop generation', getErrorMessage(err))
      setIsStopping(false)
    }
  }, [conversationId, emitAck, socket, toast])

  const loadOlderMessages = useCallback(async () => {
    if (
      !conversationId ||
      isLoadingOlder ||
      messagesMeta.page <= 1
    ) {
      return
    }

    const previousPage = messagesMeta.page - 1
    setIsLoadingOlder(true)
    try {
      const res = await getConversationMessages(conversationId, {
        page: previousPage,
        limit: messagesMeta.limit || 100,
      })
      setMessages((prev) => mergeUniqueMessages(res.messages || [], prev))
      setMessagesMeta((prev) => ({
        ...prev,
        page: previousPage,
      }))
    } catch (err) {
      toast.error('Could not load older messages', getErrorMessage(err))
    } finally {
      setIsLoadingOlder(false)
    }
  }, [conversationId, isLoadingOlder, messagesMeta.limit, messagesMeta.page, toast])

  const updateMessageFeedback = useCallback((messageId, feedback) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId
          ? {
              ...msg,
              feedback: feedback || null,
            }
          : msg,
      ),
    )
  }, [])

  const isLoadingHistory = Boolean(
    conversationId &&
      loadedConversationId !== conversationId &&
      !pendingFirstPrompts.has(conversationId),
  )

  const activeConversation =
    conversationId && loadedConversationId === conversationId
      ? conversationDetail || cachedConversation
      : cachedConversation

  const isGenerating = isSubmitting || isAiTyping || isStreaming

  return {
    conversation: activeConversation,
    messages: conversationId ? messages : [],
    hasOlderMessages: Boolean(conversationId && messagesMeta.page > 1),
    isLoadingHistory,
    isLoadingOlder,
    loadError:
      conversationId && loadedConversationId === conversationId
        ? loadError
        : null,
    streamError,
    clearStreamError: () => setStreamError(null),
    isSubmitting,
    isAiTyping,
    isStreaming,
    isStopping,
    isGenerating,
    cooldownSeconds,
    isCoolingDown,
    streamingContent,
    sendPrompt,
    stopGeneration,
    loadOlderMessages,
    updateMessageFeedback,
  }
}

export default useChatStream
