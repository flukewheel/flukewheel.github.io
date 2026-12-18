import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'

const apiUrl = process.env.PREVIEW_TEST_API_URL
const publishableKey = process.env.PREVIEW_TEST_PUBLISHABLE_KEY
const secretKey = process.env.PREVIEW_TEST_SECRET_KEY
if (!apiUrl || !publishableKey || !secretKey) throw new Error('Missing hosted preview test configuration.')

const cli = fileURLToPath(new URL('../node_modules/supabase/dist/supabase.js', import.meta.url))
const root = fileURLToPath(new URL('..', import.meta.url))
const service = createClient(apiUrl, secretKey, { auth: { persistSession: false, autoRefreshToken: false } })
const member = createClient(apiUrl, publishableKey, { auth: { persistSession: false, autoRefreshToken: false } })
const email = `preview-check-${randomUUID()}@example.test`
const password = `PreviewCheck-${randomUUID()}!`
const fixtureIds = []
const thumbnailPaths = []
let userId
let success = false
let cleanupFailed = false

try {
  const created = await service.auth.admin.createUser({ email, password, email_confirm: true })
  if (created.error || !created.data.user) throw created.error ?? new Error('Could not create test account.')
  userId = created.data.user.id
  assert.match(userId, /^[0-9a-f-]{36}$/)
  execFileSync(process.execPath, [cli, 'db', 'query', '--linked',
    `insert into private.user_roles (user_id, role) values ('${userId}', 'admin')`],
  { cwd: root, stdio: 'pipe', timeout: 30000 })

  const signedIn = await member.auth.signInWithPassword({ email, password })
  if (signedIn.error || !signedIn.data.session) throw signedIn.error ?? new Error('Could not sign in test administrator.')
  for (const original of ['https://en.wikipedia.org/wiki/Cat', 'https://www.python.org/']) {
    const url = `${original}?flukewheel_preview_check=${randomUUID()}`
    const inserted = await service.from('websites').insert({
      original_url: url, normalised_url: url, title: 'Temporary preview check',
      description: 'Temporary inactive hosted extraction fixture.', approval_status: 'pending', active: false,
    }).select('id').single()
    if (inserted.error || !inserted.data) throw inserted.error ?? new Error('Could not create preview fixture.')
    const websiteId = inserted.data.id
    fixtureIds.push(websiteId)
    const response = await fetch(`${apiUrl}/functions/v1/admin-catalogue`, {
      method: 'POST',
      headers: { apikey: publishableKey, Authorization: `Bearer ${signedIn.data.session.access_token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'refresh_preview', website_id: websiteId }),
    })
    const result = await response.json()
    if (!response.ok) throw new Error(`Preview request failed with HTTP ${response.status}: ${result.code ?? 'unknown'}`)
    const website = await service.from('websites').select('thumbnail_path').eq('id', websiteId).single()
    if (website.error) throw website.error
    if (website.data?.thumbnail_path) thumbnailPaths.push(website.data.thumbnail_path)
    console.log(`${new URL(original).hostname}: found=${result.found === true}, stored=${Boolean(website.data?.thumbnail_path)}`)
    if (result.found === true && website.data?.thumbnail_path) { success = true; break }
  }
  assert.ok(success, 'Hosted preview extraction returned no stored image for either public fixture.')
} finally {
  if (thumbnailPaths.length) {
    const removed = await service.storage.from('thumbnails').remove(thumbnailPaths)
    if (removed.error) { console.error('Preview test thumbnail cleanup failed.'); cleanupFailed = true }
  }
  if (fixtureIds.length) {
    const removed = await service.from('websites').delete().in('id', fixtureIds)
    if (removed.error) { console.error('Preview test website cleanup failed.'); cleanupFailed = true }
  }
  if (userId) {
    const deleted = await service.auth.admin.deleteUser(userId)
    if (deleted.error) { console.error('Preview test administrator cleanup failed.'); cleanupFailed = true }
  }
  if (cleanupFailed) process.exitCode = 1
}
