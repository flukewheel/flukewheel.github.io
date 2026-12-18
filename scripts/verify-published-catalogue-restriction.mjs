import assert from 'node:assert/strict'
import { chromium } from '@playwright/test'

const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  const blockedId = '20000000-0000-4000-8000-000000000212'
  await page.goto(`https://flukewheel.github.io/#/viewer/${blockedId}`)
  await page.getByRole('heading', { name: "That discovery isn't available." }).waitFor()
  assert.equal(await page.locator('main.viewer-shell iframe').count(), 0)
  console.log('Published viewer hides deactivated catalogue entry')
} finally {
  await browser.close()
}
