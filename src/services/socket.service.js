import { io } from 'socket.io-client'
import { WS_BASE_URL } from '@/services/api'
import { normalizeApiError } from '@/utils/error.util'

let socketInstance = null
let activeToken = null

export function connectSocket(token) {
  if (!token) {
    disconnectSocket()
    return null
  }

  if (socketInstance && activeToken === token) {
    if (!socketInstance.connected && !socketInstance.active) {
      socketInstance.connect()
    }
    return socketInstance
  }

  if (socketInstance) {
    socketInstance.disconnect()
    socketInstance = null
  }

  activeToken = token
  socketInstance = io(WS_BASE_URL, {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 8000,
    autoConnect: true,
  })

  return socketInstance
}

export function getSocket() {
  return socketInstance
}

export function disconnectSocket() {
  if (socketInstance) {
    socketInstance.removeAllListeners()
    socketInstance.disconnect()
    socketInstance = null
  }
  activeToken = null
}

export function emitSocketEvent(socket, eventName, payload = {}, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    if (!socket || !socket.connected) {
      reject(
        normalizeApiError({
          code: 'SOCKET_DISCONNECTED',
          message: 'Real-time connection is currently unavailable.',
          details: [],
        }),
      )
      return
    }

    let settled = false
    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      reject(
        normalizeApiError({
          code: 'SOCKET_TIMEOUT',
          message: `Timed out waiting for "${eventName}" acknowledgement.`,
          details: [],
        }),
      )
    }, timeoutMs)

    socket.emit(eventName, payload, (ackResponse) => {
      if (settled) return
      settled = true
      clearTimeout(timer)

      if (ackResponse && ackResponse.success === false) {
        reject(normalizeApiError(ackResponse.error))
        return
      }

      resolve(ackResponse)
    })
  })
}
