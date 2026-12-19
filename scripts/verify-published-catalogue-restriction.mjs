import assert from 'node:assert/strict'
import { chromium } from '@playwright/test'

const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  for (const blockedId of [
    '20000000-0000-4000-8000-000000000212',
    '20000000-0000-4000-8000-000000000130',
  ]) {
    await page.goto(`https://flukewheel.github.io/#/viewer/${blockedId}`)
    await page.getByRole('heading', { name: "That discovery isn't available." }).waitFor()
    assert.equal(await page.locator('main.viewer-shell iframe').count(), 0)
  }
  console.log('Published viewer hides both deactivated catalogue entries')
} finally {
  await browser.close()
}
