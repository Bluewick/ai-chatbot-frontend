import { useEffect, useRef, useState } from 'react'
import {
  AlertCircleIcon,
  CheckIcon,
  MonitorIcon,
  MoonIcon,
  RotateCcwIcon,
  SparklesIcon,
  SunIcon,
} from 'lucide-react'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardFooter,
  CardFrame,
  CardFrameAction,
  CardFrameDescription,
  CardFrameHeader,
  CardFrameTitle,
  CardPanel,
} from '@/components/ui/card'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field'
import { Fieldset, FieldsetLegend } from '@/components/ui/fieldset'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Radio, RadioGroup } from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/hooks/useAuth'
import { useTheme } from '@/hooks/useTheme'
import { useToast } from '@/hooks/useToast'
import { cn } from '@/lib/utils'
import {
  DEFAULT_USER_PREFERENCES,
  getUserPreferences,
} from '@/services/preference.service'
import { getErrorMessage, normalizeApiError } from '@/utils/error.util'
import { formatNumber } from '@/utils/formatDate.util'
import { validatePreferencesForm } from '@/utils/validation.util'

const PERSONA_PRESETS = [
  {
    label: 'Concise Engineer',
    value:
      'Respond like a senior software engineer: direct explanations, edge-case awareness, and clean, idiomatic code examples.',
  },
  {
    label: 'Step-by-Step Tutor',
    value:
      'Break complex concepts into clear, intuitive steps with short analogies before showing implementation details.',
  },
  {
    label: 'Executive Summary',
    value:
      'Lead with a concise bulleted summary and key trade-offs, keeping responses structured and high-signal.',
  },
]

function MiniWorkspaceSurface({ dark = false }) {
  return (
    <div
      className={cn(
        'flex h-full w-full overflow-hidden',
        dark ? 'bg-neutral-950' : 'bg-white',
      )}
    >
      <div
        className={cn(
          'flex w-1/4 flex-col gap-1.5 border-e p-2',
          dark
            ? 'border-neutral-800 bg-neutral-900/90'
            : 'border-neutral-200/90 bg-neutral-50',
        )}
      >
        <div
          className={cn(
            'h-1.5 w-3/4 rounded-full',
            dark ? 'bg-neutral-700' : 'bg-neutral-300',
          )}
        />
        <div
          className={cn(
            'h-1.5 w-full rounded-full',
            dark ? 'bg-neutral-800' : 'bg-neutral-200',
          )}
        />
        <div
          className={cn(
            'h-1.5 w-2/3 rounded-full',
            dark ? 'bg-neutral-800' : 'bg-neutral-200',
          )}
        />
      </div>

      <div className="flex flex-1 flex-col justify-between p-2.5">
        <div className="flex flex-col gap-1.5">
          <div
            className={cn(
              'ms-auto h-3 w-12 rounded-full',
              dark ? 'bg-neutral-100' : 'bg-neutral-900',
            )}
          />
          <div
            className={cn(
              'h-2 w-4/5 rounded-full',
              dark ? 'bg-neutral-800' : 'bg-neutral-200',
            )}
          />
        </div>

        <div
          className={cn(
            'h-3.5 w-full rounded-full border',
            dark
              ? 'border-neutral-800 bg-neutral-900'
              : 'border-neutral-200 bg-neutral-50',
          )}
        />
      </div>
    </div>
  )
}

function ThemeMiniPreview({ mode }) {
  if (mode === 'light') {
    return (
      <div
        aria-hidden="true"
        className="h-20 w-full overflow-hidden rounded-xl border border-neutral-200 shadow-2xs"
      >
        <MiniWorkspaceSurface dark={false} />
      </div>
    )
  }

  if (mode === 'dark') {
    return (
      <div
        aria-hidden="true"
        className="h-20 w-full overflow-hidden rounded-xl border border-neutral-800 shadow-2xs"
      >
        <MiniWorkspaceSurface dark />
      </div>
    )
  }

  return (
    <div
      aria-hidden="true"
      className="grid h-20 w-full grid-cols-2 overflow-hidden rounded-xl border shadow-2xs"
    >
      <MiniWorkspaceSurface dark={false} />
      <MiniWorkspaceSurface dark />
    </div>
  )
}

export function PersonalizationSettingsPanel() {
  const { syncUserPreferences } = useAuth()
  const {
    theme,
    systemPrefersDark,
    preferences,
    setTheme,
    savePreferences,
    resetPreferences,
  } = useTheme()
  const toast = useToast()
  const formRef = useRef(null)
  const hasEditedRef = useRef(false)

  const [chatbotName, setChatbotName] = useState(
    () => preferences.chatbot_name || DEFAULT_USER_PREFERENCES.chatbot_name,
  )
  const [systemPersona, setSystemPersona] = useState(
    () => preferences.system_persona || '',
  )
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [savingTheme, setSavingTheme] = useState(false)
  const [savingPersona, setSavingPersona] = useState(false)
  const [resetDialogOpen, setResetDialogOpen] = useState(false)
  const [resetting, setResetting] = useState(false)

  // Hydrate latest preferences from GET /api/preferences on mount without overwriting active edits
  useEffect(() => {
    let active = true
    getUserPreferences()
      .then((data) => {
        if (!active || !data?.preferences) return
        syncUserPreferences(data.preferences)
        if (!hasEditedRef.current) {
          setChatbotName(
            data.preferences.chatbot_name ||
              DEFAULT_USER_PREFERENCES.chatbot_name,
          )
          setSystemPersona(data.preferences.system_persona || '')
        }
      })
      .catch(() => {
        // Keep cached preferences on background error
      })
    return () => {
      active = false
    }
  }, [syncUserPreferences])

  const normalizedStoredPersona = preferences.system_persona || ''
  const isPersonaDirty =
    chatbotName.trim() !== (preferences.chatbot_name || 'Assistant') ||
    systemPersona.trim() !== normalizedStoredPersona.trim()

  const isAlreadyDefault =
    theme === DEFAULT_USER_PREFERENCES.theme &&
    (preferences.chatbot_name || 'Assistant') ===
      DEFAULT_USER_PREFERENCES.chatbot_name &&
    !normalizedStoredPersona.trim()

  const handleFieldBlur = (fieldName) => {
    if (!hasEditedRef.current) return
    const validation = validatePreferencesForm({
      chatbot_name: chatbotName,
      theme,
      system_persona: systemPersona,
    })
    if (validation.errors[fieldName]) {
      setFieldErrors((prev) => ({
        ...prev,
        [fieldName]: validation.errors[fieldName],
      }))
    }
  }

  const handleThemeChange = async (nextTheme) => {
    if (!nextTheme || nextTheme === theme || savingTheme) return
    setSavingTheme(true)
    try {
      await setTheme(nextTheme)
      toast.success(
        'Theme updated',
        nextTheme === 'system'
          ? 'Following your operating system preference.'
          : `Switched to ${nextTheme} mode.`,
        { id: 'theme-preference-toast' },
      )
    } catch (err) {
      toast.error('Could not save theme', getErrorMessage(err))
    } finally {
      setSavingTheme(false)
    }
  }

  const handleSavePersona = async (event) => {
    event.preventDefault()
    setFormError(null)

    const validation = validatePreferencesForm({
      chatbot_name: chatbotName,
      theme,
      system_persona: systemPersona,
    })

    if (!validation.isValid) {
      setFieldErrors(validation.errors)
      const firstInvalidName = Object.keys(validation.errors)[0]
      if (firstInvalidName) {
        formRef.current
          ?.querySelector(`[name="${firstInvalidName}"]`)
          ?.focus()
      }
      return
    }

    setFieldErrors({})
    setSavingPersona(true)

    try {
      const updated = await savePreferences({
        chatbot_name: chatbotName.trim(),
        system_persona: systemPersona.trim() ? systemPersona.trim() : null,
      })

      hasEditedRef.current = false
      if (updated) {
        setChatbotName(updated.chatbot_name)
        setSystemPersona(updated.system_persona || '')
      }
      toast.success(
        'Preferences saved',
        `${updated?.chatbot_name || chatbotName.trim()} will apply these instructions in your chats.`,
      )
    } catch (err) {
      const normalized = normalizeApiError(
        err,
        'Unable to update preferences.',
      )
      if (Object.keys(normalized.fieldErrors).length > 0) {
        setFieldErrors(normalized.fieldErrors)
      }
      setFormError(normalized.message)
    } finally {
      setSavingPersona(false)
    }
  }

  const handleConfirmReset = async () => {
    setResetting(true)
    try {
      const defaults = await resetPreferences()
      hasEditedRef.current = false
      setChatbotName(
        defaults?.chatbot_name || DEFAULT_USER_PREFERENCES.chatbot_name,
      )
      setSystemPersona(defaults?.system_persona || '')
      setFieldErrors({})
      setFormError(null)
      setResetDialogOpen(false)
      toast.info(
        'Preferences reset',
        'Restored Assistant name, System theme, and default persona.',
      )
    } catch (err) {
      toast.error('Reset failed', getErrorMessage(err))
    } finally {
      setResetting(false)
    }
  }

  const themeOptions = [
    {
      value: 'light',
      title: 'Light',
      subtitle: 'Crisp bright surfaces',
      icon: SunIcon,
    },
    {
      value: 'dark',
      title: 'Dark',
      subtitle: 'Low-glare dark surfaces',
      icon: MoonIcon,
    },
    {
      value: 'system',
      title: 'System',
      subtitle: `Matches OS (${systemPrefersDark ? 'dark' : 'light'})`,
      icon: MonitorIcon,
    },
  ]

  return (
    <div className="flex flex-col gap-7">
      <CardFrame>
        <CardFrameHeader>
          <CardFrameTitle id="appearance-section-title">
            Appearance
          </CardFrameTitle>
          <CardFrameDescription>
            Choose a fixed color theme or sync automatically with your device.
          </CardFrameDescription>
          {!isAlreadyDefault && (
            <CardFrameAction>
              <Button
                className="rounded-xl"
                onClick={() => setResetDialogOpen(true)}
                size="default"
                type="button"
                variant="outline"
              >
                <RotateCcwIcon aria-hidden="true" />
                <span>Reset defaults</span>
              </Button>
            </CardFrameAction>
          )}
        </CardFrameHeader>

        <Card>
          <CardPanel>
            <Fieldset className="flex flex-col gap-3">
              <FieldsetLegend className="sr-only">
                Workspace color theme
              </FieldsetLegend>
              <RadioGroup
                className="grid grid-cols-1 gap-3.5 sm:grid-cols-3"
                disabled={savingTheme}
                onValueChange={handleThemeChange}
                value={theme}
              >
                {themeOptions.map((item) => {
                  const Icon = item.icon
                  const isSelected = theme === item.value
                  return (
                    <Label
                      key={item.value}
                      className={cn(
                        'flex cursor-pointer flex-col gap-3.5 rounded-2xl border p-3.5 transition-all',
                        isSelected
                          ? 'border-ring bg-accent/55 shadow-xs/5'
                          : 'border-border bg-card hover:border-ring/32 hover:bg-accent/30',
                      )}
                    >
                      <ThemeMiniPreview mode={item.value} />
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Radio value={item.value} />
                          <div className="flex min-w-0 flex-col gap-0.5">
                            <span className="text-sm font-medium text-foreground">
                              {item.title}
                            </span>
                            <span className="truncate text-xs text-muted-foreground">
                              {item.subtitle}
                            </span>
                          </div>
                        </div>
                        <Icon
                          aria-hidden="true"
                          className={cn(
                            'size-4 shrink-0 transition-colors',
                            isSelected
                              ? 'text-foreground'
                              : 'text-muted-foreground',
                          )}
                        />
                      </div>
                    </Label>
                  )
                })}
              </RadioGroup>
            </Fieldset>
          </CardPanel>
        </Card>
      </CardFrame>

      <CardFrame>
        <CardFrameHeader>
          <CardFrameTitle id="persona-section-title">
            Assistant Identity & Persona
          </CardFrameTitle>
          <CardFrameDescription>
            Customize your assistant&apos;s display name and standing system
            instructions across every conversation.
          </CardFrameDescription>
        </CardFrameHeader>

        <Card
          render={
            <form
              ref={formRef}
              aria-labelledby="persona-section-title"
              noValidate
              onSubmit={handleSavePersona}
            />
          }
        >
          <CardPanel className="flex flex-col gap-5">
            {formError && (
              <Alert variant="error">
                <AlertCircleIcon aria-hidden="true" />
                <AlertTitle>Save failed</AlertTitle>
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            )}

            <Field
              invalid={Boolean(fieldErrors.chatbot_name)}
              name="chatbot_name"
            >
              <FieldLabel htmlFor="settings-chatbot-name">
                Assistant name
              </FieldLabel>
              <FieldDescription>
                Displayed in the sidebar, chat greeting, and AI responses (1–50
                characters).
              </FieldDescription>
              <Input
                className="rounded-xl"
                disabled={savingPersona}
                id="settings-chatbot-name"
                maxLength={50}
                name="chatbot_name"
                onBlur={() => handleFieldBlur('chatbot_name')}
                onChange={(e) => {
                  hasEditedRef.current = true
                  setChatbotName(e.target.value)
                  if (fieldErrors.chatbot_name) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      chatbot_name: undefined,
                    }))
                  }
                }}
                placeholder="Assistant"
                required
                size="lg"
                type="text"
                value={chatbotName}
              />
              {fieldErrors.chatbot_name && (
                <FieldError>{fieldErrors.chatbot_name}</FieldError>
              )}
            </Field>

            <Field
              invalid={Boolean(fieldErrors.system_persona)}
              name="system_persona"
            >
              <div className="flex w-full items-center justify-between gap-2">
                <FieldLabel htmlFor="settings-system-persona">
                  System instructions{' '}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </FieldLabel>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {formatNumber(systemPersona.length)}/500
                </span>
              </div>

              <FieldDescription>
                Guide tone, response depth, or domain expertise. Leave blank for
                default behavior.
              </FieldDescription>

              <Textarea
                className="rounded-xl"
                disabled={savingPersona}
                id="settings-system-persona"
                maxLength={500}
                name="system_persona"
                onBlur={() => handleFieldBlur('system_persona')}
                onChange={(e) => {
                  hasEditedRef.current = true
                  setSystemPersona(e.target.value)
                  if (fieldErrors.system_persona) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      system_persona: undefined,
                    }))
                  }
                }}
                placeholder="e.g. Explain concepts clearly with concise code examples when relevant."
                rows={4}
                size="lg"
                value={systemPersona}
              />

              {fieldErrors.system_persona && (
                <FieldError>{fieldErrors.system_persona}</FieldError>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs font-medium text-muted-foreground">
                  Quick presets:
                </span>
                {PERSONA_PRESETS.map((preset) => {
                  const isActivePreset =
                    systemPersona.trim() === preset.value.trim()
                  return (
                    <Button
                      key={preset.label}
                      className="rounded-full"
                      disabled={savingPersona}
                      onClick={() => {
                        hasEditedRef.current = true
                        setSystemPersona(preset.value)
                        if (fieldErrors.system_persona) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            system_persona: undefined,
                          }))
                        }
                      }}
                      size="sm"
                      type="button"
                      variant={isActivePreset ? 'secondary' : 'outline'}
                    >
                      <SparklesIcon aria-hidden="true" />
                      <span>{preset.label}</span>
                    </Button>
                  )
                })}
              </div>
            </Field>
          </CardPanel>

          <CardFooter className="justify-between gap-3 border-t bg-muted/20 py-4">
            <Button
              className="rounded-xl text-muted-foreground hover:text-foreground"
              disabled={savingPersona || !systemPersona}
              onClick={() => {
                hasEditedRef.current = true
                setSystemPersona('')
              }}
              size="default"
              type="button"
              variant="ghost"
            >
              Clear instructions
            </Button>

            <div className="flex items-center gap-2.5">
              {isPersonaDirty && (
                <Button
                  className="rounded-xl"
                  disabled={savingPersona}
                  onClick={() => {
                    hasEditedRef.current = false
                    setChatbotName(preferences.chatbot_name || 'Assistant')
                    setSystemPersona(preferences.system_persona || '')
                    setFieldErrors({})
                    setFormError(null)
                  }}
                  size="lg"
                  type="button"
                  variant="ghost"
                >
                  Discard
                </Button>
              )}
              <Button
                className="rounded-xl px-4"
                disabled={!isPersonaDirty || savingPersona}
                loading={savingPersona}
                size="lg"
                type="submit"
              >
                <CheckIcon aria-hidden="true" />
                <span>{savingPersona ? 'Saving...' : 'Save preferences'}</span>
              </Button>
            </div>
          </CardFooter>
        </Card>
      </CardFrame>

      <ConfirmDialog
        confirmLabel="Reset to defaults"
        confirmVariant="default"
        description='Restore Assistant name to "Assistant", Theme to "System", and clear any custom system instructions?'
        loading={resetting}
        loadingLabel="Resetting..."
        onConfirm={handleConfirmReset}
        onOpenChange={setResetDialogOpen}
        open={resetDialogOpen}
        title="Reset personalization settings?"
      />
    </div>
  )
}

export default PersonalizationSettingsPanel
