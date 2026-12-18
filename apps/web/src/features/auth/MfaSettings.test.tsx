import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, expect, test, vi } from 'vitest'
import { getSupabaseClient } from '../../lib/supabase'
import { MfaChallenge } from './MfaChallenge'
import { MfaSettings } from './MfaSettings'

vi.mock('../../lib/supabase', () => ({ getSupabaseClient: vi.fn() }))

const listFactors = vi.fn()
const enroll = vi.fn()
const challengeAndVerify = vi.fn()
const unenroll = vi.fn()

beforeEach(() => {
  vi.clearAllMocks()
  listFactors.mockResolvedValue({ data: { totp: [] }, error: null })
  enroll.mockResolvedValue({ data: { id: 'factor-1', totp: { qr_code: 'data:image/svg+xml;utf-8,<svg></svg>', secret: 'TESTSECRET' } }, error: null })
  challengeAndVerify.mockResolvedValue({ data: {}, error: null })
  unenroll.mockResolvedValue({ data: {}, error: null })
  vi.mocked(getSupabaseClient).mockReturnValue({ auth: { mfa: { listFactors, enroll, challengeAndVerify, unenroll } } } as unknown as ReturnType<typeof getSupabaseClient>)
})

test('enrolls an authenticator only after a valid TOTP code', async () => {
  render(<MfaSettings />)
  fireEvent.click(await screen.findByRole('button', { name: 'Set up authenticator app' }))
  expect(await screen.findByAltText('Authenticator setup QR code')).toHaveAttribute('src', 'data:image/svg+xml;utf-8,<svg></svg>')
  expect(screen.getByText('TESTSECRET')).toBeVisible()
  const enable = screen.getByRole('button', { name: 'Enable two-factor authentication' })
  expect(enable).toBeDisabled()
  fireEvent.change(screen.getByRole('textbox', { name: 'Authenticator code' }), { target: { value: '123456' } })
  listFactors.mockResolvedValue({ data: { totp: [{ id: 'factor-1', status: 'verified' }] }, error: null })
  fireEvent.click(enable)
  await waitFor(() => expect(challengeAndVerify).toHaveBeenCalledWith({ factorId: 'factor-1', code: '123456' }))
  expect(await screen.findByText(/Future sign-ins will require its code/)).toBeVisible()
})

test('requires a verified code before unlocking a signed-in session', async () => {
  listFactors.mockResolvedValue({ data: { totp: [{ id: 'factor-1', status: 'verified' }] }, error: null })
  const onVerified = vi.fn()
  render(<MfaChallenge errorState={false} onRetry={vi.fn()} onSignOut={vi.fn()} onVerified={onVerified} />)
  fireEvent.change(screen.getByRole('textbox', { name: 'Authenticator code' }), { target: { value: '123456' } })
  fireEvent.click(await screen.findByRole('button', { name: 'Verify code' }))
  await waitFor(() => expect(onVerified).toHaveBeenCalledOnce())
})

test('discards an incomplete setup left by an interrupted enrollment', async () => {
  listFactors.mockResolvedValueOnce({ data: { totp: [{ id: 'old-factor', status: 'unverified' }] }, error: null })
  render(<MfaSettings />)
  fireEvent.click(await screen.findByRole('button', { name: 'Discard setup' }))
  await waitFor(() => expect(unenroll).toHaveBeenCalledWith({ factorId: 'old-factor' }))
  expect(await screen.findByText('Incomplete setup discarded.')).toBeVisible()
})
