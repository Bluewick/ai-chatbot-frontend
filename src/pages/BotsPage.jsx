import { useMemo, useState } from 'react'
import { BotIcon, PlusIcon, SearchIcon, XIcon } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { BotCard } from '@/components/bots/BotCard'
import { BotFormDialog } from '@/components/bots/BotFormDialog'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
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
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group'
import { BOT_CATEGORIES } from '@/data/defaultBots'
import { useBots } from '@/hooks/useBots'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useToast } from '@/hooks/useToast'
import { getErrorMessage } from '@/utils/error.util'

const FILTER_CATEGORIES = ['All', ...BOT_CATEGORIES]

export function BotsPage() {
  useDocumentTitle('AI Bots')

  const navigate = useNavigate()
  const toast = useToast()
  const {
    bots,
    activeBotId,
    activateBot,
    createBot,
    updateBot,
    duplicateBot,
    resetBuiltinBot,
    deleteBot,
    isBuiltinBotModified,
  } = useBots()

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [launchingBotId, setLaunchingBotId] = useState(null)
  const [editorState, setEditorState] = useState({
    open: false,
    bot: null,
  })
  const [isSavingBot, setIsSavingBot] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const filteredBots = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase()
    return bots.filter((bot) => {
      const matchesCategory =
        selectedCategory === 'All' ||
        (bot.category || 'Custom') === selectedCategory

      if (!matchesCategory) return false
      if (!needle) return true

      return (
        bot.name.toLowerCase().includes(needle) ||
        (bot.tagline || '').toLowerCase().includes(needle) ||
        (bot.system_persona || '').toLowerCase().includes(needle) ||
        (bot.category || '').toLowerCase().includes(needle)
      )
    })
  }, [bots, searchQuery, selectedCategory])

  const handleStartChat = async (bot) => {
    if (!bot || launchingBotId) return
    setLaunchingBotId(bot.id)
    try {
      await activateBot(bot)
      toast.success(
        `Switched to ${bot.name}`,
        'Started a fresh chat with this bot’s system prompt.',
      )
      navigate('/chat')
      requestAnimationFrame(() => {
        document.getElementById('chat-prompt-textarea')?.focus()
      })
    } catch (err) {
      toast.error('Could not start chat', getErrorMessage(err))
    } finally {
      setLaunchingBotId(null)
    }
  }

  const handleSaveBot = async (formValues) => {
    setIsSavingBot(true)
    try {
      if (editorState.bot) {
        await updateBot(editorState.bot.id, formValues)
        toast.success(
          'Bot updated',
          `Saved changes to ${formValues.name}.`,
        )
      } else {
        const created = createBot(formValues)
        toast.success(
          'Bot created',
          `${created.name} is ready—click New chat to start a conversation.`,
        )
      }
      setEditorState({ open: false, bot: null })
    } catch (err) {
      toast.error('Could not save bot', getErrorMessage(err))
    } finally {
      setIsSavingBot(false)
    }
  }

  const handleDuplicateBot = (bot) => {
    const copy = duplicateBot(bot.id)
    if (copy) {
      toast.info(
        'Bot duplicated',
        `Created "${copy.name}". You can now customize its prompt and profile.`,
      )
    }
  }

  const handleResetBot = async (bot) => {
    try {
      await resetBuiltinBot(bot.id)
      toast.info(
        'Bot reset',
        `Restored ${bot.name} to its default profile and system prompt.`,
      )
    } catch (err) {
      toast.error('Reset failed', getErrorMessage(err))
    }
  }

  const handleConfirmDelete = () => {
    if (!deleteTarget) return
    const targetName = deleteTarget.name
    deleteBot(deleteTarget.id)
    setDeleteTarget(null)
    toast.info('Bot deleted', `Removed "${targetName}" from your bots.`)
  }

  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedCategory !== 'All'

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-16 pb-10 sm:px-6 sm:pt-10 lg:px-8">
        <PageHeader
          actions={
            <Button
              className="rounded-xl"
              onClick={() => setEditorState({ open: true, bot: null })}
              size="lg"
              type="button"
            >
              <PlusIcon aria-hidden="true" />
              <span>Create bot</span>
            </Button>
          }
          description="Browse specialized AI assistants, customize their system prompts and profiles, or create your own."
          title="AI Bots"
        />

        <search className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <InputGroup className="w-full rounded-xl sm:max-w-sm">
              <InputGroupAddon align="inline-start">
                <SearchIcon aria-hidden="true" />
              </InputGroupAddon>
              <InputGroupInput
                aria-label="Search AI bots"
                autoCapitalize="none"
                autoCorrect="off"
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search bots by name, role, or prompt..."
                spellCheck={false}
                type="search"
                value={searchQuery}
              />
              {searchQuery && (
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

            <p className="text-xs text-muted-foreground tabular-nums">
              Showing {filteredBots.length} of {bots.length}{' '}
              {bots.length === 1 ? 'bot' : 'bots'}
            </p>
          </div>

          <div
            aria-label="Filter bots by category"
            className="flex flex-wrap items-center gap-1.5"
            role="group"
          >
            {FILTER_CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat
              return (
                <Button
                  key={cat}
                  aria-pressed={isSelected}
                  className="rounded-full"
                  onClick={() => setSelectedCategory(cat)}
                  size="sm"
                  type="button"
                  variant={isSelected ? 'secondary' : 'outline'}
                >
                  {cat}
                </Button>
              )
            })}
          </div>
        </search>

        {filteredBots.length === 0 ? (
          <Frame className="bg-card">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <BotIcon aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>No matching bots</EmptyTitle>
                <EmptyDescription>
                  Try adjusting your search or category filter, or create a new
                  bot tailored to your workflow.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {hasActiveFilters && (
                    <Button
                      onClick={() => {
                        setSearchQuery('')
                        setSelectedCategory('All')
                      }}
                      type="button"
                      variant="outline"
                    >
                      Clear filters
                    </Button>
                  )}
                  <Button
                    onClick={() => setEditorState({ open: true, bot: null })}
                    type="button"
                  >
                    <PlusIcon aria-hidden="true" />
                    <span>Create bot</span>
                  </Button>
                </div>
              </EmptyContent>
            </Empty>
          </Frame>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredBots.map((bot) => (
              <BotCard
                key={bot.id}
                bot={bot}
                isActive={activeBotId === bot.id}
                isLaunching={launchingBotId === bot.id}
                isModifiedBuiltin={isBuiltinBotModified(bot)}
                onDelete={(target) => setDeleteTarget(target)}
                onDuplicate={handleDuplicateBot}
                onEdit={(target) => setEditorState({ open: true, bot: target })}
                onReset={handleResetBot}
                onStartChat={handleStartChat}
              />
            ))}
          </div>
        )}

        <BotFormDialog
          key={`${editorState.bot?.id || 'new'}-${editorState.open ? 'open' : 'closed'}`}
          bot={editorState.bot}
          isSaving={isSavingBot}
          onOpenChange={(nextOpen) => {
            if (!nextOpen && !isSavingBot) {
              setEditorState({ open: false, bot: null })
            }
          }}
          onSave={handleSaveBot}
          open={editorState.open}
        />

        <ConfirmDialog
          confirmLabel="Delete bot"
          confirmVariant="destructive"
          description={
            deleteTarget
              ? `Permanently delete "${deleteTarget.name}"? Existing conversations will remain in your history.`
              : ''
          }
          onConfirm={handleConfirmDelete}
          onOpenChange={(nextOpen) => {
            if (!nextOpen) setDeleteTarget(null)
          }}
          open={Boolean(deleteTarget)}
          title="Delete custom bot?"
        />
      </main>
    </div>
  )
}

export default BotsPage
