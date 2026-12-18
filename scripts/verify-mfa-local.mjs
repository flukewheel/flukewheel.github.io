import assert from 'node:assert/strict'
import { createHmac, randomUUID } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'

const apiUrl = process.env.MFA_TEST_API_URL
const publishableKey = process.env.MFA_TEST_PUBLISHABLE_KEY
const secretKey = process.env.MFA_TEST_SECRET_KEY
if (!apiUrl || !publishableKey || !secretKey) throw new Error('Local MFA test configuration is missing.')

function totp(secret, offset = 0) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  let bits = 0
  let value = 0
  const bytes = []
  for (const character of secret.toUpperCase().replace(/=+$/, '')) {
    const digit = alphabet.indexOf(character)
    if (digit < 0) throw new Error('Invalid TOTP secret.')
    value = (value << 5) | digit
    bits += 5
    if (bits >= 8) { bits -= 8; bytes.push((value >>> bits) & 255) }
  }
  const counter = Buffer.alloc(8)
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000) + offset))
  const digest = createHmac('sha1', Buffer.from(bytes)).update(counter).digest()
  const index = digest[digest.length - 1] & 15
  return ((digest.readUInt32BE(index) & 0x7fffffff) % 1_000_000).toString().padStart(6, '0')
}

async function privateProfile(token, id) {
  const response = await fetch(`${apiUrl}/rest/v1/profiles?id=eq.${id}&select=id`, {
    headers: { apikey: publishableKey, Authorization: `Bearer ${token}` },
  })
  if (!response.ok) return { status: response.status, rows: [] }
  return { status: response.status, rows: await response.json() }
}

const admin = createClient(apiUrl, secretKey, { auth: { persistSession: false, autoRefreshToken: false } })
const member = createClient(apiUrl, publishableKey, { auth: { persistSession: false, autoRefreshToken: false } })
const email = `mfa-check-${randomUUID()}@example.test`
const password = `MfaCheck-${randomUUID()}!`
let userId

try {
  const created = await admin.auth.admin.createUser({ email, password, email_confirm: true })
  if (created.error || !created.data.user) throw created.error ?? new Error('Test user was not created.')
  userId = created.data.user.id

  const first = await member.auth.signInWithPassword({ email, password })
  if (first.error || !first.data.session) throw first.error ?? new Error('First-factor sign-in failed.')
  const aal1Token = first.data.session.access_token
  const profile = await member.from('profiles').insert({ id: userId })
  if (profile.error) throw profile.error
  assert.equal((await privateProfile(aal1Token, userId)).rows.length, 1, 'AAL1 should work before enrollment')

  const enrolled = await member.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Local MFA test' })
  if (enrolled.error || !enrolled.data) throw enrolled.error ?? new Error('Enrollment failed.')
  const factorId = enrolled.data.id
  const secret = enrolled.data.totp.secret
  const verified = await member.auth.mfa.challengeAndVerify({ factorId, code: totp(secret) })
  if (verified.error) throw verified.error
  const aal2 = await member.auth.mfa.getAuthenticatorAssuranceLevel()
  if (aal2.error) throw aal2.error
  assert.equal(aal2.data.currentLevel, 'aal2')

  const oldAccess = await privateProfile(aal1Token, userId)
  assert.equal(oldAccess.rows.length, 0, 'Old AAL1 token must not read private profile after enrollment')
  const currentSession = await member.auth.getSession()
  assert.ok(currentSession.data.session)
  assert.equal((await privateProfile(currentSession.data.session.access_token, userId)).rows.length, 1, 'AAL2 must read private profile')

  await member.auth.signOut()
  const second = await member.auth.signInWithPassword({ email, password })
  if (second.error || !second.data.session) throw second.error ?? new Error('Second sign-in failed.')
  const next = await member.auth.mfa.getAuthenticatorAssuranceLevel()
  if (next.error) throw next.error
  assert.equal(next.data.currentLevel, 'aal1')
  assert.equal(next.data.nextLevel, 'aal2')
  assert.equal((await privateProfile(second.data.session.access_token, userId)).rows.length, 0, 'New AAL1 token must not read private profile')

  let secondVerify = await member.auth.mfa.challengeAndVerify({ factorId, code: totp(secret, 1) })
  if (secondVerify.error) {
    const nextStep = Math.ceil(Date.now() / 30_000) * 30_000 + 1000
    await new Promise((resolve) => setTimeout(resolve, Math.max(0, nextStep - Date.now())))
    secondVerify = await member.auth.mfa.challengeAndVerify({ factorId, code: totp(secret) })
  }
  if (secondVerify.error) throw secondVerify.error
  const upgraded = await member.auth.mfa.getAuthenticatorAssuranceLevel()
  if (upgraded.error) throw upgraded.error
  assert.equal(upgraded.data.currentLevel, 'aal2')
  const removed = await member.auth.mfa.unenroll({ factorId })
  if (removed.error) throw removed.error
  console.log('Local MFA enrollment, AAL1 denial, AAL2 access, sign-in challenge, and removal passed.')
} finally {
  if (userId) {
    const deleted = await admin.auth.admin.deleteUser(userId)
    if (deleted.error) console.error('Disposable MFA test account cleanup failed.')
  }
}
