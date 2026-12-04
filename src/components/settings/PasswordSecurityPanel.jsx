import { useRef, useState } from 'react'
import {
  AlertCircleIcon,
  EyeIcon,
  EyeOffIcon,
  KeyRoundIcon,
} from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardFooter,
  CardFrame,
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
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { changeCurrentUserPassword } from '@/services/user.service'
import { normalizeApiError } from '@/utils/error.util'
import { validatePasswordChangeForm } from '@/utils/validation.util'

export function PasswordSecurityPanel() {
  const { user } = useAuth()
  const toast = useToast()
  const formRef = useRef(null)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const [editedFields, setEditedFields] = useState({})
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)

  const hasAnyInput = Boolean(
    currentPassword || newPassword || confirmPassword,
  )

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  const handleFieldBlur = (field) => {
    if (!editedFields[field]) return
    const validation = validatePasswordChangeForm({
      current_password: currentPassword,
      new_password: newPassword,
      confirm_password: confirmPassword,
    })
    if (validation.errors[field]) {
      setFieldErrors((prev) => ({
        ...prev,
        [field]: validation.errors[field],
      }))
    }
  }

  const handleResetForm = () => {
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setShowCurrent(false)
    setShowNew(false)
    setShowConfirm(false)
    setEditedFields({})
    setFieldErrors({})
    setFormError(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError(null)

    const validation = validatePasswordChangeForm({
      current_password: currentPassword,
      new_password: newPassword,
      confirm_password: confirmPassword,
    })

    if (!validation.isValid) {
      setEditedFields({
        current_password: true,
        new_password: true,
        confirm_password: true,
      })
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
      const response = await changeCurrentUserPassword({
        current_password: currentPassword,
        new_password: newPassword,
      })

      handleResetForm()
      toast.success(
        'Password updated',
        response?.message || 'Your account password has been changed.',
      )
    } catch (err) {
      const normalized = normalizeApiError(err, 'Could not update password.')
      const mappedFieldErrors = { ...normalized.fieldErrors }

      if (
        normalized.status === 401 ||
        normalized.message.toLowerCase().includes('current password')
      ) {
        mappedFieldErrors.current_password = normalized.message
      }

      if (Object.keys(mappedFieldErrors).length > 0) {
        setFieldErrors(mappedFieldErrors)
      }
      setFormError(normalized.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <CardFrame>
      <CardFrameHeader>
        <CardFrameTitle id="security-section-title">
          Password & Security
        </CardFrameTitle>
        <CardFrameDescription>
          Enter your existing password to authorize setting a new account
          password.
        </CardFrameDescription>
      </CardFrameHeader>

      <Card
        render={
          <form
            ref={formRef}
            aria-labelledby="security-section-title"
            noValidate
            onSubmit={handleSubmit}
          />
        }
      >
        <input
          aria-hidden="true"
          autoComplete="username"
          className="sr-only"
          name="username"
          readOnly
          tabIndex={-1}
          type="email"
          value={user?.email || ''}
        />

        <CardPanel className="flex flex-col gap-5">
          {formError && (
            <Alert variant="error">
              <AlertCircleIcon aria-hidden="true" />
              <AlertTitle>Password update failed</AlertTitle>
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}

          <Field
            invalid={Boolean(fieldErrors.current_password)}
            name="current_password"
          >
            <FieldLabel htmlFor="security-current-password">
              Current password
            </FieldLabel>
            <InputGroup className="rounded-xl">
              <InputGroupInput
                autoComplete="current-password"
                disabled={saving}
                enterKeyHint="next"
                id="security-current-password"
                name="current_password"
                onBlur={() => handleFieldBlur('current_password')}
                onChange={(e) => {
                  setEditedFields((prev) => ({
                    ...prev,
                    current_password: true,
                  }))
                  setCurrentPassword(e.target.value)
                  clearFieldError('current_password')
                }}
                placeholder="Enter current password"
                required
                size="lg"
                type={showCurrent ? 'text' : 'password'}
                value={currentPassword}
              />
              <InputGroupAddon align="inline-end">
                <Button
                  aria-label={
                    showCurrent
                      ? 'Hide current password'
                      : 'Show current password'
                  }
                  aria-pressed={showCurrent}
                  className="rounded-lg text-muted-foreground hover:text-foreground"
                  onClick={() => setShowCurrent((prev) => !prev)}
                  size="icon-sm"
                  type="button"
                  variant="ghost"
                >
                  {showCurrent ? (
                    <EyeOffIcon aria-hidden="true" />
                  ) : (
                    <EyeIcon aria-hidden="true" />
                  )}
                </Button>
              </InputGroupAddon>
            </InputGroup>
            {fieldErrors.current_password && (
              <FieldError>{fieldErrors.current_password}</FieldError>
            )}
          </Field>

          <Field
            invalid={Boolean(fieldErrors.new_password)}
            name="new_password"
          >
            <FieldLabel htmlFor="security-new-password">
              New password
            </FieldLabel>
            <FieldDescription>
              Use at least 6 characters and choose a password different from
              your current one.
            </FieldDescription>
            <InputGroup className="rounded-xl">
              <InputGroupInput
                autoComplete="new-password"
                disabled={saving}
                enterKeyHint="next"
                id="security-new-password"
                minLength={6}
                name="new_password"
                onBlur={() => handleFieldBlur('new_password')}
                onChange={(e) => {
                  setEditedFields((prev) => ({ ...prev, new_password: true }))
                  setNewPassword(e.target.value)
                  clearFieldError('new_password')
                }}
                placeholder="Enter new password"
                required
                size="lg"
                type={showNew ? 'text' : 'password'}
                value={newPassword}
              />
              <InputGroupAddon align="inline-end">
                <Button
                  aria-label={
                    showNew ? 'Hide new password' : 'Show new password'
                  }
                  aria-pressed={showNew}
                  className="rounded-lg text-muted-foreground hover:text-foreground"
                  onClick={() => setShowNew((prev) => !prev)}
                  size="icon-sm"
                  type="button"
                  variant="ghost"
                >
                  {showNew ? (
                    <EyeOffIcon aria-hidden="true" />
                  ) : (
                    <EyeIcon aria-hidden="true" />
                  )}
                </Button>
              </InputGroupAddon>
            </InputGroup>
            {fieldErrors.new_password && (
              <FieldError>{fieldErrors.new_password}</FieldError>
            )}
          </Field>

          <Field
            invalid={Boolean(fieldErrors.confirm_password)}
            name="confirm_password"
          >
            <FieldLabel htmlFor="security-confirm-password">
              Confirm new password
            </FieldLabel>
            <InputGroup className="rounded-xl">
              <InputGroupInput
                autoComplete="new-password"
                disabled={saving}
                enterKeyHint="done"
                id="security-confirm-password"
                minLength={6}
                name="confirm_password"
                onBlur={() => handleFieldBlur('confirm_password')}
                onChange={(e) => {
                  setEditedFields((prev) => ({
                    ...prev,
                    confirm_password: true,
                  }))
                  setConfirmPassword(e.target.value)
                  clearFieldError('confirm_password')
                }}
                placeholder="Re-enter new password"
                required
                size="lg"
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
              />
              <InputGroupAddon align="inline-end">
                <Button
                  aria-label={
                    showConfirm
                      ? 'Hide confirmed password'
                      : 'Show confirmed password'
                  }
                  aria-pressed={showConfirm}
                  className="rounded-lg text-muted-foreground hover:text-foreground"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  size="icon-sm"
                  type="button"
                  variant="ghost"
                >
                  {showConfirm ? (
                    <EyeOffIcon aria-hidden="true" />
                  ) : (
                    <EyeIcon aria-hidden="true" />
                  )}
                </Button>
              </InputGroupAddon>
            </InputGroup>
            {fieldErrors.confirm_password && (
              <FieldError>{fieldErrors.confirm_password}</FieldError>
            )}
          </Field>
        </CardPanel>

        <CardFooter className="justify-end gap-2.5 border-t bg-muted/20 py-4">
          {hasAnyInput && (
            <Button
              className="rounded-xl"
              disabled={saving}
              onClick={handleResetForm}
              size="lg"
              type="button"
              variant="ghost"
            >
              Clear
            </Button>
          )}
          <Button
            className="rounded-xl px-4"
            disabled={saving}
            loading={saving}
            size="lg"
            type="submit"
          >
            <KeyRoundIcon aria-hidden="true" />
            <span>{saving ? 'Updating...' : 'Update password'}</span>
          </Button>
        </CardFooter>
      </Card>
    </CardFrame>
  )
}

export default PasswordSecurityPanel
