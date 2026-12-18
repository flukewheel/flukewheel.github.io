import { useQueryClient } from '@tanstack/react-query'
import type { User } from '@supabase/supabase-js'
import { createContext, type PropsWithChildren, useContext, useEffect, useRef, useState } from 'react'
import { authAdapter } from '../../lib/adapters/auth'
import type { Database } from '../../lib/database.types'
import { MfaChallenge } from './MfaChallenge'

type Profile = Database['public']['Tables']['profiles']['Row']

interface AuthContextValue {
  user: User | null
  profile: Profile | null
  loading: boolean
  refreshProfile: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function tokenHasAal2(token: string) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return (JSON.parse(atob(payload)) as { aal?: string }).aal === 'aal2'
  } catch { return false }
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [sessionUser, setSessionUser] = useState<User | null>(null)
  const [sessionToken, setSessionToken] = useState<string | null>(null)
  const [assurance, setAssurance] = useState<'checking' | 'ready' | 'required' | 'error'>('checking')
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const readyUserId = useRef<string | null>(null)
  const queryClient = useQueryClient()
  const client = authAdapter.getClient()
  const user = assurance === 'ready' ? sessionUser : null
  const userId = user?.id

  async function refreshAssurance() {
    if (!client || !sessionUser) return
    const { data, error } = await client.auth.mfa.getAuthenticatorAssuranceLevel()
    if (error) { setAssurance('error'); throw error }
    const next = data.currentLevel === 'aal1' && data.nextLevel === 'aal2' ? 'required' : 'ready'
    readyUserId.current = next === 'ready' ? sessionUser.id : null
    setAssurance(next)
  }

  useEffect(() => {
    if (!client) { queueMicrotask(() => { setAssurance('ready'); setLoading(false) }); return }
    let alive = true
    const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
      if (!alive) return
      if (event === 'SIGNED_OUT') {
        queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== 'catalogue' && query.queryKey[0] !== 'categories' })
        setProfile(null)
      }
      if (!session?.user || readyUserId.current !== session.user.id || !tokenHasAal2(session.access_token)) {
        readyUserId.current = null
        setAssurance('checking')
      }
      setSessionUser(session?.user && !session.user.is_anonymous ? session.user : null)
      setSessionToken(session?.user && !session.user.is_anonymous ? session.access_token : null)
      setLoading(false)
    })
    void client.auth.getSession().then(({ data }) => {
      if (!alive) return
      if (!data.session?.user || readyUserId.current !== data.session.user.id || !tokenHasAal2(data.session.access_token)) {
        readyUserId.current = null
        setAssurance('checking')
      }
      setSessionUser(data.session?.user && !data.session.user.is_anonymous ? data.session.user : null)
      setSessionToken(data.session?.user && !data.session.user.is_anonymous ? data.session.access_token : null)
      setLoading(false)
    }).catch(() => { if (alive) setLoading(false) })
    return () => { alive = false; subscription.unsubscribe() }
  }, [client, queryClient])

  useEffect(() => {
    if (!sessionUser || !sessionToken || !client) { readyUserId.current = null; queueMicrotask(() => setAssurance('ready')); return }
    let alive = true
    if (readyUserId.current !== sessionUser.id || !tokenHasAal2(sessionToken)) {
      queueMicrotask(() => { if (alive) setAssurance('checking') })
    }
    void client.auth.mfa.getAuthenticatorAssuranceLevel().then(({ data, error }) => {
      if (!alive) return
      const next = error ? 'error' : data.currentLevel === 'aal1' && data.nextLevel === 'aal2' ? 'required' : 'ready'
      if (next !== 'ready') {
        readyUserId.current = null
        setProfile(null)
        queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== 'catalogue' && query.queryKey[0] !== 'categories' })
      } else readyUserId.current = sessionUser.id
      setAssurance(next)
    }).catch(() => { if (alive) setAssurance('error') })
    return () => { alive = false }
  }, [client, queryClient, sessionUser, sessionToken])

  useEffect(() => {
    if (!userId || !client) {
      queueMicrotask(() => setProfile(null))
      return
    }
    let alive = true
    const load = async () => {
      let { data, error } = await client.from('profiles').select('*').eq('id', userId).maybeSingle()
      if (!error && !data) {
        const inserted = await client.from('profiles').insert({ id: userId })
        if (!inserted.error || inserted.error.code === '23505') {
          const reread = await client.from('profiles').select('*').eq('id', userId).maybeSingle()
          data = reread.data
          error = reread.error
        } else error = inserted.error
      }
      if (!alive || error) return
      setProfile(data)
    }
    void load()
    return () => { alive = false }
  }, [client, userId])

  async function refreshProfile() {
    if (!client || !user) return
    const { data, error } = await client.from('profiles').select('*').eq('id', user.id).single()
    if (error) throw error
    setProfile(data)
  }

  async function signOut() {
    await authAdapter.signOut()
    queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== 'catalogue' && query.queryKey[0] !== 'categories' })
    setProfile(null)
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading: loading || assurance === 'checking', refreshProfile, signOut }}>
      {!sessionUser || assurance === 'ready' ? children : assurance === 'checking' ? (
        <main className="mfa-gate"><p role="status">Checking account security…</p></main>
      ) : (
        <MfaChallenge errorState={assurance === 'error'} onRetry={() => void refreshAssurance().catch(() => {})} onSignOut={() => void signOut()} onVerified={() => void refreshAssurance().catch(() => {})} />
      )}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used within AuthProvider')
  return value
}
