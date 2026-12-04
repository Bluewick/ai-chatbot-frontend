import {
  Code2Icon,
  DatabaseIcon,
  LayoutGridIcon,
  LightbulbIcon,
  SparklesIcon,
  WrenchIcon,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { BotAvatar } from '@/components/bots/BotAvatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

const STARTER_PROMPTS = [
  {
    id: 'architecture',
    icon: LightbulbIcon,
    title: 'WebSockets vs HTTP Polling',
    description: 'Compare real-time trade-offs, latency, and scaling patterns.',
    prompt:
      'Explain how WebSockets differ from HTTP polling, with a clear comparison table and when to pick each.',
  },
  {
    id: 'code',
    icon: Code2Icon,
    title: 'React Streaming Hook',
    description: 'Design a clean custom hook with cancellation support.',
    prompt:
      'Show a clean React custom hook pattern for handling streaming responses with AbortController cleanup.',
  },
  {
    id: 'database',
    icon: DatabaseIcon,
    title: 'PostgreSQL Indexing',
    description: 'Optimize multi-tenant chat history queries with UUIDs.',
    prompt:
      'What composite indexes work best in PostgreSQL for paginated chat messages and user conversation lists?',
  },
  {
    id: 'debugging',
    icon: WrenchIcon,
    title: 'API Rate Limiter',
    description: 'Implement a token-bucket rate limiter in Express.js.',
    prompt:
      'Write a lightweight token-bucket rate-limiting middleware in Node.js and Express with Retry-After headers.',
  },
]

export function WelcomePromptGrid({
  userName = '',
  chatbotName = 'Assistant',
  systemPersona = null,
  activeBot = null,
  disabled = false,
  onSelectPrompt,
}) {
  const firstName = userName?.trim()?.split(/\s+/)[0] || 'there'
  const botPrompts =
    Array.isArray(activeBot?.starter_prompts) &&
    activeBot.starter_prompts.length > 0
      ? activeBot.starter_prompts.map((item, idx) => ({
          id: `${activeBot.id}-prompt-${idx}`,
          icon: STARTER_PROMPTS[idx % STARTER_PROMPTS.length].icon,
          title: item.title,
          description: item.description,
          prompt: item.prompt,
        }))
      : STARTER_PROMPTS

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col justify-center gap-7 px-4 pt-14 pb-8 sm:px-6 sm:pt-10">
        <div className="flex flex-col items-start gap-3.5">
          <div className="flex w-full flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <BotAvatar
                avatarUrl={activeBot?.avatar_url}
                icon={activeBot?.icon}
                name={chatbotName}
                size="lg"
              />
              {activeBot ? (
                <Badge className="rounded-full px-2.5 py-0.5" variant="info">
                  <SparklesIcon aria-hidden="true" />
                  {activeBot.category || 'AI Bot'}
                </Badge>
              ) : (
                systemPersona && (
                  <Badge className="rounded-full px-2.5 py-0.5" variant="info">
                    <SparklesIcon aria-hidden="true" />
                    Custom persona active
                  </Badge>
                )
              )}
            </div>

            <Button
              className="rounded-xl"
              render={<Link to="/bots" />}
              size="sm"
              variant="outline"
            >
              <LayoutGridIcon aria-hidden="true" />
              <span>Switch bot</span>
            </Button>
          </div>

          <div className="flex flex-col gap-1.5">
            <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              How can {chatbotName} help, {firstName}?
            </h1>
            <p className="text-[15px] text-muted-foreground">
              {activeBot?.tagline ||
                'Pick a starter prompt below or ask anything in your own words.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {botPrompts.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                className="group flex cursor-pointer flex-col items-start gap-2 rounded-2xl border bg-card/75 p-4 text-start shadow-xs/5 transition-all outline-none hover:border-ring/32 hover:bg-accent/55 focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
                disabled={disabled}
                onClick={() => onSelectPrompt?.(item.prompt)}
                type="button"
              >
                <div className="flex items-center gap-2.5 text-sm font-medium text-foreground">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border bg-background text-muted-foreground transition-colors group-hover:text-foreground">
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  <span>{item.title}</span>
                </div>
                <p className="text-[13px] leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default WelcomePromptGrid
