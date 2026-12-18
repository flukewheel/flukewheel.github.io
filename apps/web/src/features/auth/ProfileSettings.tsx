import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { paths } from '../../app/paths'
import { catalogueAdapter } from '../../lib/adapters'
import { authAdapter } from '../../lib/adapters/auth'
import { exportAccountData } from '../../lib/adapters/accountData'
import { getSupabaseClient } from '../../lib/supabase'
import { useAuth } from './AuthProvider'
import { MfaSettings } from './MfaSettings'

export function ProfileSettings() {
  const { user, profile, refreshProfile } = useAuth()
  const [username, setUsername] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [localInterests, setLocalInterests] = useState<string[] | null>(null)
  const [personalisationChoice, setPersonalisationChoice] = useState<boolean | null>(null)
  const [confirmationEmail, setConfirmationEmail] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const client = getSupabaseClient()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const categories = useQuery({ queryKey: ['categories'], queryFn: catalogueAdapter.listCategories })
  const interests = useQuery({
    queryKey: ['user-interests', user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      if (!client || !user) return []
      const { data, error: readError } = await client.from('user_interests').select('category_id').eq('user_id', user.id)
      if (readError) throw readError
      return data.map((row) => row.category_id)
    },
  })

  if (!user || !client) return null

  async function saveUsername(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!user || !client) return
    setBusy(true); setError(null); setMessage(null)
    try {
      const value = (username ?? profile?.username ?? '').trim()
      if (value && !/^[A-Za-z0-9_]{3,32}$/.test(value)) throw new Error('Use 3–32 letters, numbers or underscores.')
      const { error: updateError } = await client.from('profiles').update({ username: value || null }).eq('id', user.id)
      if (updateError) throw updateError.code === '23505' ? new Error('That username is already taken.') : updateError
      await refreshProfile()
      setUsername(null)
      setMessage('Profile saved.')
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Profile could not be saved.') }
    finally { setBusy(false) }
  }

  async function toggleInterest(categoryId: string, selected: boolean) {
    if (!user || !client) return
    setError(null)
    const current = localInterests ?? interests.data ?? []
    setLocalInterests(selected ? current.filter((id) => id !== categoryId) : [...current, categoryId])
    const response = selected
      ? await client.from('user_interests').delete().eq('user_id', user.id).eq('category_id', categoryId)
      : await client.from('user_interests').insert({ user_id: user.id, category_id: categoryId })
    if (response.error) { setError(response.error.message); setLocalInterests(null) }
    else {
      await interests.refetch()
      await queryClient.invalidateQueries({ queryKey: ['recommendations', user.id] })
      setLocalInterests(null)
    }
  }

  async function togglePersonalisation(enabled: boolean) {
    if (!user || !client) return
    setPersonalisationChoice(enabled)
    setBusy(true); setError(null); setMessage(null)
    try {
      const { error: updateError } = await client.from('profiles').update({ personalisation_enabled: enabled }).eq('id', user.id)
      if (updateError) throw updateError
      await refreshProfile()
      await queryClient.invalidateQueries({ queryKey: ['recommendations', user.id] })
      setMessage(enabled ? 'Personalisation is on.' : 'Personalisation is off.')
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Personalisation could not be changed.') }
    finally { setPersonalisationChoice(null); setBusy(false) }
  }

  async function sendPasswordReset() {
    if (!user?.email) return
    setBusy(true); setError(null); setMessage(null)
    try {
      await authAdapter.sendPasswordReset(user.email)
      setMessage('If this address has an account, a password reset link is on its way.')
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'The reset email could not be sent.') }
    finally { setBusy(false) }
  }

  async function downloadData() {
    setBusy(true); setError(null); setMessage(null)
    try {
      const data = await exportAccountData()
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'flukewheel-account-data.json'
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      setMessage('Your data export is ready.')
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Your data could not be exported.') }
    finally { setBusy(false) }
  }

  async function deleteAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!user?.email || confirmationEmail.trim().toLowerCase() !== user.email.toLowerCase()) return
    if (!window.confirm('Permanently delete your Flukewheel account and personal data? This cannot be undone.')) return
    setBusy(true); setError(null); setMessage(null)
    try {
      await authAdapter.deleteAccount(confirmationEmail.trim())
      queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== 'catalogue' && query.queryKey[0] !== 'categories' })
      navigate(paths.home, { replace: true })
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Your account could not be deleted.') }
    finally { setBusy(false) }
  }

  return (
    <main id="main-content" className="settings-page">
      <div className="settings-heading">
        <Link className="text-link" to={paths.home}>← Back to discovery</Link>
        <h1>Settings</h1>
        <p>Manage your profile, interests, security and account data.</p>
      </div>
      {error && <p className="auth-feedback auth-feedback--error" role="alert">{error}</p>}
      {message && <p className="auth-feedback" role="status">{message}</p>}
      <details className="settings-card">
        <summary>Your profile</summary>
        <div className="settings-card__body">
        <p>{user.email}</p>
        <form className="auth-form" onSubmit={(event) => void saveUsername(event)}>
          <label>Username
            <input autoComplete="username" maxLength={32} minLength={3} onChange={(event) => setUsername(event.target.value)} pattern="[A-Za-z0-9_]*" type="text" value={username ?? profile?.username ?? ''} />
          </label>
          <button className="primary-button" disabled={busy} type="submit">Save profile</button>
        </form>
        </div>
      </details>
      <details className="settings-card">
        <summary>Your interests</summary>
        <div className="settings-card__body">
        <p>Personalisation is off unless you choose to turn it on. When on, Flukewheel uses your interests, reactions, bookmarks and recent discoveries to order suggestions and Wheel results. You can turn it off again at any time.</p>
        <label className="interest-choice">
          <input checked={personalisationChoice ?? profile?.personalisation_enabled ?? false} disabled={busy} onChange={(event) => void togglePersonalisation(event.target.checked)} type="checkbox" />
          <span>Personalise my discoveries</span>
        </label>
        {categories.isError || interests.isError ? <p>Interests could not be loaded. Refresh to try again.</p> : null}
        {categories.isPending || interests.isPending ? <p>Loading interests…</p> : null}
        {categories.data?.map((category) => (
          <label className="interest-choice" key={category.id}>
            <input checked={(localInterests ?? interests.data ?? []).includes(category.id)} onChange={() => void toggleInterest(category.id, (localInterests ?? interests.data ?? []).includes(category.id))} type="checkbox" />
            <span>{category.name}</span>
          </label>
        ))}
        </div>
      </details>
      {user.email && (
        <details className="settings-card">
          <summary>Account security</summary>
          <div className="settings-card__body">
          <p>Reset your password using a link sent to {user.email}.</p>
          <button className="secondary-button" disabled={busy} onClick={() => void sendPasswordReset()} type="button">Send password reset email</button>
          <MfaSettings />
          </div>
        </details>
      )}
      <details className="settings-card">
        <summary>Your data</summary>
        <div className="settings-card__body">
        <p>Download your profile, interests, reactions, bookmarks, discovery history and website suggestions as JSON.</p>
        <button className="secondary-button" disabled={busy} onClick={() => void downloadData()} type="button">Export my data</button>
        </div>
      </details>
      <details className="settings-card">
        <summary>Delete account</summary>
        <div className="settings-card__body">
        <p>This permanently removes your account, profile, interests, reactions, bookmarks, history and suggestions. Approved websites remain in the public catalogue.</p>
        <p>Your sessions are removed. An access token already issued to a device may remain valid until it expires, but your personal records will be gone.</p>
        <form className="auth-form" onSubmit={(event) => void deleteAccount(event)}>
          <label>Type your account email to confirm
            <input autoComplete="off" onChange={(event) => setConfirmationEmail(event.target.value)} type="email" value={confirmationEmail} />
          </label>
          <button className="secondary-button" disabled={busy || confirmationEmail.trim().toLowerCase() !== user.email?.toLowerCase()} type="submit">Permanently delete account</button>
        </form>
        </div>
      </details>
    </main>
  )
}
