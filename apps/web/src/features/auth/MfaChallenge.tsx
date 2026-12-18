import { useEffect, useState, type FormEvent } from 'react'
import { getSupabaseClient } from '../../lib/supabase'

interface Props {
  errorState: boolean
  onRetry: () => void
  onSignOut: () => void
  onVerified: () => void
}

export function MfaChallenge({ errorState, onRetry, onSignOut, onVerified }: Props) {
  const [factorId, setFactorId] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const client = getSupabaseClient()

  useEffect(() => {
    if (!client || errorState) return
    let active = true
    void client.auth.mfa.listFactors().then(({ data, error: readError }) => {
      if (!active) return
      if (readError) setError('Authenticator methods could not be loaded. Try again.')
      else setFactorId(data.totp.find((factor) => factor.status === 'verified')?.id ?? '')
    })
    return () => { active = false }
  }, [client, errorState])

  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!client || !factorId || !/^\d{6}$/.test(code)) return
    setBusy(true); setError(null)
    try {
      const { error: verifyError } = await client.auth.mfa.challengeAndVerify({ factorId, code })
      if (verifyError) throw verifyError
      setCode('')
      onVerified()
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'The code could not be verified.') }
    finally { setBusy(false) }
  }

  return (
    <div className="mfa-gate">
      <main className="settings-card mfa-gate__card" id="mfa-main">
        <h1>Verify it’s you</h1>
        <p>Enter the six-digit code from your authenticator app to finish signing in.</p>
        {errorState ? <p role="alert">We could not check your account security. Check your connection and try again.</p> : (
          <form className="auth-form" onSubmit={(event) => void verify(event)}>
            <label>Authenticator code
              <input autoComplete="one-time-code" autoFocus inputMode="numeric" maxLength={6} onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))} pattern="[0-9]{6}" required value={code} />
            </label>
            {error && <p className="auth-feedback auth-feedback--error" role="alert">{error}</p>}
            <button className="primary-button" disabled={busy || !factorId || code.length !== 6} type="submit">{busy ? 'Verifying…' : 'Verify code'}</button>
          </form>
        )}
        <div className="mfa-actions">
          {errorState && <button className="secondary-button" onClick={onRetry} type="button">Try again</button>}
          <button className="text-button" onClick={onSignOut} type="button">Sign out</button>
        </div>
        <p>Lost your authenticator? Contact the site owner for account recovery.</p>
      </main>
    </div>
  )
}
