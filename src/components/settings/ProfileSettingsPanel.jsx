import { useEffect, useRef, useState } from 'react'
import { AlertCircleIcon, CheckIcon } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardFooter,
  CardFrame,
  CardFrameDescription,
  CardFrameFooter,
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
import { Input } from '@/components/ui/input'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import {
  getCurrentUserProfile,
  updateCurrentUserProfile,
} from '@/services/user.service'
import { normalizeApiError } from '@/utils/error.util'
import { formatDateTime } from '@/utils/formatDate.util'
import { validateProfileForm } from '@/utils/validation.util'

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'U'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function ProfileSettingsPanel() {
  const { user, syncUser } = useAuth()
  const toast = useToast()
  const formRef = useRef(null)
  const hasEditedRef = useRef(false)

  const [fullName, setFullName] = useState(() => user?.full_name || '')
  const [email, setEmail] = useState(() => user?.email || '')
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)

  // Refresh latest profile metadata from GET /api/users/me without clobbering active edits
  useEffect(() => {
    let active = true
    getCurrentUserProfile()
      .then((data) => {
        if (!active || !data?.user) return
        syncUser(data.user)
        if (!hasEditedRef.current) {
          setFullName(data.user.full_name || '')
          setEmail(data.user.email || '')
        }
      })
      .catch(() => {
        // Keep cached session user if background refresh fails
      })
    return () => {
      active = false
    }
  }, [syncUser])

  const isDirty =
    fullName.trim() !== (user?.full_name || '') ||
    email.trim() !== (user?.email || '')

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  const handleFieldBlur = (field) => {
    if (!hasEditedRef.current) return
    const validation = validateProfileForm({
      full_name: fullName,
      email,
    })
    if (validation.errors[field]) {
      setFieldErrors((prev) => ({
        ...prev,
        [field]: validation.errors[field],
      }))
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError(null)

    const validation = validateProfileForm({
      full_name: fullName,
      email,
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
    setSaving(true)

    try {
      const data = await updateCurrentUserProfile({
        full_name: fullName,
        email,
      })
      hasEditedRef.current = false
      if (data?.user) {
        syncUser(data.user)
        setFullName(data.user.full_name)
        setEmail(data.user.email)
      }
      toast.success('Profile updated', 'Your account details have been saved.')
    } catch (err) {
      const normalized = normalizeApiError(err, 'Could not update profile.')
      if (Object.keys(normalized.fieldErrors).length > 0) {
        setFieldErrors(normalized.fieldErrors)
      }
      setFormError(normalized.message)
    } finally {
      setSaving(false)
    }
  }

  const displayPreviewName = fullName.trim() || user?.full_name || 'Account'
  const displayPreviewEmail = email.trim() || user?.email || ''

  return (
    <CardFrame>
      <CardFrameHeader>
        <CardFrameTitle id="profile-section-title">
          Profile Details
        </CardFrameTitle>
        <CardFrameDescription>
          Manage how your name and email address appear across your workspace.
        </CardFrameDescription>
      </CardFrameHeader>

      <Card
        render={
          <form
            ref={formRef}
            aria-labelledby="profile-section-title"
            noValidate
            onSubmit={handleSubmit}
          />
        }
      >
        <CardPanel className="flex flex-col gap-5">
          {formError && (
            <Alert variant="error">
              <AlertCircleIcon aria-hidden="true" />
              <AlertTitle>Update failed</AlertTitle>
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}

          <div className="flex items-center gap-3.5 rounded-2xl border bg-muted/32 p-3.5">
            <Avatar className="size-12 shrink-0 rounded-full border bg-background">
              <AvatarFallback className="rounded-full bg-background text-sm font-semibold text-foreground">
                {getInitials(displayPreviewName)}
              </AvatarFallback>
            </Avatar>
            <div className="grid min-w-0 flex-1 leading-snug">
              <span className="truncate text-[15px] font-semibold text-foreground">
                {displayPreviewName}
              </span>
              {displayPreviewEmail && (
                <span className="truncate text-xs text-muted-foreground">
                  {displayPreviewEmail}
                </span>
              )}
            </div>
          </div>

          <Field invalid={Boolean(fieldErrors.full_name)} name="full_name">
            <FieldLabel htmlFor="settings-full-name">Full name</FieldLabel>
            <Input
              autoComplete="name"
              className="rounded-xl"
              disabled={saving}
              enterKeyHint="next"
              id="settings-full-name"
              maxLength={100}
              name="full_name"
              onBlur={() => handleFieldBlur('full_name')}
              onChange={(e) => {
                hasEditedRef.current = true
                setFullName(e.target.value)
                clearFieldError('full_name')
              }}
              placeholder="Alex Rivera"
              required
              size="lg"
              type="text"
              value={fullName}
            />
            {fieldErrors.full_name && (
              <FieldError>{fieldErrors.full_name}</FieldError>
            )}
          </Field>

          <Field invalid={Boolean(fieldErrors.email)} name="email">
            <FieldLabel htmlFor="settings-email">Email address</FieldLabel>
            <FieldDescription>
              Used for signing in and account notifications.
            </FieldDescription>
            <Input
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect="off"
              className="rounded-xl"
              disabled={saving}
              enterKeyHint="done"
              id="settings-email"
              name="email"
              onBlur={() => handleFieldBlur('email')}
              onChange={(e) => {
                hasEditedRef.current = true
                setEmail(e.target.value)
                clearFieldError('email')
              }}
              placeholder="alex@example.com"
              required
              size="lg"
              spellCheck={false}
              type="email"
              value={email}
            />
            {fieldErrors.email && <FieldError>{fieldErrors.email}</FieldError>}
          </Field>
        </CardPanel>

        <CardFooter className="justify-end gap-2.5 border-t bg-muted/20 py-4">
          {isDirty && (
            <Button
              className="rounded-xl"
              disabled={saving}
              onClick={() => {
                hasEditedRef.current = false
                setFullName(user?.full_name || '')
                setEmail(user?.email || '')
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
            disabled={!isDirty || saving}
            loading={saving}
            size="lg"
            type="submit"
          >
            <CheckIcon aria-hidden="true" />
            <span>{saving ? 'Saving...' : 'Save changes'}</span>
          </Button>
        </CardFooter>
      </Card>

      {user?.created_at && (
        <CardFrameFooter className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>Member since {formatDateTime(user.created_at)}</span>
          {user?.last_login_at && (
            <span>Last sign-in {formatDateTime(user.last_login_at)}</span>
          )}
        </CardFrameFooter>
      )}
    </CardFrame>
  )
}

export default ProfileSettingsPanel
