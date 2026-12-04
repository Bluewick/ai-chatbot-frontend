import { useCallback, useEffect, useState } from 'react'
import {
  ArchiveIcon,
  BotIcon,
  LayoutGridIcon,
  MessageSquareIcon,
  PlusIcon,
  SettingsIcon,
  ShieldCheckIcon,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import {
  Command,
  CommandCollection,
  CommandDialog,
  CommandDialogPopup,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandPanel,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command'
import { Kbd } from '@/components/ui/kbd'
import { useAuth } from '@/hooks/useAuth'
import { useBots } from '@/hooks/useBots'
import { useConversations } from '@/hooks/useConversations'
import { useDebounce } from '@/hooks/useDebounce'
import { useToast } from '@/hooks/useToast'
import { listConversations } from '@/services/conversation.service'
import { getErrorMessage } from '@/utils/error.util'
import { formatRelativeTime } from '@/utils/formatDate.util'

export function CommandSearchDialog({ open, onOpenChange }) {
  const navigate = useNavigate()
  const toast = useToast()
  const { isAdmin } = useAuth()
  const { bots, activateBot } = useBots()
  const { conversations, selectedModel, startNewConversation } =
    useConversations()

  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounce(query, 220)
  const [remoteResults, setRemoteResults] = useState(null)

  useEffect(() => {
    if (!open) {
      return undefined
    }

    const trimmed = debouncedQuery.trim()
    if (!trimmed) {
      return undefined
    }

    let active = true
    listConversations({
      page: 1,
      limit: 15,
      is_archived: 'all',
      q: trimmed,
    })
      .then((res) => {
        if (active) {
          setRemoteResults(res.conversations)
        }
      })
      .catch(() => {
        if (active) {
          setRemoteResults([])
        }
      })

    return () => {
      active = false
    }
  }, [debouncedQuery, open])

  const handleOpenChange = useCallback(
    (nextOpen) => {
      if (!nextOpen) {
        setQuery('')
        setRemoteResults(null)
      }
      onOpenChange?.(nextOpen)
    },
    [onOpenChange],
  )

  const displayedConversations =
    debouncedQuery.trim().length > 0 && Array.isArray(remoteResults)
      ? remoteResults
      : conversations.slice(0, 12)

  const quickActionItems = [
    {
      id: 'action:new-chat',
      value: 'New Conversation Start Chat',
      label: 'Start a new conversation',
      shortcut: 'Enter',
      icon: PlusIcon,
      onSelect: async () => {
        handleOpenChange(false)
        try {
          const created = await startNewConversation({ model: selectedModel })
          if (created?.id) {
            navigate(`/chat/${created.id}`)
          }
        } catch (err) {
          toast.error('Could not create chat', getErrorMessage(err))
        }
      },
    },
    {
      id: 'action:bots',
      value: 'AI Bots Agents Personas Financial Career Create Edit',
      label: 'Browse & Manage AI Bots',
      icon: LayoutGridIcon,
      onSelect: () => {
        handleOpenChange(false)
        navigate('/bots')
      },
    },
    {
      id: 'action:settings',
      value: 'Workspace Settings Preferences Theme Password',
      label: 'Open Workspace Settings',
      icon: SettingsIcon,
      onSelect: () => {
        handleOpenChange(false)
        navigate('/settings')
      },
    },
    ...(isAdmin
      ? [
          {
            id: 'action:admin',
            value: 'Admin Dashboard Analytics Users Feedback',
            label: 'Open Admin Dashboard',
            icon: ShieldCheckIcon,
            onSelect: () => {
              handleOpenChange(false)
              navigate('/admin')
            },
          },
        ]
      : []),
  ]

  const groupedItems = [
    {
      value: 'Quick Actions',
      items: quickActionItems,
    },
    ...(bots.length > 0
      ? [
          {
            value: 'AI Bots',
            items: bots.slice(0, 8).map((bot) => ({
              id: `bot:${bot.id}`,
              value: `${bot.name} ${bot.category || ''} ${bot.tagline || ''}`,
              label: `Chat with ${bot.name}`,
              timeLabel: bot.category || 'Bot',
              icon: BotIcon,
              onSelect: async () => {
                handleOpenChange(false)
                try {
                  await activateBot(bot)
                  navigate('/chat')
                  toast.success(
                    `Switched to ${bot.name}`,
                    'Ready for a new conversation.',
                  )
                } catch (err) {
                  toast.error('Could not switch bot', getErrorMessage(err))
                }
              },
            })),
          },
        ]
      : []),
    ...(displayedConversations.length > 0
      ? [
          {
            value:
              debouncedQuery.trim().length > 0
                ? 'Matching Conversations'
                : 'Recent Conversations',
            items: displayedConversations.map((conv) => ({
              id: `conv:${conv.id}`,
              value: `${conv.title} ${conv.model || ''} ${conv.id}`,
              label: conv.title,
              isArchived: Boolean(conv.is_archived),
              timeLabel: formatRelativeTime(
                conv.last_message_at || conv.updated_at,
              ),
              icon: conv.is_archived ? ArchiveIcon : MessageSquareIcon,
              onSelect: () => {
                handleOpenChange(false)
                navigate(`/chat/${conv.id}`)
              },
            })),
          },
        ]
      : []),
  ]

  return (
    <CommandDialog onOpenChange={handleOpenChange} open={open}>
      <CommandDialogPopup>
        <Command
          items={groupedItems}
          itemToStringValue={(item) => item?.value || ''}
          onValueChange={setQuery}
          value={query}
        >
          <CommandInput placeholder="Search conversations or jump to an action..." />
          <CommandPanel>
            <CommandEmpty>No matching conversations or commands.</CommandEmpty>
            <CommandList>
              {(group, groupIndex) => (
                <div key={group.value}>
                  {groupIndex > 0 && <CommandSeparator />}
                  <CommandGroup items={group.items}>
                    <CommandGroupLabel>{group.value}</CommandGroupLabel>
                    <CommandCollection>
                      {(item) => {
                        const Icon = item.icon
                        return (
                          <CommandItem
                            key={item.id}
                            onClick={() => item.onSelect?.()}
                            value={item}
                          >
                            <Icon
                              aria-hidden="true"
                              className="size-4 shrink-0 text-muted-foreground"
                            />
                            <span className="min-w-0 flex-1 truncate">
                              {item.label}
                            </span>
                            {item.isArchived && (
                              <Badge size="sm" variant="outline">
                                Archived
                              </Badge>
                            )}
                            {item.timeLabel && (
                              <span className="shrink-0 text-xs text-muted-foreground">
                                {item.timeLabel}
                              </span>
                            )}
                            {item.shortcut && (
                              <CommandShortcut>{item.shortcut}</CommandShortcut>
                            )}
                          </CommandItem>
                        )
                      }}
                    </CommandCollection>
                  </CommandGroup>
                </div>
              )}
            </CommandList>
          </CommandPanel>
          <CommandFooter>
            <span className="flex items-center gap-1.5">
              <Kbd>↑</Kbd>
              <Kbd>↓</Kbd>
              <span>Navigate</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Kbd>Esc</Kbd>
              <span>Close</span>
            </span>
          </CommandFooter>
        </Command>
      </CommandDialogPopup>
    </CommandDialog>
  )
}

export default CommandSearchDialog
