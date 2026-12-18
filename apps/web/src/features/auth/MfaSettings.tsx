import { useEffect, useRef, useState } from 'react'
import { getSupabaseClient } from '../../lib/supabase'
import { MfaCodeInput } from './MfaCodeInput'
import { MfaVerificationStatus, type VerificationState } from './MfaVerificationStatus'

type Factor = { id: string; friendly_name?: string | null; status: string }
type Enrollment = { id: string; qr: string; secret: string }

export function MfaSettings() {
  const client = getSupabaseClient()
  const [factors, setFactors] = useState<Factor[]>([])
  const [incomplete, setIncomplete] = useState<Factor[]>([])
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null)
  const [codeResetKey, setCodeResetKey] = useState(0)
  const [verification, setVerification] = useState<VerificationState>(null)
  const verifying = useRef(false)
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  async function reload() {
    if (!client) return
    const { data, error: readError } = await client.auth.mfa.listFactors()
    if (readError) throw readError
    setFactors(data.totp.filter((factor) => factor.status === 'verified'))
    setIncomplete(data.totp.filter((factor) => factor.status !== 'verified'))
  }

  useEffect(() => {
    if (!client) return
    let active = true
    void client.auth.mfa.listFactors().then(({ data, error: readError }) => {
      if (!active) return
      if (readError) setError('Authenticator methods could not be loaded.')
      else {
        setFactors(data.totp.filter((factor) => factor.status === 'verified'))
        setIncomplete(data.totp.filter((factor) => factor.status !== 'verified'))
      }
      setLoading(false)
    }).catch(() => { if (active) { setError('Authenticator methods could not be loaded.'); setLoading(false) } })
    return () => { active = false }
  }, [client])

  async function begin() {
    if (!client) return
    setBusy(true); setError(null); setMessage(null); setVerification(null)
    try {
      const { data, error: enrollError } = await client.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Authenticator app', issuer: 'Flukewheel' })
      if (enrollError) throw enrollError
      setEnrollment({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret })
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Setup could not start.') }
    finally { setBusy(false) }
  }

  async function cancel() {
    if (!client || !enrollment) return
    setBusy(true); setError(null); setVerification(null)
    try {
      const { error: removeError } = await client.auth.mfa.unenroll({ factorId: enrollment.id })
      if (removeError) throw removeError
      setEnrollment(null); setVerification(null)
      await reload()
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Setup could not be cancelled.') }
    finally { setBusy(false) }
  }

  async function verify(code: string) {
    if (!client || !enrollment || !/^\d{6}$/.test(code) || verifying.current) return
    verifying.current = true
    setBusy(true); setError(null); setVerification({ kind: 'checking', message: 'Verifying code…' })
    try {
      const { error: verifyError } = await client.auth.mfa.challengeAndVerify({ factorId: enrollment.id, code })
      if (verifyError) throw verifyError
      setEnrollment(null)
      await reload()
      setVerification({ kind: 'success', message: 'Authenticator app enabled. Future sign-ins will require its code.' })
    } catch (cause) {
      setVerification({ kind: 'error', message: cause instanceof Error ? cause.message : 'The code could not be verified.' })
      setCodeResetKey((current) => current + 1)
    } finally { verifying.current = false; setBusy(false) }
  }

  async function remove(id: string) {
    if (!client || !window.confirm('Turn off authenticator two-factor authentication?')) return
    setBusy(true); setError(null); setMessage(null); setVerification(null)
    try {
      const { data, error: levelError } = await client.auth.mfa.getAuthenticatorAssuranceLevel()
      if (levelError) throw levelError
      if (data.currentLevel !== 'aal2') throw new Error('Verify your authenticator code again before removing it.')
      const { error: removeError } = await client.auth.mfa.unenroll({ factorId: id })
      if (removeError) throw removeError
      await reload()
      setMessage('Authenticator app removed.')
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Authenticator app could not be removed.') }
    finally { setBusy(false) }
  }

  async function discard(id: string) {
    if (!client) return
    setBusy(true); setError(null); setVerification(null)
    try {
      const { error: removeError } = await client.auth.mfa.unenroll({ factorId: id })
      if (removeError) throw removeError
      await reload()
      setMessage('Incomplete setup discarded.')
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Incomplete setup could not be discarded.') }
    finally { setBusy(false) }
  }

  return (
    <div className="mfa-settings">
      <h3>Authenticator app</h3>
      <p>Use an authenticator app for a second sign-in step. Keep access to your app; losing it may lock you out of your account.</p>
      {loading && <p>Loading security methods…</p>}
      {!loading && !enrollment && factors.length === 0 && <p>Two-factor authentication is off.</p>}
      {factors.map((factor) => <div className="mfa-factor" key={factor.id}>
        <span>{factor.friendly_name || 'Authenticator app'} — enabled</span>
        <button className="secondary-button" disabled={busy} onClick={() => void remove(factor.id)} type="button">Remove</button>
      </div>)}
      {incomplete.filter((factor) => factor.id !== enrollment?.id).map((factor) => <div className="mfa-factor" key={factor.id}>
        <span>Incomplete authenticator setup</span>
        <button className="secondary-button" disabled={busy} onClick={() => void discard(factor.id)} type="button">Discard setup</button>
      </div>)}
      {!loading && !enrollment && factors.length === 0 && incomplete.length === 0 && <button className="secondary-button" disabled={busy} onClick={() => void begin()} type="button">Set up authenticator app</button>}
      {enrollment && <div className="mfa-enrollment">
        <p>Scan this QR code with your authenticator app, or enter the secret manually. Then enter the current six-digit code.</p>
        <img alt="Authenticator setup QR code" className="mfa-enrollment__qr" src={enrollment.qr} />
        <p>Manual setup secret: <code>{enrollment.secret}</code></p>
        <div className="auth-form">
          <MfaCodeInput disabled={busy} key={codeResetKey} onComplete={(value) => void verify(value)} onEdit={() => setVerification(null)} />
          <button className="text-button" disabled={busy} onClick={() => void cancel()} type="button">Cancel setup</button>
        </div>
      </div>}
      <MfaVerificationStatus state={verification} />
      {error && <p className="auth-feedback auth-feedback--error" role="alert">{error}</p>}
      {message && <p className="auth-feedback" role="status">{message}</p>}
    </div>
  )
}
