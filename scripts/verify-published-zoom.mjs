import assert from 'node:assert/strict'
import { chromium, firefox } from '@playwright/test'

const site = 'https://flukewheel.github.io/'

async function inspect(page, label) {
  const result = await page.evaluate(() => ({
    viewport: innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    pixelRatio: devicePixelRatio,
  }))
  assert.ok(result.scrollWidth <= result.viewport + 2,
    `${label} overflows horizontally: ${JSON.stringify(result)}`)
  console.log(`${label}: ${JSON.stringify(result)}`)
}

for (const zoom of ['2.0', '4.0']) {
  const browser = await firefox.launch({ firefoxUserPrefs: { 'layout.css.devPixelsPerPx': zoom } })
  try {
    const page = await browser.newPage({ viewport: null })
    await page.goto(`${site}#/`)
    await page.locator('.welcome-section').first().waitFor()
    await inspect(page, `${zoom}x homepage`)
    const moreOptions = page.getByRole('button', { name: 'More options' })
    if (await moreOptions.isVisible()) {
      await moreOptions.click()
      assert.equal(await moreOptions.getAttribute('aria-expanded'), 'true')
      await inspect(page, `${zoom}x mobile menu`)
    }
    await page.goto(`${site}#/recent`)
    await page.locator('main.browse-page').first().waitFor()
    await inspect(page, `${zoom}x recent catalogue`)
    await page.goto(`${site}#/`)
    await page.getByRole('button', { name: 'Log in', exact: true }).click()
    const dialog = page.getByRole('dialog')
    await dialog.waitFor()
    const bounds = await dialog.boundingBox()
    assert.ok(bounds && bounds.x >= -1 && bounds.x + bounds.width <= (await page.evaluate(() => innerWidth)) + 1,
      `${zoom}x sign-in dialog extends beyond the viewport`)
    await inspect(page, `${zoom}x sign-in dialog`)
  } finally { await browser.close() }
}

// Headless Firefox clamps its 4x CSS viewport to 500px. Check the narrower
// equivalent reflow width separately so small screens are covered too.
const narrowBrowser = await chromium.launch()
try {
  const page = await narrowBrowser.newPage({ viewport: { width: 320, height: 640 } })
  await page.goto(`${site}#/`)
  await page.locator('.welcome-section').first().waitFor()
  await inspect(page, '320px homepage reflow')
  await page.goto(`${site}#/recent`)
  await page.locator('main.browse-page').first().waitFor()
  await inspect(page, '320px recent catalogue reflow')
} finally { await narrowBrowser.close() }
