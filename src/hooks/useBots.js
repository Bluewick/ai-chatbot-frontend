import { useContext } from 'react'
import { BotsContext } from '@/context/contexts'

export function useBots() {
  const context = useContext(BotsContext)
  if (!context) {
    throw new Error('useBots must be used within a BotsProvider')
  }
  return context
}

export default useBots
