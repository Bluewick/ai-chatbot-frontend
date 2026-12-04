import { useState } from 'react'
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
import { Input } from '@/components/ui/input'
import { useConversations } from '@/hooks/useConversations'
import { useToast } from '@/hooks/useToast'
import { getErrorMessage } from '@/utils/error.util'

export function RenameConversationDialog({
  conversation,
  open,
  onOpenChange,
  onRenamed,
}) {
  const toast = useToast()
  const { renameConversationById } = useConversations()

  const [title, setTitle] = useState(() => conversation?.title || '')
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  const handleOpenChange = (nextOpen) => {
    if (saving) return
    onOpenChange?.(nextOpen)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!conversation?.id) return

    const trimmed = title.trim()
    if (!trimmed) {
      setError('Conversation title cannot be empty.')
      return
    }
    if (trimmed.length > 200) {
      setError('Title must not exceed 200 characters.')
      return
    }
    if (trimmed === conversation.title) {
      onOpenChange?.(false)
      return
    }

    setError(null)
    setSaving(true)

    try {
      const updated = await renameConversationById(conversation.id, trimmed)
      toast.success('Conversation renamed', `Updated to "${trimmed}".`)
      onRenamed?.(updated)
      onOpenChange?.(false)
    } catch (err) {
      setError(getErrorMessage(err, 'Could not rename conversation.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog onOpenChange={handleOpenChange} open={open}>
      <DialogPopup className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Rename conversation</DialogTitle>
          <DialogDescription>
            Give this chat thread a concise, recognizable title.
          </DialogDescription>
        </DialogHeader>

        <form className="contents" noValidate onSubmit={handleSubmit}>
          <DialogPanel className="flex flex-col gap-3">
            <Field invalid={Boolean(error)} name="title">
              <FieldLabel htmlFor="rename-conversation-title">Title</FieldLabel>
              <Input
                autoFocus
                disabled={saving}
                enterKeyHint="done"
                id="rename-conversation-title"
                maxLength={200}
                name="title"
                onChange={(e) => {
                  setTitle(e.target.value)
                  if (error) setError(null)
                }}
                placeholder="Conversation title"
                type="text"
                value={title}
              />
              {error ? (
                <FieldError>{error}</FieldError>
              ) : (
                <FieldDescription>
                  {title.trim().length}/200 characters
                </FieldDescription>
              )}
            </Field>
          </DialogPanel>

          <DialogFooter>
            <DialogClose
              render={
                <Button disabled={saving} type="button" variant="ghost" />
              }
            >
              Cancel
            </DialogClose>
            <Button loading={saving} type="submit">
              {saving ? 'Saving...' : 'Save Title'}
            </Button>
          </DialogFooter>
        </form>
      </DialogPopup>
    </Dialog>
  )
}

export default RenameConversationDialog
