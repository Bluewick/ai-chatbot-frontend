import { BotIcon, ClockIcon, CpuIcon, OctagonXIcon } from 'lucide-react'
import { MarkdownRenderer } from '@/components/chat/MarkdownRenderer'
import { CopyButton } from '@/components/common/CopyButton'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import {
  formatCompactNumber,
  formatLatency,
  formatMessageTime,
} from '@/utils/formatDate.util'

export function MessageBubble({
  message,
  chatbotName = 'Assistant',
  isStreaming = false,
  renderFeedbackActions,
}) {
  const isUser = message.sender_role === 'user'
  const timeLabel = formatMessageTime(message.created_at)

  if (isUser) {
    return (
      <article className="group/msg ms-auto flex w-full max-w-[86%] flex-col items-end gap-1.5 sm:max-w-[76%]">
        <div
          className={cn(
            'rounded-3xl rounded-ee-md bg-primary px-4.5 py-2.5 text-[15px] leading-relaxed wrap-break-word whitespace-pre-wrap text-primary-foreground shadow-xs/5',
            message.isOptimistic && 'opacity-72',
          )}
        >
          {message.content}
        </div>

        <div className="flex items-center gap-1.5 px-1 text-xs text-muted-foreground opacity-100 transition-opacity md:opacity-0 md:group-focus-within/msg:opacity-100 md:group-hover/msg:opacity-100">
          {timeLabel && <span>{timeLabel}</span>}
          <CopyButton
            copiedToast="Prompt copied"
            label="Copy user prompt"
            size="icon-sm"
            text={message.content}
            variant="ghost"
          />
        </div>
      </article>
    )
  }

  const totalTokens =
    typeof message.prompt_tokens === 'number' ||
    typeof message.completion_tokens === 'number'
      ? (message.prompt_tokens || 0) + (message.completion_tokens || 0)
      : null
  const latencyLabel = formatLatency(message.latency_ms)

  return (
    <article className="group/msg flex w-full min-w-0 items-start gap-3.5">
      <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border bg-card text-foreground shadow-xs/5">
        <BotIcon aria-hidden="true" className="size-4" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] font-semibold text-foreground">
            {chatbotName}
          </span>
          {timeLabel && (
            <span className="text-xs text-muted-foreground">
              {timeLabel}
            </span>
          )}
          {isStreaming && (
            <Badge size="sm" variant="info">
              Streaming
            </Badge>
          )}
          {message.was_aborted && (
            <Badge size="sm" variant="warning">
              <OctagonXIcon aria-hidden="true" />
              Stopped
            </Badge>
          )}
        </div>

        <MarkdownRenderer
          content={message.content}
          isStreaming={isStreaming}
        />

        {!isStreaming && (
          <div className="mt-0.5 flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-1">
              <CopyButton
                copiedToast="Response copied"
                label="Copy assistant response"
                size="icon-sm"
                text={message.content}
                variant="ghost"
              />
              {typeof renderFeedbackActions === 'function' &&
                renderFeedbackActions(message)}
            </div>

            {(latencyLabel || totalTokens !== null) && (
              <div className="flex items-center gap-2.5 font-mono text-[11px] text-muted-foreground tabular-nums">
                {latencyLabel && (
                  <span
                    className="inline-flex items-center gap-1"
                    title="Response generation latency"
                  >
                    <ClockIcon aria-hidden="true" className="size-3" />
                    {latencyLabel}
                  </span>
                )}
                {totalTokens !== null && (
                  <span
                    className="inline-flex items-center gap-1"
                    title={`Prompt: ${message.prompt_tokens ?? 0} · Completion: ${message.completion_tokens ?? 0}`}
                  >
                    <CpuIcon aria-hidden="true" className="size-3" />
                    {formatCompactNumber(totalTokens)} tok
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  )
}

export default MessageBubble
