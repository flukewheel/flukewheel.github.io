import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { authAdapter } from '../../lib/adapters/auth'
import { getSupabaseClient } from '../../lib/supabase'
import { AuthProvider, useAuth } from './AuthProvider'

vi.mock('../../lib/adapters/auth', () => ({ authAdapter: { getClient: vi.fn(), signOut: vi.fn() } }))
vi.mock('../../lib/supabase', () => ({ getSupabaseClient: vi.fn() }))

function AccountContent() {
  const { user } = useAuth()
  return <p>{user ? `Account ${user.id}` : 'Guest'}</p>
}

test('holds account UI until the authenticator code upgrades the session', async () => {
  const level = vi.fn()
    .mockResolvedValueOnce({ data: { currentLevel: 'aal1', nextLevel: 'aal2' }, error: null })
    .mockResolvedValue({ data: { currentLevel: 'aal2', nextLevel: 'aal2' }, error: null })
  const challengeAndVerify = vi.fn().mockResolvedValue({ data: {}, error: null })
  const client = {
    auth: {
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: vi.fn() } } }),
      getSession: () => Promise.resolve({ data: { session: { user: { id: 'member-1' }, access_token: 'token-1' } } }),
      mfa: {
        getAuthenticatorAssuranceLevel: level,
        listFactors: () => Promise.resolve({ data: { totp: [{ id: 'factor-1', status: 'verified' }] }, error: null }),
        challengeAndVerify,
      },
    },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: { id: 'member-1' }, error: null }) }) }) }),
  }
  vi.mocked(authAdapter.getClient).mockReturnValue(client as unknown as ReturnType<typeof authAdapter.getClient>)
  vi.mocked(getSupabaseClient).mockReturnValue(client as unknown as ReturnType<typeof getSupabaseClient>)
  render(<QueryClientProvider client={new QueryClient()}><AuthProvider><AccountContent /></AuthProvider></QueryClientProvider>)
  expect(await screen.findByRole('heading', { name: 'Verify it’s you' })).toBeVisible()
  expect(screen.queryByText('Account member-1')).not.toBeInTheDocument()
  const firstDigit = screen.getByRole('textbox', { name: 'Digit 1 of 6' })
  await waitFor(() => expect(firstDigit).toBeEnabled())
  fireEvent.change(firstDigit, { target: { value: '123456' } })
  await waitFor(() => expect(challengeAndVerify).toHaveBeenCalledWith({ factorId: 'factor-1', code: '123456' }))
  expect(await screen.findByText('Account member-1')).toBeVisible()
})
