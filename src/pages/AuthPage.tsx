import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/auth-context'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Field'
import { ErrorBanner } from '@/components/ui/ErrorBanner'

type Mode = 'login' | 'register'

export function AuthPage({ mode }: { mode: Mode }) {
  const { signIn, signUp } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  function validate(): boolean {
    const errors: Record<string, string> = {}
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email address.'
    if (password.length < 6) errors.password = 'Password must be at least 6 characters.'
    if (mode === 'register' && displayName.trim().length < 2)
      errors.displayName = 'Display name must be at least 2 characters.'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setFormError(null)
    if (!validate()) return

    setSubmitting(true)
    const result =
      mode === 'login' ? await signIn(email, password) : await signUp(email, password, displayName.trim())
    setSubmitting(false)

    if (result.error) {
      setFormError(result.error)
      return
    }
    navigate(mode === 'login' ? '/' : '/editor')
  }

  return (
    <div className="mx-auto max-w-md py-10">
      <div className="rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-stone-900">
          {mode === 'login' ? 'Welcome back' : 'Create your account'}
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          {mode === 'login'
            ? 'Sign in to write posts and join the conversation.'
            : 'Sign up to publish posts and comment on stories.'}
        </p>

        {formError && (
          <div className="mt-4">
            <ErrorBanner message={formError} onDismiss={() => setFormError(null)} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {mode === 'register' && (
            <Input
              label="Display name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Ada Lovelace"
              autoComplete="name"
              error={fieldErrors.displayName}
              maxLength={80}
            />
          )}
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            error={fieldErrors.email}
          />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            error={fieldErrors.password}
          />
          <Button type="submit" loading={submitting} className="w-full">
            {mode === 'login' ? 'Sign in' : 'Create account'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-stone-500">
          {mode === 'login' ? (
            <>
              No account yet?{' '}
              <Link to="/register" className="font-medium text-emerald-700 hover:underline">
                Sign up
              </Link>
            </>
          ) : (
            <>
              Already registered?{' '}
              <Link to="/login" className="font-medium text-emerald-700 hover:underline">
                Sign in
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  )
}
