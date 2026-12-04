import { useCallback, useEffect, useState } from 'react'

export function useRateLimitCooldown() {
  const [cooldownSeconds, setCooldownSeconds] = useState(0)

  useEffect(() => {
    if (cooldownSeconds <= 0) {
      return undefined
    }

    const timer = setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)

    return () => {
      clearInterval(timer)
    }
  }, [cooldownSeconds])

  const startCooldown = useCallback((seconds) => {
    const parsed = Math.ceil(Number(seconds) || 0)
    if (parsed > 0) {
      setCooldownSeconds(parsed)
    }
  }, [])

  return {
    cooldownSeconds,
    isCoolingDown: cooldownSeconds > 0,
    startCooldown,
  }
}

export default useRateLimitCooldown
