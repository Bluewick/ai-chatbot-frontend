import { useState } from 'react'
import {
  ArchiveIcon,
  MessageSquarePlusIcon,
  RotateCcwIcon,
  SearchIcon,
  XIcon,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ConversationItem } from '@/components/chat/ConversationItem'
import { RenameConversationDialog } from '@/components/chat/RenameConversationDialog'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { SidebarConversationSkeleton } from '@/components/feedback/ChatSkeleton'
import { Button } from '@/components/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group'
import { RadioGroupPrimitive, RadioPrimitive } from '@/components/ui/radio-group'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  SegmentedControl,
  SegmentedControlItem,
} from '@/components/ui/segmented-control'
import { useConversations } from '@/hooks/useConversations'
import { useToast } from '@/hooks/useToast'
import { getErrorMessage } from '@/utils/error.util'

export function ConversationList({
  activeConversationId = null,
  onSelectConversation,
  onActiveConversationMutated,
}) {
  const navigate = useNavigate()
  const toast = useToast()
  const {
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    conversations,
    hasMore,
    isLoading,
    isLoadingMore,
    error,
    refreshConversations,
    loadMoreConversations,
    toggleArchiveConversation,
    deleteConversationById,
  } = useConversations()

  const [renameTarget, setRenameTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [archivingId, setArchivingId] = useState(null)

  const handleToggleArchive = async (conversation) => {
    const nextArchived = !conversation.is_archived
    setArchivingId(conversation.id)

    try {
      const updated = await toggleArchiveConversation(
        conversation.id,
        nextArchived,
      )

      if (nextArchived && conversation.id === activeConversationId) {
        navigate('/chat')
      } else if (updated && conversation.id === activeConversationId) {
        onActiveConversationMutated?.(updated)
      }

      toast.add({
        title: nextArchived
          ? 'Conversation archived'
          : 'Restored to active chats',
        description: `"${conversation.title}"`,
        type: 'info',
        actionProps: {
          children: 'Undo',
          onClick: async () => {
            try {
              await toggleArchiveConversation(conversation.id, !nextArchived)
            } catch (undoErr) {
              toast.error('Undo failed', getErrorMessage(undoErr))
            }
          },
        },
      })
    } catch (err) {
      toast.error('Update failed', getErrorMessage(err))
    } finally {
      setArchivingId(null)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget?.id) return
    const targetId = deleteTarget.id
    const targetTitle = deleteTarget.title

    setDeleting(true)
    try {
      await deleteConversationById(targetId)
      setDeleteTarget(null)
      if (targetId === activeConversationId) {
        navigate('/chat', { replace: true })
      }
      toast.success('Conversation deleted', `"${targetTitle}" was removed.`)
    } catch (err) {
      toast.error('Delete failed', getErrorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2.5">
      <div className="flex flex-col gap-2.5 px-3.5">
        <InputGroup className="rounded-xl">
          <InputGroupInput
            aria-label="Search conversations"
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search chats..."
            type="search"
            value={searchQuery}
          />
          <InputGroupAddon align="inline-start">
            <SearchIcon aria-hidden="true" />
          </InputGroupAddon>
          {searchQuery.length > 0 && (
            <InputGroupAddon align="inline-end">
              <Button
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                size="icon-xs"
                type="button"
                variant="ghost"
              >
                <XIcon aria-hidden="true" />
              </Button>
            </InputGroupAddon>
          )}
        </InputGroup>

        <SegmentedControl
          aria-label="Filter conversations by status"
          className="w-full"
          render={
            <RadioGroupPrimitive
              onValueChange={setActiveTab}
              value={activeTab}
            />
          }
        >
          <SegmentedControlItem
            className="grow"
            render={<RadioPrimitive.Root value="active" />}
          >
            Active
          </SegmentedControlItem>
          <SegmentedControlItem
            className="grow"
            render={<RadioPrimitive.Root value="archived" />}
          >
            Archived
          </SegmentedControlItem>
        </SegmentedControl>
      </div>

      <ScrollArea className="flex-1" scrollFade scrollbarGutter>
        {isLoading ? (
          <SidebarConversationSkeleton count={6} />
        ) : error ? (
          <div className="px-3.5 py-4">
            <Empty className="py-6">
              <EmptyHeader>
                <EmptyTitle className="text-xs">
                  Unable to load conversations
                </EmptyTitle>
                <EmptyDescription className="text-xs">
                  {getErrorMessage(error)}
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button
                  onClick={() => refreshConversations()}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  <RotateCcwIcon aria-hidden="true" />
                  Retry
                </Button>
              </EmptyContent>
            </Empty>
          </div>
        ) : conversations.length === 0 ? (
          <div className="px-3.5 py-4">
            <Empty className="py-6">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  {activeTab === 'archived' ? (
                    <ArchiveIcon aria-hidden="true" />
                  ) : (
                    <MessageSquarePlusIcon aria-hidden="true" />
                  )}
                </EmptyMedia>
                <EmptyTitle className="text-xs">
                  {searchQuery.trim()
                    ? 'No matching chats'
                    : activeTab === 'archived'
                      ? 'No archived chats'
                      : 'No conversations yet'}
                </EmptyTitle>
                <EmptyDescription className="text-xs">
                  {searchQuery.trim()
                    ? 'Try a different keyword or clear the search filter.'
                    : activeTab === 'archived'
                      ? 'Archived threads appear here when you shelve them.'
                      : 'Send a prompt on the right to start your first thread.'}
                </EmptyDescription>
              </EmptyHeader>
              {searchQuery.trim() ? (
                <EmptyContent>
                  <Button
                    onClick={() => setSearchQuery('')}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    Clear search
                  </Button>
                </EmptyContent>
              ) : activeTab === 'archived' ? (
                <EmptyContent>
                  <Button
                    onClick={() => setActiveTab('active')}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    View active chats
                  </Button>
                </EmptyContent>
              ) : null}
            </Empty>
          </div>
        ) : (
          <div className="flex flex-col gap-1 px-2.5 pb-4">
            <div className="px-2 pt-1 pb-0.5 text-[11px] font-medium tracking-wide text-muted-foreground/80 uppercase">
              {activeTab === 'archived' ? 'Archived' : 'Recent'}
            </div>
            <ul className="flex flex-col gap-0.5" role="list">
              {conversations.map((conv) => (
                <ConversationItem
                  key={conv.id}
                  conversation={conv}
                  isActive={conv.id === activeConversationId}
                  isArchiving={archivingId === conv.id}
                  onRequestDelete={setDeleteTarget}
                  onRequestRename={setRenameTarget}
                  onSelect={() => onSelectConversation?.(conv)}
                  onToggleArchive={handleToggleArchive}
                />
              ))}
            </ul>

            {hasMore && (
              <div className="pt-2">
                <Button
                  className="w-full rounded-xl"
                  loading={isLoadingMore}
                  onClick={loadMoreConversations}
                  size="default"
                  type="button"
                  variant="ghost"
                >
                  {isLoadingMore ? 'Loading more...' : 'Load older chats'}
                </Button>
              </div>
            )}
          </div>
        )}
      </ScrollArea>

      <RenameConversationDialog
        key={renameTarget?.id || 'rename-dialog'}
        conversation={renameTarget}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setRenameTarget(null)
        }}
        onRenamed={(updated) => {
          if (updated && updated.id === activeConversationId) {
            onActiveConversationMutated?.(updated)
          }
        }}
        open={Boolean(renameTarget)}
      />

      <ConfirmDialog
        confirmLabel="Delete Conversation"
        confirmVariant="destructive"
        description={
          deleteTarget
            ? `Permanently delete "${deleteTarget.title}" and all of its messages? This action cannot be undone.`
            : ''
        }
        loading={deleting}
        loadingLabel="Deleting..."
        onConfirm={handleConfirmDelete}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setDeleteTarget(null)
        }}
        open={Boolean(deleteTarget)}
        title="Delete conversation?"
      />
    </div>
  )
}

export default ConversationList
