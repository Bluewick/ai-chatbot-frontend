import { useRef, useState } from 'react'
import { ArrowUpIcon, SparklesIcon, SquareIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupTextarea,
} from '@/components/ui/input-group'
import {
  Select,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import {
  DEFAULT_GEMINI_MODEL,
  SUPPORTED_GEMINI_MODELS,
} from '@/services/conversation.service'
import { formatNumber } from '@/utils/formatDate.util'

const MAX_PROMPT_LENGTH = 16000

export function PromptComposer({
  chatbotName = 'Assistant',
  activeModel = DEFAULT_GEMINI_MODEL,
  onModelChange,
  isSubmitting = false,
  isAiTyping = false,
  isStreaming = false,
  isStopping = false,
  canStop = false,
  cooldownSeconds = 0,
  disabled = false,
  onSend,
  onStop,
}) {
  const formRef = useRef(null)
  const lastCompositionEndAtRef = useRef(null)
  const [content, setContent] = useState('')

  const selectItems = SUPPORTED_GEMINI_MODELS.some(
    (model) => model.value === activeModel,
  )
    ? SUPPORTED_GEMINI_MODELS
    : [
        ...SUPPORTED_GEMINI_MODELS,
        {
          value: activeModel,
          label: `${activeModel} (Legacy)`,
          description: 'Previously saved conversation model',
        },
      ]
  const trimmedLength = content.trim().length
  const isBusy = isSubmitting || isAiTyping || isStreaming
  const isCoolingDown = cooldownSeconds > 0
  const showStopButton = canStop && (isStreaming || isAiTyping)
  const isSendDisabled =
    disabled ||
    isBusy ||
    isCoolingDown ||
    trimmedLength === 0 ||
    content.length > MAX_PROMPT_LENGTH

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSendDisabled) return

    const promptToSend = content
    setContent('')

    const ok = await onSend?.(promptToSend)
    if (ok === false) {
      // Restore user's draft if dispatch failed immediately
      setContent(promptToSend)
    }
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()

      // IME-safe Enter check (including Safari WebKit compositionend timing guard)
      const nativeEvt = event.nativeEvent
      if (nativeEvt?.isComposing || nativeEvt?.keyCode === 229) {
        return
      }
      if (
        lastCompositionEndAtRef.current !== null &&
        typeof nativeEvt?.timeStamp === 'number' &&
        Math.abs(nativeEvt.timeStamp - lastCompositionEndAtRef.current) < 50
      ) {
        return
      }

      if (!isSendDisabled) {
        formRef.current?.requestSubmit()
      }
    }
  }

  return (
    <div className="shrink-0 bg-background/95 px-4 pt-2 pb-4 backdrop-blur-md sm:px-6 sm:pb-5">
      <form
        ref={formRef}
        className="mx-auto flex w-full max-w-3xl flex-col"
        noValidate
        onSubmit={handleSubmit}
      >
        <label className="sr-only" htmlFor="chat-prompt-textarea">
          Message {chatbotName}
        </label>

        <InputGroup className="rounded-3xl bg-card shadow-sm/5 before:rounded-[calc(var(--radius-3xl)-1px)] dark:bg-card/85">
          <InputGroupTextarea
            className="max-h-48 min-h-15 w-full overflow-y-auto px-4 pt-3.5 pb-1.5 text-[15px] leading-relaxed placeholder:text-muted-foreground/72"
            disabled={disabled}
            enterKeyHint="send"
            id="chat-prompt-textarea"
            maxLength={MAX_PROMPT_LENGTH}
            name="content"
            onChange={(e) => setContent(e.target.value)}
            onCompositionEnd={(e) => {
              lastCompositionEndAtRef.current = e.nativeEvent.timeStamp
            }}
            onKeyDown={handleKeyDown}
            placeholder={`Ask ${chatbotName} anything...`}
            value={content}
          />

          <InputGroupAddon
            align="block-end"
            className="justify-between gap-2.5 px-3 pt-1.5 pb-2.5"
          >
            <div className="flex min-w-0 items-center gap-2">
              <Select
                disabled={disabled || isBusy}
                items={selectItems}
                onValueChange={(nextModel) => {
                  if (nextModel) {
                    onModelChange?.(nextModel)
                  }
                }}
                value={activeModel}
              >
                <SelectTrigger
                  aria-label="Select AI model"
                  className="min-h-8.5 w-auto min-w-0 gap-2 rounded-full border-transparent bg-muted/65 px-3 text-xs font-medium text-foreground shadow-none before:hidden hover:bg-accent data-popup-open:bg-accent sm:min-h-8.5 sm:text-[13px] dark:bg-muted/45 dark:hover:bg-accent"
                >
                  <SparklesIcon
                    aria-hidden="true"
                    className="size-3.5 text-muted-foreground"
                  />
                  <SelectValue placeholder="Select model" />
                </SelectTrigger>

                <SelectPopup
                  align="start"
                  alignItemWithTrigger={false}
                  className="w-72"
                  side="top"
                  sideOffset={8}
                >
                  <SelectGroup>
                    <SelectGroupLabel>Gemini Model</SelectGroupLabel>
                    {selectItems.map((model) => (
                      <SelectItem
                        key={model.value}
                        className="rounded-lg py-2"
                        value={model.value}
                      >
                        <div className="flex flex-col gap-0.5">
                          <span className="font-medium text-foreground">
                            {model.label}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {model.description}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectPopup>
              </Select>

              {content.length > 1000 && (
                <span
                  className={cn(
                    'font-mono text-[11px] text-muted-foreground tabular-nums',
                    content.length > MAX_PROMPT_LENGTH * 0.9 &&
                      'text-warning-foreground',
                  )}
                >
                  {formatNumber(content.length)}/{formatNumber(MAX_PROMPT_LENGTH)}
                </span>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {showStopButton ? (
                <Button
                  aria-label="Stop generating response"
                  className="rounded-full px-4"
                  loading={isStopping}
                  onClick={onStop}
                  size="lg"
                  type="button"
                  variant="destructive"
                >
                  <SquareIcon
                    aria-hidden="true"
                    className="size-3.5 fill-current"
                  />
                  <span>{isStopping ? 'Stopping...' : 'Stop'}</span>
                </Button>
              ) : (
                <Button
                  className="rounded-full px-4"
                  disabled={isSendDisabled}
                  loading={isSubmitting && !isStreaming && !isAiTyping}
                  size="lg"
                  type="submit"
                >
                  <ArrowUpIcon aria-hidden="true" />
                  <span>
                    {isCoolingDown ? `Wait ${cooldownSeconds}s` : 'Send'}
                  </span>
                </Button>
              )}
            </div>
          </InputGroupAddon>
        </InputGroup>
      </form>
    </div>
  )
}

export default PromptComposer
