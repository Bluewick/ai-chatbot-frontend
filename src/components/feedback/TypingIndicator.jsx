import { BotIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export function TypingIndicator({ chatbotName = 'Assistant', className }) {
  return (
    <div
      aria-live="polite"
      className={cn('flex items-center gap-3 py-2', className)}
      role="status"
    >
      <div className="flex size-7 shrink-0 items-center justify-center rounded-full border bg-muted text-foreground">
        <BotIcon aria-hidden="true" className="size-4" />
      </div>
      <div className="flex items-center gap-2 rounded-2xl rounded-es-sm border bg-card px-3.5 py-2.5 text-xs text-muted-foreground shadow-xs/5">
        <span className="font-medium text-foreground">{chatbotName}</span>
        <span>is thinking</span>
        <span aria-hidden="true" className="inline-flex items-center gap-1 ps-0.5">
          <span
            className="animate-typing-dot size-1.5 rounded-full bg-foreground"
            style={{ animationDelay: '0ms' }}
          />
          <span
            className="animate-typing-dot size-1.5 rounded-full bg-foreground"
            style={{ animationDelay: '160ms' }}
          />
          <span
            className="animate-typing-dot size-1.5 rounded-full bg-foreground"
            style={{ animationDelay: '320ms' }}
          />
        </span>
      </div>
    </div>
  )
}

export default TypingIndicator
