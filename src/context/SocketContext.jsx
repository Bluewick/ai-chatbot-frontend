import { useCallback, useEffect, useMemo, useState } from 'react'
import { SocketContext } from '@/context/contexts'
import { useAuth } from '@/hooks/useAuth'
import { useConversations } from '@/hooks/useConversations'
import {
  connectSocket,
  disconnectSocket,
  emitSocketEvent,
} from '@/services/socket.service'
import {
  ACCOUNT_DEACTIVATED_EVENT,
  AUTH_EXPIRED_EVENT,
  clearStoredAuth,
  dispatchAuthLifecycleEvent,
} from '@/utils/storage.util'

export function SocketProvider({ children }) {
  const { isAuthenticated, token } = useAuth()
  const { upsertConversationInList } = useConversations()

  const [socket, setSocket] = useState(null)
  const [connectionStatus, setConnectionStatus] = useState('offline')

  useEffect(() => {
    if (!isAuthenticated || !token) {
      disconnectSocket()
      return undefined
    }

    const client = connectSocket(token)
    if (!client) {
      return undefined
    }

    const handleConnect = () => {
      setSocket(client)
      setConnectionStatus('connected')
    }

    const handleDisconnect = () => {
      setConnectionStatus(client.active ? 'reconnecting' : 'offline')
    }

    const handleReconnectAttempt = () => {
      setConnectionStatus('reconnecting')
    }

    const handleConnectError = (err) => {
      const errorCode = err?.data?.code
      const errorMessage = err?.data?.message || err?.message

      if (errorCode === 'UNAUTHORIZED_ACCESS') {
        clearStoredAuth()
        disconnectSocket()
        dispatchAuthLifecycleEvent(AUTH_EXPIRED_EVENT, {
          message: errorMessage,
        })
        return
      }

      if (errorCode === 'FORBIDDEN') {
        clearStoredAuth()
        disconnectSocket()
        dispatchAuthLifecycleEvent(ACCOUNT_DEACTIVATED_EVENT, {
          message: errorMessage,
        })
        return
      }

      setConnectionStatus('offline')
    }

    const handleConversationUpdated = (payload) => {
      if (payload?.conversation) {
        upsertConversationInList(payload.conversation)
      }
    }

    client.on('connect', handleConnect)
    client.on('disconnect', handleDisconnect)
    client.io.on('reconnect_attempt', handleReconnectAttempt)
    client.on('connect_error', handleConnectError)
    client.on('conversation:updated', handleConversationUpdated)

    // Sync initial state asynchronously via microtask to stay React-Compiler pure
    queueMicrotask(() => {
      setSocket(client)
      setConnectionStatus(client.connected ? 'connected' : 'connecting')
    })

    return () => {
      client.off('connect', handleConnect)
      client.off('disconnect', handleDisconnect)
      client.io.off('reconnect_attempt', handleReconnectAttempt)
      client.off('connect_error', handleConnectError)
      client.off('conversation:updated', handleConversationUpdated)
    }
  }, [isAuthenticated, token, upsertConversationInList])

  const emitAck = useCallback(
    (eventName, payload, timeoutMs) => {
      return emitSocketEvent(socket, eventName, payload, timeoutMs)
    },
    [socket],
  )

  const activeSocket = isAuthenticated && token ? socket : null
  const activeStatus =
    isAuthenticated && token ? connectionStatus : 'offline'

  const value = useMemo(
    () => ({
      socket: activeSocket,
      connectionStatus: activeStatus,
      isConnected: activeStatus === 'connected' && Boolean(activeSocket?.connected),
      emitAck,
    }),
    [activeSocket, activeStatus, emitAck],
  )

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  )
}

export default SocketProvider
