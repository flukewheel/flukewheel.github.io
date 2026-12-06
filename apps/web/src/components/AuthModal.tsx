import { X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { authAdapter } from '../lib/adapters/auth'
import { GoogleSignInButton } from './GoogleSignInButton'
import { IconButton } from './IconButton'

type Mode = 'login' | 'signup' | 'reset' | 'new-password'

interface AuthModalProps {
  open: boolean
  onClose: () => void
  onAuthenticated: () => void
  initialError?: string | null
  initialMode?: Mode
}

const titles: Record<Mode, string> = {
  login: 'Log in to flukewheel',
  signup: 'Create your account',
  reset: 'Reset your password',
  'new-password': 'Choose a new password',
}

export function AuthModal({ open, onClose, onAuthenticated, initialError, initialMode = 'login' }: AuthModalProps) {
  const titleId = useId()
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const lastFocusRef = useRef<HTMLElement | null>(null)
  const [mode, setMode] = useState<Mode>(initialMode)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [ageConfirmed, setAgeConfirmed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(initialError ?? null)

  useEffect(() => {
    if (!open) return
    lastFocusRef.current = document.activeElement as HTMLElement | null
    queueMicrotask(() => closeButtonRef.current?.focus())
    return () => lastFocusRef.current?.focus()
  }, [open])

  if (!open) return null

  function changeMode(next: Mode) {
    setMode(next)
    setError(null)
    setMessage(null)
    setPassword('')
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    setMessage(null)
    try {
      if (mode === 'login') {
        await authAdapter.signIn(email.trim(), password)
        onAuthenticated()
      } else if (mode === 'signup') {
        if (!ageConfirmed) throw new Error('Accounts are for people aged 13 or older. You can browse without an account.')
        const signedIn = await authAdapter.signUp(email.trim(), password)
        if (signedIn) onAuthenticated()
        else setMessage('Check your email to confirm your account, then return to sign in.')
      } else if (mode === 'reset') {
        await authAdapter.sendPasswordReset(email.trim())
        setMessage('If this address has an account, a password reset link is on its way.')
      } else {
        await authAdapter.updatePassword(password)
        onAuthenticated()
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Authentication could not be completed. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function google() {
    if (!ageConfirmed) { setError('Accounts are for people aged 13 or older. You can browse without an account.'); return }
    setBusy(true)
    setError(null)
    try { await authAdapter.signInWithGoogle() }
    catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Google sign-in could not start.')
      setBusy(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={() => { if (!busy) onClose() }}>
      <section
        aria-labelledby={titleId}
        aria-modal="true"
        className="modal-card auth-modal"
        onKeyDown={(event) => {
          if (event.key === 'Escape' && !busy) onClose()
          if (event.key !== 'Tab') return
          const controls = [...event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled)')]
          if (controls.length === 0) return
          const first = controls[0]
          const last = controls[controls.length - 1]
          if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
          else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
        }}
        onMouseDown={(event) => event.stopPropagation()}
        role="dialog"
      >
        <div className="modal-heading">
          <div>
            <p className="eyebrow">Your flukewheel</p>
            <h2 id={titleId}>{titles[mode]}</h2>
          </div>
          <IconButton disabled={busy} icon={<X aria-hidden="true" />} label="Close authentication" onClick={onClose} ref={closeButtonRef} />
        </div>
        <form className="auth-form" onSubmit={(event) => void submit(event)}>
          {mode !== 'new-password' && (
            <label>Email address
              <input autoComplete="email" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} />
            </label>
          )}
          {mode !== 'reset' && (
            <label>{mode === 'new-password' ? 'New password' : 'Password'}
              <input autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={6} onChange={(event) => setPassword(event.target.value)} required type="password" value={password} />
            </label>
          )}
          {mode === 'signup' && (
            <label className="interest-choice">
              <input checked={ageConfirmed} onChange={(event) => setAgeConfirmed(event.target.checked)} required type="checkbox" />
              <span>I am 13 or older. Children under 13 can browse without an account.</span>
            </label>
          )}
          {error && <p className="auth-feedback auth-feedback--error" role="alert">{error}</p>}
          {message && <p className="auth-feedback" role="status">{message}</p>}
          <button className="primary-button" disabled={busy || mode === 'signup' && !ageConfirmed} type="submit">
            {busy ? 'Please wait…' : mode === 'login' ? 'Log in' : mode === 'signup' ? 'Sign up' : mode === 'reset' ? 'Send reset link' : 'Save new password'}
          </button>
        </form>
        {(mode === 'login' || mode === 'signup') && (
          <div className="auth-modal__alternatives">
            {mode === 'login' && <label className="interest-choice"><input checked={ageConfirmed} onChange={(event) => setAgeConfirmed(event.target.checked)} type="checkbox" /><span>I am 13 or older to use an account.</span></label>}
            <GoogleSignInButton disabled={busy || !ageConfirmed} onClick={() => void google()} />
            <button className="text-button" onClick={() => changeMode(mode === 'login' ? 'signup' : 'login')} type="button">
              {mode === 'login' ? 'Create an account' : 'Already have an account? Log in'}
            </button>
            {mode === 'login' && <button className="text-button" onClick={() => changeMode('reset')} type="button">Forgot password?</button>}
          </div>
        )}
        {mode === 'reset' && <button className="text-button" onClick={() => changeMode('login')} type="button">Back to log in</button>}
      </section>
    </div>
  )
}
