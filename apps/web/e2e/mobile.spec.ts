import { expect, test } from '@playwright/test'

test('9 · mobile navigation is usable', async ({ page }) => {
  await page.goto('/')
  const toggle = page.locator('[data-menu-toggle]')
  await expect(toggle).toBeVisible()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByRole('navigation', { name: 'Mobile Navigation' })).toBeHidden()

  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  const menu = page.getByRole('navigation', { name: 'Mobile Navigation' })
  await expect(menu).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(toggle).toBeFocused()

  await toggle.click()
  await menu.getByRole('link', { name: 'Einsatzgebiete' }).click()
  await expect(page).toHaveURL('/einsatzgebiete/')
  await expect(page.locator('h1')).toHaveText('Einsatzgebiete: Rohrreinigung rund um Nürnberg')
})

test('mobile call bar and no horizontal overflow', { tag: '@smoke' }, async ({ page }) => {
  for (const path of ['/', '/rohrreinigung-fuerth/', '/ratgeber/', '/kontakt/']) {
    await page.goto(path)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow, path).toBeLessThanOrEqual(0)
  }
  const bar = page.locator('[data-mobile-call-bar]')
  await expect(bar).toBeVisible()
  await expect(bar.getByRole('link', { name: 'Anrufen' })).toHaveAttribute('href', 'tel:+499110000000')
  const box = await bar.getByRole('link', { name: 'Anrufen' }).boundingBox()
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(44)
})

test('wide article tables become labelled blocks on phones instead of being cut off', async ({ page }) => {
  await page.goto('/ratgeber/abwasserrohr-defekt-erkennen/')
  const table = page.getByRole('table', { name: /Anzeichen, mögliche Ursache/ })
  const row = table.getByRole('row', { name: /Ratten am oder im Haus/ })
  await expect(row.getByText('Wie eilig?')).toBeVisible()
  const box = (await table.boundingBox())!
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width)
  for (const cell of await row.getByRole('cell').all()) {
    const c = (await cell.boundingBox())!
    expect(c.x + c.width).toBeLessThanOrEqual(box.x + box.width + 1)
  }
})

test('long German words on the legal pages fit on small phones', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  for (const path of ['/agb/', '/datenschutz/', '/impressum/']) {
    await page.goto(path)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow, path).toBeLessThanOrEqual(0)
    const title = await page.locator('h1').evaluate((el) => el.scrollWidth - el.clientWidth)
    expect(title, `title of ${path}`).toBeLessThanOrEqual(0)
  }
})

test('article contents stand above the text on phones', async ({ page }) => {
  await page.goto('/ratgeber/abfluss-kanal-verstopft-nuernberg/')
  const toc = (await page.getByRole('navigation', { name: 'Inhalt' }).boundingBox())!
  const text = (await page.locator('.prose-content').first().boundingBox())!
  expect(toc.y + toc.height).toBeLessThanOrEqual(text.y)
  expect(toc.x + toc.width).toBeLessThanOrEqual(page.viewportSize()!.width)
})
