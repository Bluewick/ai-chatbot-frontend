import { useId, useRef, useState } from 'react'
import { CheckIcon } from 'lucide-react'
import { BotAvatar, BotIconGlyph } from '@/components/bots/BotAvatar'
import { Button } from '@/components/ui/button'
import {
  Dialog,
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
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { BOT_CATEGORIES, BOT_ICON_OPTIONS } from '@/data/defaultBots'
import { cn } from '@/lib/utils'
import {
  DEFAULT_GEMINI_MODEL,
  SUPPORTED_GEMINI_MODELS,
} from '@/services/conversation.service'
import { formatNumber } from '@/utils/formatDate.util'
import { validateBotForm } from '@/utils/validation.util'

function serializeStarterPrompts(prompts) {
  if (!Array.isArray(prompts) || prompts.length === 0) return ''
  return prompts
    .map((item) => (typeof item === 'string' ? item : item?.prompt || ''))
    .filter(Boolean)
    .join('\n')
}

function parseStarterPrompts(rawText) {
  return rawText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 4)
}

export function BotFormDialog({
  open,
  onOpenChange,
  bot = null,
  isSaving = false,
  onSave,
}) {
  const isEditing = Boolean(bot)
  const formRef = useRef(null)
  const touchedRef = useRef(new Set())
  const titleId = useId()
  const nameId = useId()
  const taglineId = useId()
  const avatarUrlId = useId()
  const systemPromptId = useId()
  const startersId = useId()

  const [name, setName] = useState(() => bot?.name || '')
  const [tagline, setTagline] = useState(() => bot?.tagline || '')
  const [category, setCategory] = useState(() => bot?.category || 'Custom')
  const [icon, setIcon] = useState(() => bot?.icon || 'bot')
  const [avatarUrl, setAvatarUrl] = useState(() => bot?.avatar_url || '')
  const [defaultModel, setDefaultModel] = useState(() =>
    SUPPORTED_GEMINI_MODELS.some((m) => m.value === bot?.default_model)
      ? bot.default_model
      : DEFAULT_GEMINI_MODEL,
  )
  const [systemPersona, setSystemPersona] = useState(
    () => bot?.system_persona || '',
  )
  const [starterPromptsText, setStarterPromptsText] = useState(() =>
    serializeStarterPrompts(bot?.starter_prompts),
  )
  const [fieldErrors, setFieldErrors] = useState({})

  const clearFieldError = (fieldName) => {
    if (fieldErrors[fieldName]) {
      setFieldErrors((prev) => ({
        ...prev,
        [fieldName]: undefined,
      }))
    }
  }

  const validateSingleField = (fieldName) => {
    if (!touchedRef.current.has(fieldName)) return
    const result = validateBotForm({
      name,
      tagline,
      avatar_url: avatarUrl,
      system_persona: systemPersona,
    })
    setFieldErrors((prev) => ({
      ...prev,
      [fieldName]: result.errors[fieldName],
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const result = validateBotForm({
      name,
      tagline,
      avatar_url: avatarUrl,
      system_persona: systemPersona,
    })

    if (!result.isValid) {
      setFieldErrors(result.errors)
      const firstInvalidName = Object.keys(result.errors)[0]
      if (firstInvalidName) {
        formRef.current
          ?.querySelector(`[name="${firstInvalidName}"]`)
          ?.focus()
      }
      return
    }

    setFieldErrors({})
    await onSave?.({
      name: name.trim(),
      tagline: tagline.trim(),
      category,
      icon,
      avatar_url: avatarUrl.trim(),
      default_model: defaultModel,
      system_persona: systemPersona.trim(),
      starter_prompts: parseStarterPrompts(starterPromptsText),
    })
  }

  const modelItems = SUPPORTED_GEMINI_MODELS.map((m) => ({
    value: m.value,
    label: m.label,
  }))

  const categoryItems = BOT_CATEGORIES.map((c) => ({
    value: c,
    label: c,
  }))

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogPopup className="max-w-xl">
        <DialogHeader>
          <DialogTitle id={titleId}>
            {isEditing ? `Edit ${bot.name}` : 'Create AI bot'}
          </DialogTitle>
          <DialogDescription>
            Configure this bot&apos;s profile, default model, and system prompt.
            Starting a chat with a bot applies its name and instructions to your
            conversation.
          </DialogDescription>
        </DialogHeader>

        <form
          ref={formRef}
          aria-labelledby={titleId}
          className="flex min-h-0 flex-1 flex-col"
          noValidate
          onSubmit={handleSubmit}
        >
          <DialogPanel className="flex flex-col gap-5">
            {/* Live Profile Preview */}
            <div className="flex items-center gap-3.5 rounded-2xl border bg-muted/40 p-3.5">
              <BotAvatar
                avatarUrl={avatarUrl}
                icon={icon}
                name={name || 'New Bot'}
                size="lg"
              />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate font-heading text-sm font-semibold text-foreground">
                  {name.trim() || 'Untitled Bot'}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {tagline.trim() || 'Your specialized AI assistant'}
                </span>
              </div>
            </div>

            {/* Bot Name */}
            <Field invalid={Boolean(fieldErrors.name)} name="name">
              <div className="flex w-full items-center justify-between gap-2">
                <FieldLabel htmlFor={nameId}>
                  Bot name <span aria-hidden="true">*</span>
                </FieldLabel>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {formatNumber(name.length)}/50
                </span>
              </div>
              <FieldDescription>
                Shown on the bot card, sidebar header, and chat greeting (1–50
                characters).
              </FieldDescription>
              <Input
                className="rounded-xl"
                disabled={isSaving}
                enterKeyHint="next"
                id={nameId}
                maxLength={50}
                name="name"
                onBlur={() => validateSingleField('name')}
                onChange={(e) => {
                  touchedRef.current.add('name')
                  setName(e.target.value)
                  clearFieldError('name')
                }}
                placeholder="e.g. Financial Planner"
                required
                size="lg"
                type="text"
                value={name}
              />
              {fieldErrors.name && <FieldError>{fieldErrors.name}</FieldError>}
            </Field>

            {/* Short Description */}
            <Field invalid={Boolean(fieldErrors.tagline)} name="tagline">
              <div className="flex w-full items-center justify-between gap-2">
                <FieldLabel htmlFor={taglineId}>
                  Profile description{' '}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </FieldLabel>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {formatNumber(tagline.length)}/140
                </span>
              </div>
              <Input
                className="rounded-xl"
                disabled={isSaving}
                enterKeyHint="next"
                id={taglineId}
                maxLength={140}
                name="tagline"
                onBlur={() => validateSingleField('tagline')}
                onChange={(e) => {
                  touchedRef.current.add('tagline')
                  setTagline(e.target.value)
                  clearFieldError('tagline')
                }}
                placeholder="e.g. Budgeting, debt payoff, and long-term savings strategies."
                size="lg"
                type="text"
                value={tagline}
              />
              {fieldErrors.tagline && (
                <FieldError>{fieldErrors.tagline}</FieldError>
              )}
            </Field>

            {/* Category + Model */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field name="category">
                <FieldLabel>Category</FieldLabel>
                <Select
                  disabled={isSaving}
                  items={categoryItems}
                  name="category"
                  onValueChange={(value) => {
                    if (value) setCategory(value)
                  }}
                  value={category}
                >
                  <SelectTrigger className="rounded-xl" size="lg">
                    <SelectValue placeholder="Choose category" />
                  </SelectTrigger>
                  <SelectPopup>
                    {categoryItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectPopup>
                </Select>
              </Field>

              <Field name="default_model">
                <FieldLabel>Default model</FieldLabel>
                <Select
                  disabled={isSaving}
                  items={modelItems}
                  name="default_model"
                  onValueChange={(value) => {
                    if (value) setDefaultModel(value)
                  }}
                  value={defaultModel}
                >
                  <SelectTrigger className="rounded-xl" size="lg">
                    <SelectValue placeholder="Choose model" />
                  </SelectTrigger>
                  <SelectPopup>
                    {modelItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectPopup>
                </Select>
              </Field>
            </div>

            {/* Icon Picker */}
            <Fieldset className="flex flex-col gap-2">
              <FieldsetLegend className="text-sm font-medium text-foreground">
                Profile icon
              </FieldsetLegend>
              <div className="grid grid-cols-5 gap-2">
                {BOT_ICON_OPTIONS.map((option) => {
                  const selected = icon === option.id
                  return (
                    <button
                      key={option.id}
                      aria-pressed={selected}
                      className={cn(
                        'flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-xs transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        selected
                          ? 'border-ring bg-accent text-accent-foreground shadow-xs/5'
                          : 'border-border bg-card text-muted-foreground hover:border-ring/30 hover:text-foreground',
                      )}
                      disabled={isSaving}
                      onClick={() => setIcon(option.id)}
                      type="button"
                    >
                      <BotIconGlyph className="size-4" icon={option.id} />
                      <span className="truncate text-[11px]">{option.label}</span>
                    </button>
                  )
                })}
              </div>
            </Fieldset>

            {/* Optional Custom Avatar URL */}
            <Field invalid={Boolean(fieldErrors.avatar_url)} name="avatar_url">
              <FieldLabel htmlFor={avatarUrlId}>
                Profile image URL{' '}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </FieldLabel>
              <FieldDescription>
                Overrides the icon with an external image (https://...).
              </FieldDescription>
              <Input
                autoCapitalize="none"
                autoCorrect="off"
                className="rounded-xl"
                disabled={isSaving}
                enterKeyHint="next"
                id={avatarUrlId}
                name="avatar_url"
                onBlur={() => validateSingleField('avatar_url')}
                onChange={(e) => {
                  touchedRef.current.add('avatar_url')
                  setAvatarUrl(e.target.value)
                  clearFieldError('avatar_url')
                }}
                placeholder="https://example.com/bot-avatar.png"
                size="lg"
                spellCheck={false}
                type="url"
                value={avatarUrl}
              />
              {fieldErrors.avatar_url && (
                <FieldError>{fieldErrors.avatar_url}</FieldError>
              )}
            </Field>

            {/* System Prompt */}
            <Field
              invalid={Boolean(fieldErrors.system_persona)}
              name="system_persona"
            >
              <div className="flex w-full items-center justify-between gap-2">
                <FieldLabel htmlFor={systemPromptId}>System prompt</FieldLabel>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {formatNumber(systemPersona.length)}/500
                </span>
              </div>
              <FieldDescription>
                Define expertise, tone, output structure, and guardrails (up to
                500 characters).
              </FieldDescription>
              <Textarea
                className="rounded-xl"
                disabled={isSaving}
                id={systemPromptId}
                maxLength={500}
                name="system_persona"
                onBlur={() => validateSingleField('system_persona')}
                onChange={(e) => {
                  touchedRef.current.add('system_persona')
                  setSystemPersona(e.target.value)
                  clearFieldError('system_persona')
                }}
                placeholder="e.g. You are a pragmatic personal financial planner. Help users structure budgets, emergency funds, and debt payoff plans..."
                rows={4}
                size="lg"
                value={systemPersona}
              />
              {fieldErrors.system_persona && (
                <FieldError>{fieldErrors.system_persona}</FieldError>
              )}
            </Field>

            {/* Starter Prompts */}
            <Field name="starter_prompts">
              <FieldLabel htmlFor={startersId}>
                Starter prompts{' '}
                <span className="font-normal text-muted-foreground">
                  (optional, one per line, max 4)
                </span>
              </FieldLabel>
              <Textarea
                className="rounded-xl"
                disabled={isSaving}
                id={startersId}
                name="starter_prompts"
                onChange={(e) => setStarterPromptsText(e.target.value)}
                placeholder={
                  'Help me build a 50/30/20 monthly budget\nCompare debt avalanche vs snowball'
                }
                rows={3}
                size="default"
                value={starterPromptsText}
              />
            </Field>
          </DialogPanel>

          <DialogFooter>
            <Button
              disabled={isSaving}
              onClick={() => onOpenChange?.(false)}
              type="button"
              variant="ghost"
            >
              Cancel
            </Button>
            <Button disabled={isSaving} loading={isSaving} type="submit">
              <CheckIcon aria-hidden="true" />
              <span>
                {isSaving
                  ? 'Saving...'
                  : isEditing
                    ? 'Save changes'
                    : 'Create bot'}
              </span>
            </Button>
          </DialogFooter>
        </form>
      </DialogPopup>
    </Dialog>
  )
}

export default BotFormDialog
