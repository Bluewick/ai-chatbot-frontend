import { useCallback, useEffect, useRef, useState } from 'react'
import { AlertCircleIcon, CheckIcon, CopyIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { anchoredToastManager } from '@/components/ui/toast'
import { cn } from '@/lib/utils'

let lastLiveAnnouncement = ''

function legacyCopyFallback(value) {
  if (typeof document === 'undefined') return false
  const previousFocus = document.activeElement
  const field = Object.assign(document.createElement('textarea'), {
    value,
  })
  field.setAttribute('readonly', '')
  field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0'
  document.body.append(field)
  field.select()
  try {
    return document.execCommand('copy')
  } finally {
    field.remove()
    if (previousFocus && typeof previousFocus.focus === 'function') {
      previousFocus.focus({ preventScroll: true })
    }
  }
}

export function CopyButton({
  text,
  targetId,
  label = 'Copy to clipboard',
  copiedToast = 'Copied',
  failedToast = 'Copy failed',
  size = 'icon-xs',
  variant = 'ghost',
  showToast = true,
  className,
  children,
  ...props
}) {
  const buttonRef = useRef(null)
  const timeoutRef = useRef(null)
  const [copyState, setCopyState] = useState('idle') // 'idle' | 'copied' | 'failed'
  const [liveMessage, setLiveMessage] = useState('')

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  const reportOutcome = useCallback(
    (ok) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }

      setCopyState(ok ? 'copied' : 'failed')

      let message = ok ? copiedToast : failedToast
      if (message === lastLiveAnnouncement) {
        message = `${message}\u00A0`
      }
      lastLiveAnnouncement = message
      setLiveMessage(message)

      if (showToast && buttonRef.current) {
        anchoredToastManager.add({
          id: 'copy-anchored-feedback',
          title: ok ? copiedToast : failedToast,
          data: { tooltipStyle: true },
          positionerProps: {
            anchor: buttonRef.current,
            sideOffset: 6,
          },
          timeout: 1600,
          type: ok ? 'success' : 'error',
        })
      }

      timeoutRef.current = setTimeout(() => {
        setCopyState('idle')
        setLiveMessage('')
      }, 2000)
    },
    [copiedToast, failedToast, showToast],
  )

  const performCopy = useCallback(async () => {
    let resolvedText = typeof text === 'string' ? text : ''

    if (!resolvedText && targetId && typeof document !== 'undefined') {
      const targetEl = document.getElementById(targetId)
      if (targetEl) {
        resolvedText = targetEl.matches('input, textarea')
          ? targetEl.value
          : targetEl.innerText.trim()
      }
    }

    if (!resolvedText) return

    try {
      await navigator.clipboard.writeText(resolvedText)
      reportOutcome(true)
    } catch {
      const ok = legacyCopyFallback(resolvedText)
      reportOutcome(ok)
    }
  }, [reportOutcome, targetId, text])

  useEffect(() => {
    if (!targetId || typeof window === 'undefined' || !('CommandEvent' in window)) {
      return undefined
    }

    const handleCommand = (event) => {
      if (
        event.source === buttonRef.current &&
        typeof event.command === 'string' &&
        event.command === '--copy'
      ) {
        performCopy()
      }
    }

    document.addEventListener('command', handleCommand, true)
    return () => {
      document.removeEventListener('command', handleCommand, true)
    }
  }, [performCopy, targetId])

  const handleClick = (event) => {
    props.onClick?.(event)
    if (event.defaultPrevented) return

    // If Invoker Commands natively dispatch on targetId, the capture listener handles it
    if (targetId && typeof window !== 'undefined' && 'CommandEvent' in window) {
      return
    }
    performCopy()
  }

  const commandAttrs = targetId
    ? { command: '--copy', commandfor: targetId }
    : {}

  const accessibleLabelProps = children ? {} : { 'aria-label': label }

  return (
    <span className="relative inline-flex items-center">
      <Button
        ref={buttonRef}
        className={cn('min-h-6 min-w-6', className)}
        data-copied={copyState === 'copied' ? '' : undefined}
        data-failed={copyState === 'failed' ? '' : undefined}
        size={size}
        type="button"
        variant={variant}
        {...accessibleLabelProps}
        {...commandAttrs}
        {...props}
        onClick={handleClick}
      >
        {copyState === 'copied' ? (
          <CheckIcon aria-hidden="true" className="text-success-foreground" />
        ) : copyState === 'failed' ? (
          <AlertCircleIcon
            aria-hidden="true"
            className="text-destructive-foreground"
          />
        ) : (
          <CopyIcon aria-hidden="true" />
        )}
        {children}
      </Button>
      <span className="sr-only" role="status">
        {liveMessage}
      </span>
    </span>
  )
}

export default CopyButton
