import {
  CheckCircle2Icon,
  CopyIcon,
  MoreHorizontalIcon,
  PencilIcon,
  RotateCcwIcon,
  SquarePenIcon,
  Trash2Icon,
} from 'lucide-react'
import { BotAvatar } from '@/components/bots/BotAvatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardFooter, CardPanel } from '@/components/ui/card'
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from '@/components/ui/menu'
import { cn } from '@/lib/utils'
import {
  DEFAULT_GEMINI_MODEL,
  SUPPORTED_GEMINI_MODELS,
} from '@/services/conversation.service'

function getModelLabel(modelValue) {
  return (
    SUPPORTED_GEMINI_MODELS.find((item) => item.value === modelValue)?.label ||
    modelValue ||
    SUPPORTED_GEMINI_MODELS.find((item) => item.value === DEFAULT_GEMINI_MODEL)
      ?.label ||
    DEFAULT_GEMINI_MODEL
  )
}

export function BotCard({
  bot,
  isActive = false,
  isModifiedBuiltin = false,
  isLaunching = false,
  onStartChat,
  onEdit,
  onDuplicate,
  onReset,
  onDelete,
}) {
  const modelLabel = getModelLabel(bot.default_model)

  return (
    <Card
      className={cn(
        'flex h-full flex-col justify-between transition-colors',
        isActive
          ? 'border-ring/60 shadow-xs'
          : 'hover:border-ring/30',
      )}
    >
      <CardPanel className="flex flex-1 flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <BotAvatar
              avatarUrl={bot.avatar_url}
              icon={bot.icon}
              name={bot.name}
              size="lg"
            />
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate font-heading text-base font-semibold text-foreground">
                  {bot.name}
                </h2>
                {isActive && (
                  <Badge className="rounded-full" size="sm" variant="info">
                    <CheckCircle2Icon aria-hidden="true" />
                    Active
                  </Badge>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge size="sm" variant="secondary">
                  {bot.category || 'Custom'}
                </Badge>
                <Badge size="sm" variant="outline">
                  {modelLabel}
                </Badge>
              </div>
            </div>
          </div>

          <Menu>
            <MenuTrigger
              render={
                <Button
                  aria-label={`More actions for ${bot.name}`}
                  className="shrink-0 rounded-lg text-muted-foreground hover:text-foreground"
                  size="icon-sm"
                  type="button"
                  variant="ghost"
                />
              }
            >
              <MoreHorizontalIcon aria-hidden="true" />
            </MenuTrigger>
            <MenuPopup align="end" className="w-48 rounded-xl">
              <MenuItem
                className="gap-2 rounded-lg"
                onClick={() => onEdit?.(bot)}
              >
                <PencilIcon aria-hidden="true" className="text-muted-foreground" />
                <span>Edit bot</span>
              </MenuItem>
              <MenuItem
                className="gap-2 rounded-lg"
                onClick={() => onDuplicate?.(bot)}
              >
                <CopyIcon aria-hidden="true" className="text-muted-foreground" />
                <span>Duplicate</span>
              </MenuItem>
              {isModifiedBuiltin && (
                <MenuItem
                  className="gap-2 rounded-lg"
                  onClick={() => onReset?.(bot)}
                >
                  <RotateCcwIcon
                    aria-hidden="true"
                    className="text-muted-foreground"
                  />
                  <span>Reset to default</span>
                </MenuItem>
              )}
              {!bot.is_builtin && (
                <>
                  <MenuSeparator />
                  <MenuItem
                    className="gap-2 rounded-lg"
                    onClick={() => onDelete?.(bot)}
                    variant="destructive"
                  >
                    <Trash2Icon aria-hidden="true" />
                    <span>Delete bot</span>
                  </MenuItem>
                </>
              )}
            </MenuPopup>
          </Menu>
        </div>

        <p className="text-sm leading-relaxed text-muted-foreground">
          {bot.tagline || 'Custom AI assistant ready for a new conversation.'}
        </p>

        <div className="mt-auto rounded-xl border bg-muted/40 px-3 py-2.5">
          <p className="mb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            System prompt
          </p>
          <p className="line-clamp-2 text-xs leading-relaxed text-foreground/85">
            {bot.system_persona || 'Uses default assistant instructions.'}
          </p>
        </div>
      </CardPanel>

      <CardFooter className="flex items-center justify-between gap-2 border-t bg-muted/20 py-3">
        <Button
          className="flex-1 rounded-xl"
          disabled={isLaunching}
          loading={isLaunching}
          onClick={() => onStartChat?.(bot)}
          size="default"
          type="button"
        >
          <SquarePenIcon aria-hidden="true" />
          <span>{isLaunching ? 'Starting...' : 'New chat'}</span>
        </Button>

        <Button
          className="rounded-xl"
          disabled={isLaunching}
          onClick={() => onEdit?.(bot)}
          size="default"
          type="button"
          variant="outline"
        >
          <PencilIcon aria-hidden="true" />
          <span>Edit</span>
        </Button>
      </CardFooter>
    </Card>
  )
}

export default BotCard
