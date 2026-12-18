import { createHmac } from 'node:crypto'
import { expect, test } from '@playwright/test'
import { showMobileMenu } from './mobileMenu'

function totp(secret: string, offset = 0) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  let bits = 0
  let value = 0
  const bytes: number[] = []
  for (const letter of secret.toUpperCase().replace(/=+$/, '')) {
    value = (value << 5) | alphabet.indexOf(letter)
    bits += 5
    if (bits >= 8) { bits -= 8; bytes.push((value >>> bits) & 255) }
  }
  const counter = Buffer.alloc(8)
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000) + offset))
  const digest = createHmac('sha1', Buffer.from(bytes)).update(counter).digest()
  return ((digest.readUInt32BE(digest[19] & 15) & 0x7fffffff) % 1_000_000).toString().padStart(6, '0')
}

test('member enrolls an authenticator and completes the next sign-in challenge', async ({ page }) => {
  const email = `mfa-browser-${Date.now()}-${Math.random().toString(36).slice(2)}@example.test`
  const password = 'FlukewheelTestPassword42!'
  await page.goto('/#/')
  await showMobileMenu(page)
  await page.getByRole('button', { name: 'Log in', exact: true }).click()
  await page.getByRole('button', { name: 'Create an account' }).click()
  await page.getByRole('textbox', { name: 'Email address' }).fill(email)
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Sign up', exact: true }).click()
  await page.getByRole('button', { name: 'Not now' }).click()

  await page.goto('/#/settings')
  await page.locator('summary').filter({ hasText: 'Account security' }).click()
  await page.getByRole('button', { name: 'Set up authenticator app' }).click()
  const qr = page.getByAltText('Authenticator setup QR code')
  await expect(qr).toBeVisible()
  await expect(qr).toHaveJSProperty('complete', true)
  expect(await qr.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0)
  const secret = (await page.locator('.mfa-enrollment code').textContent())?.trim()
  expect(secret).toBeTruthy()
  await page.getByRole('textbox', { name: 'Authenticator code' }).fill(totp(secret!))
  await page.getByRole('button', { name: 'Enable two-factor authentication' }).click()
  await expect(page.getByText(/Authenticator app enabled/)).toBeVisible()

  await showMobileMenu(page)
  await page.getByRole('button', { name: /Account menu for/ }).click()
  await page.getByRole('menuitem', { name: 'Log out' }).click()
  await expect(page.locator('.topbar')).toHaveAttribute('data-authenticated', 'false')
  await showMobileMenu(page)
  await page.getByRole('button', { name: 'Log in', exact: true }).click()
  await page.getByRole('textbox', { name: 'Email address' }).fill(email)
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Log in', exact: true }).last().click()
  await expect(page.getByRole('heading', { name: 'Verify it’s you' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Account menu for/ })).toHaveCount(0)
  await page.getByRole('textbox', { name: 'Authenticator code' }).fill(totp(secret!, 1))
  await page.getByRole('button', { name: 'Verify code' }).click()
  await showMobileMenu(page)
  await expect(page.getByRole('button', { name: /Account menu for/ })).toBeVisible()
  const moreOptions = page.getByRole('button', { name: 'More options' })
  if (await moreOptions.count() && await moreOptions.getAttribute('aria-expanded') === 'true') await moreOptions.click()

  await page.goto('/#/settings')
  await page.locator('summary').filter({ hasText: 'Account security' }).click()
  page.once('dialog', (dialog) => void dialog.accept())
  await page.getByRole('button', { name: 'Remove' }).click()
  await expect(page.getByText('Authenticator app removed.')).toBeVisible()
})
