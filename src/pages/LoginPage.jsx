import { useState } from 'react'
import {
  AlertCircleIcon,
  BotIcon,
  EyeIcon,
  EyeOffIcon,
  MoonIcon,
  SunIcon,
} from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardDescription,
  CardFooter,
  CardFrame,
  CardFrameFooter,
  CardHeader,
  CardPanel,
  CardTitle,
} from '@/components/ui/card'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group'
import { useAuth } from '@/hooks/useAuth'
import { useRateLimitCooldown } from '@/hooks/useRateLimitCooldown'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useTheme } from '@/hooks/useTheme'
import { useToast } from '@/hooks/useToast'
import { normalizeApiError } from '@/utils/error.util'
import { validateLoginForm } from '@/utils/validation.util'

export function LoginPage() {
  const { login } = useAuth()
  useDocumentTitle('Sign In')
  const { resolvedTheme, toggleQuickTheme } = useTheme()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [isRateLimited, setIsRateLimited] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const { cooldownSeconds, isCoolingDown, startCooldown } =
    useRateLimitCooldown()

  const redirectDestination = location.state?.from?.pathname || '/chat'

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError(null)

    const validation = validateLoginForm({ email, password })
    if (!validation.isValid) {
      setFieldErrors(validation.errors)
      return
    }

    setFieldErrors({})
    setSubmitting(true)

    try {
      const data = await login({ email, password })
      toast.success(
        'Welcome back',
        `Signed in as ${data?.user?.full_name || email.trim()}.`,
      )
      navigate(redirectDestination, { replace: true })
    } catch (err) {
      const normalized = normalizeApiError(err, 'Unable to sign in.')
      if (Object.keys(normalized.fieldErrors).length > 0) {
        setFieldErrors(normalized.fieldErrors)
      }
      const rateLimited =
        normalized.code === 'RATE_LIMITED' ||
        Boolean(normalized.retryAfterSeconds)
      setIsRateLimited(rateLimited)
      if (rateLimited) {
        startCooldown(normalized.retryAfterSeconds || 15)
      }
      setFormError(normalized.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-svh flex-col bg-background px-4 py-6 sm:justify-center sm:py-12">
      <div className="mx-auto flex w-full max-w-sm flex-col gap-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg border bg-muted">
              <BotIcon aria-hidden="true" className="size-4 text-foreground" />
            </div>
            <span className="font-heading text-sm font-semibold tracking-tight text-foreground">
              AI Assistant Workspace
            </span>
          </div>

          <Button
            aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
            onClick={() => toggleQuickTheme()}
            size="icon-sm"
            type="button"
            variant="ghost"
          >
            {resolvedTheme === 'dark' ? (
              <SunIcon aria-hidden="true" />
            ) : (
              <MoonIcon aria-hidden="true" />
            )}
          </Button>
        </div>

        <CardFrame className="w-full">
          <Card>
            <CardHeader>
              <CardTitle>Sign in to your account</CardTitle>
              <CardDescription>
                Enter your email and password to access your conversations.
              </CardDescription>
            </CardHeader>

            <form className="contents" noValidate onSubmit={handleSubmit}>
              <CardPanel className="flex flex-col gap-4">
                {formError && (
                  <Alert variant={isRateLimited ? 'warning' : 'error'}>
                    <AlertCircleIcon aria-hidden="true" />
                    <AlertTitle>
                      {isRateLimited ? 'Too many attempts' : 'Sign-in failed'}
                    </AlertTitle>
                    <AlertDescription>
                      {formError}
                      {isCoolingDown ? ` Please wait ${cooldownSeconds}s.` : ''}
                    </AlertDescription>
                  </Alert>
                )}

                <Field invalid={Boolean(fieldErrors.email)} name="email">
                  <FieldLabel htmlFor="login-email">Email</FieldLabel>
                  <Input
                    autoComplete="username"
                    disabled={submitting}
                    enterKeyHint="next"
                    id="login-email"
                    name="email"
                    onChange={(e) => {
                      setEmail(e.target.value)
                      clearFieldError('email')
                    }}
                    placeholder="alex@example.com"
                    spellCheck={false}
                    type="email"
                    value={email}
                  />
                  {fieldErrors.email && (
                    <FieldError>{fieldErrors.email}</FieldError>
                  )}
                </Field>

                <Field invalid={Boolean(fieldErrors.password)} name="password">
                  <FieldLabel htmlFor="login-password">Password</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      autoComplete="current-password"
                      disabled={submitting}
                      enterKeyHint="done"
                      id="login-password"
                      name="password"
                      onChange={(e) => {
                        setPassword(e.target.value)
                        clearFieldError('password')
                      }}
                      placeholder="Enter your password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                    />
                    <InputGroupAddon align="inline-end">
                      <Button
                        aria-label={
                          showPassword ? 'Hide password' : 'Show password'
                        }
                        onClick={() => setShowPassword((prev) => !prev)}
                        size="icon-xs"
                        type="button"
                        variant="ghost"
                      >
                        {showPassword ? (
                          <EyeOffIcon aria-hidden="true" />
                        ) : (
                          <EyeIcon aria-hidden="true" />
                        )}
                      </Button>
                    </InputGroupAddon>
                  </InputGroup>
                  {fieldErrors.password && (
                    <FieldError>{fieldErrors.password}</FieldError>
                  )}
                </Field>
              </CardPanel>

              <CardFooter>
                <Button
                  className="w-full"
                  disabled={submitting || isCoolingDown}
                  loading={submitting}
                  type="submit"
                >
                  {submitting
                    ? 'Signing in...'
                    : isCoolingDown
                      ? `Wait ${cooldownSeconds}s`
                      : 'Sign In'}
                </Button>
              </CardFooter>
            </form>
          </Card>

          <CardFrameFooter className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <span>New to the workspace?</span>
            <Link
              className="font-medium text-foreground underline-offset-4 hover:underline"
              state={location.state}
              to="/register"
            >
              Create account
            </Link>
          </CardFrameFooter>
        </CardFrame>
      </div>
    </div>
  )
}

export default LoginPage
