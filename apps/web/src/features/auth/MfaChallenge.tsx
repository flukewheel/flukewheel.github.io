import { useEffect, useRef, useState } from 'react'
import { getSupabaseClient } from '../../lib/supabase'
import { MfaCodeInput } from './MfaCodeInput'
import { MfaVerificationStatus, type VerificationState } from './MfaVerificationStatus'

interface Props {
  errorState: boolean
  onRetry: () => void
  onSignOut: () => void
  onVerified: () => void
}

export function MfaChallenge({ errorState, onRetry, onSignOut, onVerified }: Props) {
  const [factorId, setFactorId] = useState('')
  const [codeResetKey, setCodeResetKey] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [verification, setVerification] = useState<VerificationState>(null)
  const verifying = useRef(false)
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

  async function verify(code: string) {
    if (!client || !factorId || !/^\d{6}$/.test(code) || verifying.current) return
    verifying.current = true
    setBusy(true); setError(null); setVerification({ kind: 'checking', message: 'Verifying code…' })
    try {
      const { error: verifyError } = await client.auth.mfa.challengeAndVerify({ factorId, code })
      if (verifyError) throw verifyError
      setVerification({ kind: 'success', message: 'Code verified. Signing you in…' })
      await new Promise((resolve) => setTimeout(resolve, 700))
      onVerified()
    } catch (cause) {
      setVerification({ kind: 'error', message: cause instanceof Error ? cause.message : 'The code could not be verified.' })
      setCodeResetKey((current) => current + 1)
    } finally { verifying.current = false; setBusy(false) }
  }

  return (
    <div className="mfa-gate">
      <main className="settings-card mfa-gate__card" id="mfa-main">
        <h1>Verify it’s you</h1>
        <p>Enter the six-digit code from your authenticator app to finish signing in.</p>
        {errorState ? <p role="alert">We could not check your account security. Check your connection and try again.</p> : (
          <div className="auth-form">
            <MfaCodeInput disabled={busy || !factorId} key={codeResetKey} onComplete={(value) => void verify(value)} onEdit={() => setVerification(null)} />
            <MfaVerificationStatus state={verification} />
            {error && <p className="auth-feedback auth-feedback--error" role="alert">{error}</p>}
          </div>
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
