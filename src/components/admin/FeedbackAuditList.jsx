import {
  ChevronDownIcon,
  ClockIcon,
  MessageSquareHeartIcon,
  SparklesIcon,
  StarIcon,
  ThumbsDownIcon,
} from 'lucide-react'
import { MarkdownRenderer } from '@/components/chat/MarkdownRenderer'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardDescription,
  CardHeader,
  CardPanel,
  CardTitle,
} from '@/components/ui/card'
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { Frame } from '@/components/ui/frame'
import {
  formatDateTime,
  formatLatency,
  formatRelativeTime,
} from '@/utils/formatDate.util'

export function FeedbackAuditList({
  items = [],
  hasActiveFilters = false,
  onClearFilters,
}) {
  if (items.length === 0) {
    return (
      <Frame className="bg-card">
        <Empty className="py-10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <MessageSquareHeartIcon aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle className="text-sm">No feedback entries</EmptyTitle>
            <EmptyDescription>
              {hasActiveFilters
                ? 'No user ratings matched the selected sentiment or star filter.'
                : 'User ratings and comments on assistant responses will appear here.'}
            </EmptyDescription>
          </EmptyHeader>
          {hasActiveFilters && (
            <EmptyContent>
              <Button
                onClick={onClearFilters}
                size="xs"
                type="button"
                variant="outline"
              >
                Clear Filters
              </Button>
            </EmptyContent>
          )}
        </Empty>
      </Frame>
    )
  }

  return (
    <Frame className="flex flex-col gap-1.5 p-1.5">
      {items.map((entry) => {
        const isNegative = entry.rating === -1
        const latencyLabel = formatLatency(entry.assistant_message?.latency_ms)

        return (
          <Card key={entry.id}>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {isNegative ? (
                    <Badge size="sm" variant="error">
                      <ThumbsDownIcon aria-hidden="true" />
                      Needs work (-1)
                    </Badge>
                  ) : (
                    <Badge size="sm" variant="success">
                      <StarIcon aria-hidden="true" className="fill-current" />
                      {entry.rating} / 5
                    </Badge>
                  )}

                  {entry.conversation?.model && (
                    <Badge size="sm" variant="outline">
                      <SparklesIcon aria-hidden="true" />
                      {entry.conversation.model}
                    </Badge>
                  )}

                  {latencyLabel && (
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground tabular-nums">
                      <ClockIcon aria-hidden="true" className="size-3" />
                      {latencyLabel}
                    </span>
                  )}
                </div>

                <span
                  className="text-xs text-muted-foreground"
                  title={formatDateTime(entry.updated_at || entry.created_at)}
                >
                  {formatRelativeTime(entry.updated_at || entry.created_at)}
                </span>
              </div>

              <CardTitle className="pt-1 text-sm font-semibold">
                {entry.conversation?.title || 'Untitled Conversation'}
              </CardTitle>
              <CardDescription className="text-xs">
                Rated by{' '}
                <strong className="font-medium text-foreground">
                  {entry.user?.full_name || 'Unknown user'}
                </strong>{' '}
                ({entry.user?.email || '—'})
              </CardDescription>
            </CardHeader>

            <CardPanel className="flex flex-col gap-3 pt-0">
              {entry.comment ? (
                <blockquote className="rounded-lg border bg-muted/40 px-3.5 py-2.5 text-xs leading-relaxed text-foreground">
                  &ldquo;{entry.comment}&rdquo;
                </blockquote>
              ) : (
                <p className="text-xs text-muted-foreground italic">
                  No written comment provided.
                </p>
              )}

              {entry.assistant_message?.content && (
                <Collapsible>
                  <CollapsibleTrigger
                    render={
                      <Button
                        className="group/trig gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                        size="xs"
                        type="button"
                        variant="ghost"
                      />
                    }
                  >
                    <ChevronDownIcon
                      aria-hidden="true"
                      className="transition-transform duration-200 in-data-[panel-open]:rotate-180"
                    />
                    <span>Inspect evaluated AI response</span>
                  </CollapsibleTrigger>

                  <CollapsiblePanel>
                    <div className="mt-2 rounded-xl border bg-muted/32 p-3.5">
                      <MarkdownRenderer
                        className="text-xs"
                        content={entry.assistant_message.content}
                      />
                    </div>
                  </CollapsiblePanel>
                </Collapsible>
              )}
            </CardPanel>
          </Card>
        )
      })}
    </Frame>
  )
}

export default FeedbackAuditList
