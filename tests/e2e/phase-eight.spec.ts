import { expect, test } from '@playwright/test'
import { showMobileMenu } from './mobileMenu'

test('skip link focuses the current route without changing the hash route', async ({ page }) => {
  for (const route of ['/#/', '/#/viewer/20000000-0000-4000-8000-000000000115']) {
    await page.goto(route)
    if (route.includes('/viewer/')) await expect(page.locator('.viewer-shell')).toBeVisible()
    else await expect(page.locator('.welcome-section')).toBeVisible()
    const main = page.locator('main#main-content:visible')
    await expect(main).toBeVisible()
    const skip = page.getByRole('link', { name: 'Skip to main content' })
    await skip.focus()
    await page.keyboard.press('Enter')
    await expect(main).toBeFocused()
    expect(new URL(page.url()).hash).toBe(route.slice(1))
  }
})

test('a viewer route loads the external site without an extra step', async ({ page }) => {
  const externalRequests: string[] = []
  await page.route('https://rainmirage.neocities.org/**', async (route) => {
    externalRequests.push(route.request().url())
    await route.fulfill({ status: 200, contentType: 'text/html', body: '<h1>External site</h1>' })
  })
  await page.goto('/#/viewer/20000000-0000-4000-8000-000000000115')
  await expect(page.frameLocator('iframe').getByRole('heading', { name: 'External site' })).toBeVisible()
  expect(externalRequests.length).toBeGreaterThan(0)
  await expect(page.getByText(/before you visit|loading it here will connect/i)).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Load this website' })).toHaveCount(0)
})

test('account entry offers sign-up and Google sign-in without an age checkbox', async ({ page }) => {
  await page.goto('/#/')
  await page.locator('.auth-invitation').getByRole('button', { name: 'Log in / Sign up' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toHaveAttribute('aria-modal', 'true')
  await expect(dialog.getByRole('button', { name: 'Sign in with Google' })).toBeEnabled()
  await dialog.getByRole('button', { name: 'Create an account' }).click()
  await expect(dialog.getByRole('heading', { name: 'Create your account' })).toBeVisible()
  await expect(dialog.getByRole('checkbox')).toHaveCount(0)
  await expect(dialog.getByRole('button', { name: 'Sign up', exact: true })).toBeEnabled()
  await expect(dialog.getByRole('button', { name: 'Sign in with Google' })).toBeEnabled()
})

test('For you starts Google OAuth directly and its button matches the login corner radius', async ({ page }) => {
  const handoffs: string[] = []
  await page.goto('/#/')
  const returnUrl = page.url()
  await page.route('**/auth/v1/authorize**', async (route) => {
    handoffs.push(route.request().url())
    await route.fulfill({ status: 302, headers: { location: returnUrl } })
  })
  const invitation = page.locator('.auth-invitation')
  const google = invitation.getByRole('button', { name: 'Sign in with Google' })
  const login = invitation.getByRole('button', { name: 'Log in / Sign up' })
  expect(await google.evaluate((button) => getComputedStyle(button).borderRadius)).toBe(await login.evaluate((button) => getComputedStyle(button).borderRadius))
  await google.click()
  await expect.poll(() => handoffs.length).toBe(1)
  await expect(page).toHaveURL(returnUrl)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(new URL(handoffs[0]).searchParams.get('provider')).toBe('google')
})

test('pizza fallback labels use bold Arial and varied positions', async ({ page }) => {
  await page.route(/\/thumbnails\//, (route) => route.abort())
  await page.goto('/#/')
  const cards = page.locator('.card-carousel .website-card')
  await cards.first().scrollIntoViewIfNeeded()
  const labels = cards.locator('.website-card__pizza-label')
  await expect(labels.first()).toHaveText("no thumbnail, so pizza :')")
  const styles = await labels.first().evaluate((label) => {
    const style = getComputedStyle(label)
    return { family: style.fontFamily, weight: style.fontWeight, color: style.color }
  })
  expect(styles.family).toMatch(/^Arial/)
  expect(styles.weight).toBe('700')
  expect(styles.color).toMatch(/^rgb\(/)
  await expect(cards.first().locator('.website-card__art img')).toHaveAttribute('src', /\/pizza-fallback\/\d{2}\.jpg$/)
  const bottomRight = cards.locator('.website-card__pizza-label--bottom-right').first()
  await expect(bottomRight).toBeVisible()
  const labelBounds = (await bottomRight.boundingBox())!
  const actionBounds = (await bottomRight.locator('xpath=ancestor::article').locator('.card-link').boundingBox())!
  expect(labelBounds.y).toBeGreaterThan(actionBounds.y + actionBounds.height)
})

test('category tabs keep their font while glowing in opposite colours on hover', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile', 'Mouse hover is a desktop interaction.')
  await page.goto('/#/')
  const categories = page.locator('.category-card')
  const first = categories.first()
  const second = categories.nth(1)
  const original = await first.evaluate((card) => ({ background: getComputedStyle(card).backgroundColor, font: getComputedStyle(card).fontFamily }))
  await first.hover()
  expect(await first.evaluate((card) => getComputedStyle(card).fontFamily)).toBe(original.font)
  await expect.poll(() => first.evaluate((card) => getComputedStyle(card).backgroundColor)).not.toBe(original.background)
  const hovered = await first.evaluate((card) => ({
    background: getComputedStyle(card).backgroundColor,
    shadow: getComputedStyle(card).boxShadow,
    copy: getComputedStyle(card.querySelector('small')!).color,
  }))
  expect(hovered.shadow).not.toBe('none')
  expect(hovered.copy).toBe('rgb(11, 9, 8)')
  await second.hover()
  expect(await second.evaluate((card) => getComputedStyle(card).fontFamily)).toBe(original.font)
  expect(await second.evaluate((card) => getComputedStyle(card).backgroundColor)).not.toBe(hovered.background)
})

test('footer name cycles through every supplied font while the intro stays unchanged', async ({ page }) => {
  await page.goto('/#/')
  const name = page.locator('.site-footer__name')
  await expect(name).toHaveText('Shaun Schwegler')
  await expect(page.getByRole('link', { name: 'Shaun Schwegler' })).toHaveAttribute('href', 'https://shaunschwegler.github.io/')
  const credit = page.locator('.site-footer__credit')
  const copyright = page.locator('.site-footer__copyright')
  await expect(copyright).toHaveText('© Flukewheel, 2027')
  const creditBox = await credit.boundingBox()
  const copyrightBox = await copyright.boundingBox()
  expect(creditBox && copyrightBox).toBeTruthy()
  expect(copyrightBox!.y).toBeGreaterThan(creditBox!.y + creditBox!.height)
  expect(Math.abs((copyrightBox!.x + copyrightBox!.width / 2) - (creditBox!.x + creditBox!.width / 2))).toBeLessThan(2)
  await expect(page.locator('.welcome-section__serendipity')).toHaveCount(0)
  await expect(page.locator('.welcome-section__copy p').first()).toContainText('experience with serendipity, tailored to you')
  const samples = await name.evaluate(async (element) => {
    const by = element.closest('.site-footer')!.querySelector('.site-footer__by')!
    const link = element.closest('a')!
    const families = new Map<string, { gap: number; width: number }>()
    const started = performance.now()
    while (families.size < 6 && performance.now() - started < 12_000) {
      const family = getComputedStyle(element).fontFamily.split(',')[0].replaceAll('"', '')
      const byBounds = by.getBoundingClientRect()
      const linkBounds = link.getBoundingClientRect()
      families.set(family, { gap: linkBounds.left - byBounds.right, width: linkBounds.width })
      await new Promise((resolve) => setTimeout(resolve, 20))
    }
    return [...families]
  })
  const seen = samples.map(([family]) => family)
  expect(seen).toEqual(expect.arrayContaining([
    'Footer Bitcount', 'Footer Hibur', 'Footer Mouse Memoirs',
    'Footer Playfair', 'Footer Rock Salt', 'Footer Special Elite',
  ]))
  const gaps = samples.map(([, dimensions]) => dimensions.gap)
  const widths = samples.map(([, dimensions]) => dimensions.width)
  expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThan(1)
  expect(Math.max(...widths) - Math.min(...widths)).toBeGreaterThan(20)
})

test('home Spin the Wheel callout sits between welcome and recent and opens a discovery', async ({ page }, testInfo) => {
  await page.route('**/functions/v1/bump-website', async (route) => {
    const requestId = route.request().postDataJSON().request_id as string
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
      request_id: requestId,
      selection_id: '30000000-0000-4000-8000-000000000001',
      website: {
        id: '20000000-0000-4000-8000-000000000115',
        title: 'Rain Mirage', description: 'An independent Neocities website.',
        original_url: 'https://rainmirage.neocities.org/', thumbnail_url: null,
        category_ids: [], delivery_mode: 'inline',
      },
      exclusions_relaxed: false,
    }) })
  })
  await page.goto('/#/')
  const welcome = page.locator('.welcome-section')
  const spin = page.getByRole('region', { name: 'Spin the Wheel!' })
  const recent = page.getByRole('region', { name: 'Recently added' })
  await expect(spin).toBeVisible()
  await expect(spin.getByText('Tap the wheel and be a frontiersman. Just do it you f**king wuss.')).toBeVisible()
  await expect(welcome.getByText('the web never got smaller or less interesting, we just became held down by the Commerce of Things.')).toBeVisible()
  const positions = await Promise.all([welcome, spin, recent].map(async (section) => (await section.boundingBox())!.y))
  expect(positions).toEqual([...positions].sort((a, b) => a - b))
  const homeLayout = await page.evaluate(() => {
    const nav = document.querySelector('.topbar')!.getBoundingClientRect()
    const image = document.querySelector('.welcome-section__image')!.getBoundingClientRect()
    const sections = [...document.querySelectorAll('.discovery-home > section')].map((section) => section.getBoundingClientRect())
    const paragraphs = document.querySelectorAll('.welcome-section__copy p')
    return {
      gaps: [image.top - (nav.top === 0 ? nav.bottom : 0), ...sections.slice(1).map((section, index) => section.top - sections[index].bottom)],
      fonts: [...paragraphs].map((paragraph) => getComputedStyle(paragraph).fontFamily),
    }
  })
  expect(homeLayout.gaps).toHaveLength(5)
  expect(Math.max(...homeLayout.gaps) - Math.min(...homeLayout.gaps)).toBeLessThan(1)
  expect(homeLayout.fonts).toEqual(['"Space Mono Local", monospace', '"Space Mono Local", monospace'])
  const colors = await spin.evaluate((section) => ({
    background: getComputedStyle(section).backgroundColor,
    copy: getComputedStyle(section.querySelector('.spin-section__copy')!).backgroundColor,
    heading: getComputedStyle(section.querySelector('h2')!).color,
    headingBlend: getComputedStyle(section.querySelector('h2')!).mixBlendMode,
    arrowBlend: getComputedStyle(section.querySelector('.spin-section__arrow')!).mixBlendMode,
    highlight: getComputedStyle(section.querySelector('.spin-section__copy p span')!).backgroundColor,
    highlightText: getComputedStyle(section.querySelector('.spin-section__copy p span')!).color,
    detailFont: getComputedStyle(section.querySelector('.spin-section__copy p')!).fontFamily,
    detailWeight: getComputedStyle(section.querySelector('.spin-section__copy p')!).fontWeight,
    welcomeFont: getComputedStyle(document.querySelector('.welcome-section__copy p')!).fontFamily,
    headingSize: Number.parseFloat(getComputedStyle(section.querySelector('h2')!).fontSize),
  }))
  expect(colors.background).toBe('rgb(0, 0, 0)')
  expect(colors.copy).toBe('rgba(0, 0, 0, 0)')
  expect(colors.heading).toBe('rgb(255, 255, 255)')
  expect(colors.headingBlend).toBe('difference')
  expect(colors.arrowBlend).toBe('difference')
  expect(colors.highlight).toBe('rgb(255, 255, 255)')
  expect(colors.highlightText).toBe('rgb(0, 0, 0)')
  expect(colors.detailFont).toContain('Space Mono Local')
  expect(colors.detailWeight).toBe('700')
  expect(colors.welcomeFont).toBe(colors.detailFont)
  expect(colors.headingSize).toBeGreaterThan(38)
  await expect(spin.locator('canvas.spin-section__sea')).toBeVisible()
  await expect(spin.locator('.spin-section__arrow')).toBeVisible()
  const largeWheel = spin.getByRole('button', { name: 'Spin the Wheel' })
  await expect(largeWheel).not.toHaveAttribute('title')
  const motion = await spin.evaluate((section) => ({
    arrow: getComputedStyle(section.querySelector('.spin-section__arrow')!).animationDuration,
    clock: getComputedStyle(section.closest('.app-shell')!).animationDuration,
    wheel: getComputedStyle(section.querySelector('.wheel-button')!).animationName,
    icon: getComputedStyle(section.querySelector('.wheel-button__icon')!).animationName,
    clockCount: section.closest('.app-shell')!.getAnimations().length,
    radius: getComputedStyle(section.querySelector('.wheel-button')!).borderRadius,
    transform: getComputedStyle(section.querySelector('.wheel-button')!).transform,
  }))
  expect(motion).toEqual({ arrow: '4s', clock: '1.5s', wheel: 'none', icon: 'none', clockCount: 1, radius: '50%', transform: 'none' })
  const palette = await largeWheel.evaluate((button) => {
    const icon = button.querySelector('.wheel-button__icon')!
    const clock = button.closest('.app-shell')!.getAnimations()[0]
    clock.pause()
    return Array.from({ length: 12 }, (_, step) => {
      clock.currentTime = step * 125 + 2
      return [
        getComputedStyle(button).backgroundColor,
        getComputedStyle(icon).filter,
        getComputedStyle(button).boxShadow,
        getComputedStyle(document.querySelector('.site-footer__name')!).fontFamily,
      ]
    })
  })
  const wheelColors = [
    'rgb(255, 234, 0)', 'rgb(0, 240, 84)', 'rgb(0, 217, 255)', 'rgb(255, 61, 154)',
  ]
  expect(palette.map(([background]) => background)).toEqual([...wheelColors, ...wheelColors, ...wheelColors])
  expect(new Set(palette.map(([, filter]) => filter)).size).toBe(4)
  expect(new Set(palette.map(([, , shadow]) => shadow)).size).toBe(4)
  expect(palette.every(([, , shadow]) => shadow !== 'none')).toBe(true)
  expect(palette.map(([, , , font]) => font)).toEqual([
    ...['Bitcount', 'Hibur', 'Mouse Memoirs', 'Playfair', 'Rock Salt', 'Special Elite'],
    ...['Bitcount', 'Hibur', 'Mouse Memoirs', 'Playfair', 'Rock Salt', 'Special Elite'],
  ].map((font) => `"Footer ${font}", monospace`))
  if (testInfo.project.name === 'chromium') {
    await largeWheel.hover()
    expect(await largeWheel.evaluate((button) => getComputedStyle(button).backgroundColor)).toBe(wheelColors[3])
    await page.mouse.move(0, 0)
  }
  await page.addStyleTag({ content: '.spin-section__arrow, .app-shell { animation: none !important; }' })
  const [sectionBox, textBox, arrowBox, wheelBox] = await Promise.all([
    spin, spin.locator('.spin-section__copy'), spin.locator('.spin-section__arrow'), largeWheel,
  ].map(async (element) => (await element.boundingBox())!))
  const left = textBox.x - sectionBox.x
  const right = sectionBox.x + sectionBox.width - wheelBox.x - wheelBox.width
  expect(Math.abs(left - right)).toBeLessThan(1)
  expect(textBox.y).toBeGreaterThanOrEqual(sectionBox.y)
  expect(textBox.y + textBox.height).toBeLessThanOrEqual(sectionBox.y + sectionBox.height)
  expect(arrowBox.x).toBeGreaterThanOrEqual(textBox.x + textBox.width)
  expect(wheelBox.x).toBeGreaterThanOrEqual(arrowBox.x + arrowBox.width)
  expect(Math.abs((arrowBox.x - textBox.x - textBox.width) - (wheelBox.x - arrowBox.x - arrowBox.width))).toBeLessThan(1)
  await expect(largeWheel.locator('img')).toHaveAttribute('src', /icon\.png$/)
  expect((await largeWheel.boundingBox())!.width).toBeGreaterThan((await page.getByRole('button', { name: 'Wheel', exact: true }).boundingBox())!.width * 1.4)
  const icon = largeWheel.locator('img')
  const before = await icon.getAttribute('style')
  await page.waitForTimeout(250)
  expect(await icon.getAttribute('style')).not.toBe(before)
  await largeWheel.click()
  await expect(page).toHaveURL(/#\/viewer\/[0-9a-f-]{36}$/i)
  await expect(page.locator('.viewer-shell iframe')).toHaveAttribute('aria-label', 'Rain Mirage website')
  await expect(page.locator('.viewer-shell iframe')).not.toHaveAttribute('title')
})

test('welcome headline types, pauses, erases, and keeps its cursor', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile')
  await page.clock.install()
  await page.goto('/#/')
  const heading = page.locator('#welcome-heading')
  await expect(heading).toBeVisible()
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000))
  await page.clock.runFor(2000)
  await expect(heading).toHaveText('internet as an art.')
  await page.clock.runFor(2500)
  expect((await heading.textContent() ?? '').length).toBeLessThan('internet as an art.'.length)
  await page.clock.runFor(1200)
  await expect(heading).toHaveAttribute('aria-label', 'internet as exploration.')
  await page.clock.runFor(2500)
  await expect(heading).toHaveText('internet as exploration.')
  expect(await heading.evaluate((element) => getComputedStyle(element, '::after').width)).not.toBe('0px')
})

test('the Spin section makes the Wheel grow across twelve anger stages', async ({ page }) => {
  await page.goto('/#/')
  const spin = page.locator('.spin-section')
  const wheel = spin.getByRole('button', { name: 'Spin the Wheel' })
  const reactions: { scale: number; red: string; hold: number; center: number }[] = []

  for (let level = 1; level <= 12; level++) {
    if (level === 1) await spin.click({ position: { x: 28, y: 28 } })
    else await spin.dispatchEvent('click')
    await expect(wheel).toHaveAttribute('data-anger-level', String(level))
    await expect(wheel).toHaveAttribute('data-anger-reacting', 'true')
    await expect.poll(() => wheel.evaluate((button) => button.getAnimations().some((animation) => animation.id === 'wheel-anger-shake'))).toBe(true)
    reactions.push(await wheel.evaluate((button) => {
      const shake = button.getAnimations().find((animation) => animation.id === 'wheel-anger-shake')!
      const red = button.querySelector('.wheel-button__anger')!.getAnimations().find((animation) => animation.id === 'wheel-anger-red')!
      const shakeFrames = (shake.effect as KeyframeEffect).getKeyframes()
      const redFrames = (red.effect as KeyframeEffect).getKeyframes()
      const duration = Number(red.effect!.getTiming().duration)
      const peak = shakeFrames.reduce((largest, frame) => Number(String(frame.transform).match(/scale\(([^)]+)\)/)?.[1] ?? 1) > Number(String(largest.transform).match(/scale\(([^)]+)\)/)?.[1] ?? 1) ? frame : largest)
      return {
        scale: Math.max(...shakeFrames.map((frame) => Number(String(frame.transform).match(/scale\(([^)]+)\)/)?.[1] ?? 1))),
        red: String(redFrames[1].backgroundColor),
        hold: (Number(redFrames[2].offset) - Number(redFrames[1].offset)) * duration,
        center: button.offsetLeft + button.offsetWidth / 2 + Number(String(peak.transform).match(/translate\(([^p]+)px/)?.[1] ?? 0),
      }
    }))
    if (level === 1) await spin.click({ position: { x: 28, y: 28 } })
    else await spin.dispatchEvent('click')
    await expect(wheel).toHaveAttribute('data-anger-level', String(level))
    if (level === 2) {
      await wheel.evaluate((button) => {
        const animations = [button.getAnimations().find((animation) => animation.id === 'wheel-anger-shake')!, button.querySelector('.wheel-button__anger')!.getAnimations().find((animation) => animation.id === 'wheel-anger-red')!]
        for (const animation of animations) { animation.pause(); animation.currentTime = Number(animation.effect!.getTiming().duration) - 100 }
      })
      await spin.dispatchEvent('click')
      await expect(wheel).toHaveAttribute('data-anger-level', '2')
    }
    await wheel.evaluate((button) => {
      button.getAnimations().find((animation) => animation.id === 'wheel-anger-shake')!.finish()
      button.querySelector('.wheel-button__anger')!.getAnimations().find((animation) => animation.id === 'wheel-anger-red')!.finish()
    })
    await expect(wheel).not.toHaveAttribute('data-anger-reacting')
  }

  expect(reactions.map(({ scale }) => scale)).toEqual([...reactions.map(({ scale }) => scale)].sort((a, b) => a - b))
  expect(new Set(reactions.map(({ scale }) => scale)).size).toBe(12)
  const redLevels = reactions.map(({ red }) => Number(red.match(/\d+/)?.[0]))
  expect(redLevels).toEqual([...redLevels].sort((a, b) => b - a))
  expect(reactions.every(({ hold }) => Math.abs(hold - 1000) < 1)).toBe(true)
  const sectionWidth = await spin.evaluate((section) => section.clientWidth)
  const wheelWidth = await wheel.evaluate((button) => button.offsetWidth)
  expect(reactions[11].scale * wheelWidth).toBeCloseTo(sectionWidth, 0)
  expect(Math.abs(reactions[11].center - sectionWidth / 2)).toBeLessThan(30)
  expect(await wheel.locator('.wheel-button__anger').evaluate((overlay) => getComputedStyle(overlay).opacity)).toBe('0')
  await expect(wheel).toHaveAttribute('data-anger-level', '12')
  expect(await wheel.evaluate((button) => getComputedStyle(button).animationPlayState)).toBe('running')
  expect(await wheel.evaluate((button) => getComputedStyle(button).boxShadow)).not.toBe('none')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width)
})

test('submission and authentication dialogs trap focus and restore it on Escape', async ({ page }) => {
  await page.goto('/#/')

  const add = page.getByRole('button', { name: 'Add a website' })
  await showMobileMenu(page)
  await add.click()
  const submission = page.getByRole('dialog', { name: 'Suggest a website' })
  const closeSubmission = submission.getByRole('button', { name: 'Close website submission' })
  await expect(closeSubmission).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(submission.getByRole('button', { name: 'Send suggestion' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(submission).toHaveCount(0)
  await expect(add).toBeFocused()

  const login = page.getByRole('button', { name: 'Log in', exact: true })
  await showMobileMenu(page)
  await login.click()
  const auth = page.getByRole('dialog', { name: 'Log in to flukewheel' })
  const closeAuth = auth.getByRole('button', { name: 'Close authentication' })
  await expect(closeAuth).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(auth.getByRole('button', { name: 'Forgot password?' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(auth).toHaveCount(0)
  await expect(login).toBeFocused()
})

test('a rate-limited Wheel shows a useful error and can retry', async ({ page }) => {
  let attempts = 0
  await page.route('**/functions/v1/bump-website', async (route) => {
    attempts += 1
    if (attempts === 1) {
      await route.fulfill({
        status: 429,
        contentType: 'application/json',
        headers: { 'Retry-After': '60' },
        body: JSON.stringify({ code: 'RATE_LIMITED', request_id: crypto.randomUUID() }),
      })
    } else await route.continue()
  })
  await page.goto('/#/')
  await page.getByRole('button', { name: 'Wheel', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('Please try again in a minute.')
  await page.getByRole('button', { name: 'Wheel', exact: true }).click()
  await expect(page).toHaveURL(/#\/viewer\/[0-9a-f-]{36}$/i)
  expect(attempts).toBe(2)
})

test('narrow layout and reduced motion keep controls usable', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/')
  await page.getByRole('heading', { name: 'Recently added' }).waitFor()
  await expect(page.locator('#welcome-heading')).toHaveText('internet as an art.')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  const spin = page.locator('.spin-section')
  const reducedMotion = await spin.evaluate((section) => ({
    arrow: getComputedStyle(section.querySelector('.spin-section__arrow')!).animationIterationCount,
    wheel: getComputedStyle(section.querySelector('.wheel-button')!).animationIterationCount,
    icon: getComputedStyle(section.querySelector('.wheel-button__icon')!).animationIterationCount,
  }))
  expect(reducedMotion).toEqual({ arrow: '1', wheel: '1', icon: '1' })
  const wheel = page.getByRole('button', { name: 'Wheel', exact: true })
  const icon = wheel.locator('img')
  const before = await icon.evaluate((element) => getComputedStyle(element).transform)
  await page.waitForTimeout(120)
  expect(await icon.evaluate((element) => getComputedStyle(element).transform)).toBe(before)

  await spin.focus()
  await page.keyboard.press('Enter')
  await expect(spin.getByRole('button', { name: 'Spin the Wheel' })).toHaveAttribute('data-anger-level', '1')

  await showMobileMenu(page)
  await page.getByRole('button', { name: 'Log in', exact: true }).click()
  const email = page.getByRole('dialog', { name: 'Log in to flukewheel' }).getByRole('textbox', { name: 'Email address' })
  await email.focus()
  expect(await email.evaluate((element) => getComputedStyle(element).outlineWidth)).toBe('3px')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

test('mobile navigation stays on one bottom row and the interest menu closes over the viewer', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile')
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/#/')
  const nav = page.locator('.topbar')
  const navBounds = await nav.boundingBox()
  expect(navBounds).not.toBeNull()
  expect(Math.abs(navBounds!.y + navBounds!.height - 640)).toBeLessThan(2)
  await expect(page.getByRole('link', { name: 'flukewheel home' })).toBeHidden()
  const controls = [
    page.getByRole('button', { name: 'Wheel', exact: true }),
    page.getByRole('button', { name: 'Love this website' }),
    page.getByRole('button', { name: 'Bookmark this website' }),
    page.getByRole('button', { name: 'More options' }),
  ]
  const positions = await Promise.all(controls.map(async (control) => {
    await expect(control).toBeVisible()
    return (await control.boundingBox())!.x
  }))
  expect(positions).toEqual([...positions].sort((a, b) => a - b))
  for (const control of controls) expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(48)
  await expect(page.locator('.topbar button')).toHaveCount(4)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)

  await page.goto('/#/viewer/20000000-0000-4000-8000-000000000115')
  await page.locator('.viewer-shell iframe').waitFor()
  await controls[3].click()
  await expect(page.getByRole('button', { name: 'Add a website' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Copy link' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Open original website' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Dislike this website' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Log in', exact: true })).toBeVisible()
  await page.mouse.click(319, 100)
  await expect(page.locator('.mobile-menu__panel')).toHaveCount(0)
  await controls[3].click()
  await page.getByRole('button', { name: 'Discovery interest' }).click()
  const panel = page.locator('.interest-selector__panel')
  await expect(panel.locator('.interest-selector__grid .interest-option')).toHaveCount(20)
  const columns = await panel.locator('.interest-selector__grid').evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(' ').length)
  expect(columns).toBe(3)
  const panelBounds = await panel.boundingBox()
  expect(panelBounds!.y + panelBounds!.height).toBeLessThan(navBounds!.y)
  await page.mouse.click(319, 100)
  await expect(panel).toHaveCount(0)
  await expect(page.locator('.mobile-menu__panel')).toHaveCount(0)
})
