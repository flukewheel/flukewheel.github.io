import { chromium } from '@playwright/test'

const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Accessibility.enable')
  const roles = new Set(['button', 'link', 'textBox', 'comboBox', 'checkBox', 'radioButton', 'Iframe'])
  async function inspect(label) {
    const { nodes } = await cdp.send('Accessibility.getFullAXTree')
    const unnamed = nodes.filter((node) => !node.ignored && roles.has(node.role?.value)
      && !String(node.name?.value ?? '').trim())
    console.log(JSON.stringify({ label, interactive_nodes: nodes.filter((node) => !node.ignored && roles.has(node.role?.value)).length,
      unnamed: unnamed.map((node) => ({ role: node.role?.value, backendDOMNodeId: node.backendDOMNodeId })) }))
  }
  await page.goto('https://flukewheel.github.io/#/')
  await page.locator('.welcome-section').waitFor()
  await inspect('homepage')
  await page.getByRole('button', { name: 'Log in', exact: true }).click()
  await page.getByRole('dialog').waitFor()
  await inspect('sign-in modal')
  await page.getByRole('button', { name: 'Close authentication' }).click()
  await page.goto('https://flukewheel.github.io/#/recent')
  await page.locator('main.browse-page').first().waitFor()
  await inspect('recent catalogue')
  await page.getByRole('link', { name: /^Discover / }).first().click()
  await page.locator('main.viewer-shell iframe').waitFor()
  await inspect('viewer')
} finally { await browser.close() }
