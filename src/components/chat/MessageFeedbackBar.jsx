import { useState } from 'react'
import {
  MessageSquareTextIcon,
  StarIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipPopup,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useToast } from '@/hooks/useToast'
import { cn } from '@/lib/utils'
import {
  deleteMessageFeedbackById,
  submitMessageFeedback,
  updateMessageFeedbackById,
} from '@/services/feedback.service'
import { getErrorMessage } from '@/utils/error.util'

export function MessageFeedbackBar({
  message,
  onFeedbackUpdated,
  onOpenDialog,
}) {
  const toast = useToast()
  const [pendingAction, setPendingAction] = useState(null) // 'up' | 'down' | null

  if (!message?.id || message.isOptimistic) {
    return null
  }

  const feedback = message.feedback || null
  const isPositive = typeof feedback?.rating === 'number' && feedback.rating >= 1
  const isNegative = feedback?.rating === -1
  const hasComment = Boolean(feedback?.comment?.trim())

  const handleQuickThumb = async (direction) => {
    if (pendingAction) return

    const isTogglingOff =
      (direction === 'up' && isPositive) ||
      (direction === 'down' && isNegative)

    setPendingAction(direction)

    try {
      if (isTogglingOff) {
        await deleteMessageFeedbackById(message.id)
        onFeedbackUpdated?.(message.id, null)
        return
      }

      const targetRating = direction === 'up' ? 5 : -1
      const saved = feedback?.id
        ? await updateMessageFeedbackById(message.id, {
            rating: targetRating,
            comment: feedback.comment || null,
          })
        : await submitMessageFeedback({
            message_id: message.id,
            rating: targetRating,
            comment: null,
          })

      onFeedbackUpdated?.(message.id, saved)

      if (direction === 'down') {
        toast.add({
          id: `feedback-down-${message.id}`,
          title: 'Marked as unhelpful',
          description: 'Want to share what went wrong?',
          type: 'info',
          actionProps: {
            children: 'Add note',
            onClick: () => {
              onOpenDialog?.({ ...message, feedback: saved }, -1)
            },
          },
        })
      }
    } catch (err) {
      toast.error('Rating failed', getErrorMessage(err))
    } finally {
      setPendingAction(null)
    }
  }

  return (
    <TooltipProvider>
      <div className="inline-flex items-center gap-1">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                aria-label={
                  isPositive ? 'Remove helpful rating' : 'Mark response helpful'
                }
                aria-pressed={isPositive}
                className={cn(
                  isPositive &&
                    'bg-success/12 text-success-foreground hover:bg-success/20',
                )}
                disabled={pendingAction !== null && pendingAction !== 'up'}
                loading={pendingAction === 'up'}
                onClick={() => handleQuickThumb('up')}
                size="icon-sm"
                type="button"
                variant="ghost"
              />
            }
          >
            <ThumbsUpIcon aria-hidden="true" />
          </TooltipTrigger>
          <TooltipPopup>
            {isPositive ? 'Helpful (click to clear)' : 'Helpful response'}
          </TooltipPopup>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                aria-label={
                  isNegative
                    ? 'Remove unhelpful rating'
                    : 'Mark response unhelpful'
                }
                aria-pressed={isNegative}
                className={cn(
                  isNegative &&
                    'bg-destructive/12 text-destructive-foreground hover:bg-destructive/20',
                )}
                disabled={pendingAction !== null && pendingAction !== 'down'}
                loading={pendingAction === 'down'}
                onClick={() => handleQuickThumb('down')}
                size="icon-sm"
                type="button"
                variant="ghost"
              />
            }
          >
            <ThumbsDownIcon aria-hidden="true" />
          </TooltipTrigger>
          <TooltipPopup>
            {isNegative ? 'Needs work (click to clear)' : 'Needs improvement'}
          </TooltipPopup>
        </Tooltip>

        <Button
          className={cn(
            'text-xs text-muted-foreground hover:text-foreground',
            (hasComment || (isPositive && feedback.rating < 5)) &&
              'text-foreground',
          )}
          disabled={pendingAction !== null}
          onClick={() => onOpenDialog?.(message, feedback?.rating)}
          size="sm"
          type="button"
          variant="ghost"
        >
          {isPositive ? (
            <>
              <StarIcon
                aria-hidden="true"
                className="fill-warning text-warning"
              />
              <span className="tabular-nums">{feedback.rating}/5</span>
              {hasComment && <span>· Note</span>}
            </>
          ) : hasComment ? (
            <>
              <MessageSquareTextIcon aria-hidden="true" />
              <span>Edit note</span>
            </>
          ) : (
            <>
              <MessageSquareTextIcon aria-hidden="true" />
              <span className="max-sm:sr-only">Rate</span>
            </>
          )}
        </Button>
      </div>
    </TooltipProvider>
  )
}

export default MessageFeedbackBar
