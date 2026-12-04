import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowDownIcon, HistoryIcon } from 'lucide-react'
import { MessageBubble } from '@/components/chat/MessageBubble'
import { TypingIndicator } from '@/components/feedback/TypingIndicator'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'

const BOTTOM_STICKY_THRESHOLD_PX = 96

export function MessageList({
  conversationId,
  messages = [],
  chatbotName = 'Assistant',
  isAiTyping = false,
  isStreaming = false,
  streamingContent = '',
  hasOlderMessages = false,
  isLoadingOlder = false,
  onLoadOlder,
  renderFeedbackActions,
}) {
  const containerRef = useRef(null)
  const bottomAnchorRef = useRef(null)
  const latestRegionRef = useRef(null)
  const isPinnedToBottomRef = useRef(true)
  const [showJumpButton, setShowJumpButton] = useState(false)

  const getViewport = useCallback(() => {
    return (
      containerRef.current?.querySelector('[data-slot="scroll-area-viewport"]') ||
      null
    )
  }, [])

  const scrollViewportToBottom = useCallback(
    (behavior = 'smooth') => {
      const viewport = getViewport()
      if (viewport) {
        viewport.scrollTo({
          top: viewport.scrollHeight,
          behavior,
        })
      } else {
        bottomAnchorRef.current?.scrollIntoView({
          behavior,
          block: 'end',
        })
      }
      isPinnedToBottomRef.current = true
    },
    [getViewport],
  )

  const handleJumpToLatest = useCallback(() => {
    scrollViewportToBottom('smooth')
    setShowJumpButton(false)
    latestRegionRef.current?.focus({ preventScroll: true })
  }, [scrollViewportToBottom])

  // Attach scroll listener to Base UI ScrollArea viewport
  useEffect(() => {
    const viewport = getViewport()
    if (!viewport) return undefined

    const handleScroll = () => {
      const distanceFromBottom =
        viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight
      const isNearBottom = distanceFromBottom <= BOTTOM_STICKY_THRESHOLD_PX
      isPinnedToBottomRef.current = isNearBottom
      setShowJumpButton(!isNearBottom)
    }

    viewport.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      viewport.removeEventListener('scroll', handleScroll)
    }
  }, [getViewport, conversationId])

  // Initial scroll to latest message when opening or switching conversations
  useEffect(() => {
    isPinnedToBottomRef.current = true
    if (
      typeof CSS === 'undefined' ||
      !CSS.supports('scroll-initial-target', 'nearest')
    ) {
      scrollViewportToBottom('instant')
    } else {
      scrollViewportToBottom('instant')
    }
  }, [conversationId, scrollViewportToBottom])

  // Auto-follow bottom while pinned as new messages or streaming chunks arrive
  useEffect(() => {
    if (!isPinnedToBottomRef.current) return
    scrollViewportToBottom(isStreaming ? 'instant' : 'smooth')
  }, [
    messages.length,
    streamingContent,
    isAiTyping,
    isStreaming,
    scrollViewportToBottom,
  ])

  return (
    <div ref={containerRef} className="relative flex min-h-0 flex-1 flex-col">
      <ScrollArea className="flex-1" scrollFade>
        <div
          aria-live="polite"
          aria-relevant="additions"
          className="mx-auto flex w-full max-w-3xl flex-col gap-7 px-4 pt-14 pb-8 sm:px-6 sm:pt-8"
        >
          {hasOlderMessages && (
            <div className="flex justify-center">
              <Button
                className="rounded-full px-3.5"
                loading={isLoadingOlder}
                onClick={onLoadOlder}
                size="sm"
                type="button"
                variant="outline"
              >
                <HistoryIcon aria-hidden="true" />
                {isLoadingOlder ? 'Loading history...' : 'Load earlier messages'}
              </Button>
            </div>
          )}

          {messages.map((message, index) => {
            const isLast = index === messages.length - 1
            return (
              <div
                key={message.id}
                ref={isLast && !isStreaming ? latestRegionRef : undefined}
                className="outline-none"
                tabIndex={isLast && !isStreaming ? -1 : undefined}
              >
                <MessageBubble
                  chatbotName={chatbotName}
                  message={message}
                  renderFeedbackActions={renderFeedbackActions}
                />
              </div>
            )
          })}

          {isStreaming && (
            <div ref={latestRegionRef} className="outline-none" tabIndex={-1}>
              <MessageBubble
                chatbotName={chatbotName}
                isStreaming
                message={{
                  id: 'streaming-assistant-message',
                  sender_role: 'assistant',
                  content: streamingContent,
                  created_at: null,
                }}
              />
            </div>
          )}

          {isAiTyping && !isStreaming && (
            <TypingIndicator chatbotName={chatbotName} />
          )}

          <div
            ref={bottomAnchorRef}
            aria-hidden="true"
            className="h-px w-full"
            style={{ scrollInitialTarget: 'nearest' }}
          />
        </div>
      </ScrollArea>

      {showJumpButton && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex justify-center">
          <Button
            className="pointer-events-auto rounded-full bg-popover/95 px-3.5 shadow-md/10 backdrop-blur-sm"
            onClick={handleJumpToLatest}
            size="sm"
            type="button"
            variant="outline"
          >
            <ArrowDownIcon aria-hidden="true" />
            Jump to latest
          </Button>
        </div>
      )}
    </div>
  )
}

export default MessageList
