import { useState } from 'react'
import { StarIcon, ThumbsDownIcon, Trash2Icon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field'
import { Fieldset, FieldsetLegend } from '@/components/ui/fieldset'
import { RadioGroupPrimitive, RadioPrimitive } from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/useToast'
import { cn } from '@/lib/utils'
import {
  deleteMessageFeedbackById,
  submitMessageFeedback,
  updateMessageFeedbackById,
} from '@/services/feedback.service'
import { getErrorMessage } from '@/utils/error.util'
import { formatNumber } from '@/utils/formatDate.util'

const MAX_COMMENT_LENGTH = 1000

const RATING_OPTIONS = [
  { value: '-1', label: 'Needs work', score: -1, isNegative: true },
  { value: '1', label: '1', score: 1 },
  { value: '2', label: '2', score: 2 },
  { value: '3', label: '3', score: 3 },
  { value: '4', label: '4', score: 4 },
  { value: '5', label: '5', score: 5 },
]

export function FeedbackDialog({
  message,
  initialRating,
  open,
  onOpenChange,
  onFeedbackSaved,
}) {
  const toast = useToast()
  const existingFeedback = message?.feedback || null

  const defaultRatingStr = String(
    initialRating ?? existingFeedback?.rating ?? 5,
  )

  const [ratingValue, setRatingValue] = useState(defaultRatingStr)
  const [comment, setComment] = useState(existingFeedback?.comment || '')
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [removing, setRemoving] = useState(false)

  const isBusy = saving || removing

  const handleOpenChange = (nextOpen) => {
    if (isBusy) return
    onOpenChange?.(nextOpen)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!message?.id) return

    const parsedRating = Number.parseInt(ratingValue, 10)
    if (
      Number.isNaN(parsedRating) ||
      (parsedRating !== -1 && (parsedRating < 1 || parsedRating > 5))
    ) {
      setError('Select a rating before saving.')
      return
    }

    if (comment.trim().length > MAX_COMMENT_LENGTH) {
      setError(`Comment must not exceed ${MAX_COMMENT_LENGTH} characters.`)
      return
    }

    setError(null)
    setSaving(true)

    try {
      const saved = existingFeedback?.id
        ? await updateMessageFeedbackById(message.id, {
            rating: parsedRating,
            comment,
          })
        : await submitMessageFeedback({
            message_id: message.id,
            rating: parsedRating,
            comment,
          })

      onFeedbackSaved?.(message.id, saved)
      toast.success(
        'Feedback saved',
        'Thank you for helping improve response quality.',
      )
      onOpenChange?.(false)
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to save feedback.'))
    } finally {
      setSaving(false)
    }
  }

  const handleRemove = async () => {
    if (!message?.id || !existingFeedback) return

    setError(null)
    setRemoving(true)

    try {
      await deleteMessageFeedbackById(message.id)
      onFeedbackSaved?.(message.id, null)
      toast.info('Feedback removed', 'Your rating has been cleared.')
      onOpenChange?.(false)
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to remove feedback.'))
    } finally {
      setRemoving(false)
    }
  }

  const numericSelected = Number.parseInt(ratingValue, 10)

  return (
    <Dialog onOpenChange={handleOpenChange} open={open}>
      <DialogPopup className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {existingFeedback ? 'Update response feedback' : 'Rate AI response'}
          </DialogTitle>
          <DialogDescription>
            Share a score or brief note on how helpful this response was.
          </DialogDescription>
        </DialogHeader>

        <form className="contents" noValidate onSubmit={handleSubmit}>
          <DialogPanel className="flex flex-col gap-4">
            <Fieldset className="flex flex-col gap-2">
              <FieldsetLegend className="text-xs font-medium text-foreground">
                Rating
              </FieldsetLegend>
              <RadioGroupPrimitive
                aria-label="Response rating"
                className="flex flex-wrap items-center gap-1.5"
                disabled={isBusy}
                onValueChange={setRatingValue}
                value={ratingValue}
              >
                {RATING_OPTIONS.map((opt) => {
                  const isSelected = ratingValue === opt.value
                  const isFilledStar =
                    !opt.isNegative &&
                    numericSelected >= 1 &&
                    opt.score <= numericSelected

                  return (
                    <RadioPrimitive.Root
                      key={opt.value}
                      className={cn(
                        'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50',
                        isSelected
                          ? opt.isNegative
                            ? 'border-destructive/50 bg-destructive/12 text-destructive-foreground'
                            : 'border-primary bg-primary text-primary-foreground'
                          : 'border-input bg-background text-foreground hover:bg-accent',
                      )}
                      value={opt.value}
                    >
                      {opt.isNegative ? (
                        <>
                          <ThumbsDownIcon
                            aria-hidden="true"
                            className="size-3.5"
                          />
                          <span>{opt.label}</span>
                        </>
                      ) : (
                        <>
                          <StarIcon
                            aria-hidden="true"
                            className={cn(
                              'size-3.5',
                              isFilledStar && !isSelected && 'fill-warning text-warning',
                              isSelected && 'fill-current',
                            )}
                          />
                          <span>{opt.label}</span>
                        </>
                      )}
                    </RadioPrimitive.Root>
                  )
                })}
              </RadioGroupPrimitive>
            </Fieldset>

            <Field invalid={Boolean(error)} name="comment">
              <FieldLabel htmlFor="feedback-comment">
                Comment <span className="font-normal text-muted-foreground">(optional)</span>
              </FieldLabel>
              <Textarea
                disabled={isBusy}
                id="feedback-comment"
                maxLength={MAX_COMMENT_LENGTH}
                name="comment"
                onChange={(e) => {
                  setComment(e.target.value)
                  if (error) setError(null)
                }}
                placeholder="What worked well, or what could be improved?"
                value={comment}
              />
              {error ? (
                <FieldError>{error}</FieldError>
              ) : (
                <FieldDescription className="tabular-nums">
                  {formatNumber(comment.length)}/{formatNumber(MAX_COMMENT_LENGTH)} characters
                </FieldDescription>
              )}
            </Field>
          </DialogPanel>

          <DialogFooter className="sm:justify-between">
            <div>
              {existingFeedback && (
                <Button
                  disabled={saving}
                  loading={removing}
                  onClick={handleRemove}
                  size="sm"
                  type="button"
                  variant="destructive-outline"
                >
                  <Trash2Icon aria-hidden="true" />
                  {removing ? 'Removing...' : 'Remove'}
                </Button>
              )}
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <DialogClose
                render={
                  <Button disabled={isBusy} type="button" variant="ghost" />
                }
              >
                Cancel
              </DialogClose>
              <Button disabled={removing} loading={saving} type="submit">
                {saving ? 'Saving...' : 'Save Feedback'}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogPopup>
    </Dialog>
  )
}

export default FeedbackDialog
