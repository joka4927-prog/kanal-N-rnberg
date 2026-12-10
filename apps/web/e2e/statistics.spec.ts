import { expect, test, type Page, type Request } from '@playwright/test'

/**
 * Consent-based phone-click counter (prepared 2026-12-10, OFF on the live site). The fixture build sets
 * PUBLIC_CALL_TRACKING_URL to an intercepted URL, so these tests see exactly what a browser would send.
 */
const ENDPOINT = '**/__mock-lead-api/v1/events/call-click'

async function recordClicks(page: Page): Promise<Request[]> {
  const sent: Request[] = []
  await page.route(ENDPOINT, (route) => {
    sent.push(route.request())
    return route.fulfill({ status: 204 })
  })
  // Keep the browser on the page: the tel: link would otherwise hand over to a phone app.
  await page.addInitScript(() =>
    document.addEventListener('click', (event) => {
      if ((event.target as Element | null)?.closest?.('a[href^="tel:"]')) event.preventDefault()
    }),
  )
  return sent
}

async function allowStatistics(page: Page) {
  await page.getByRole('contentinfo').getByRole('button', { name: 'Datenschutz-Einstellungen' }).click()
  const dialog = page.getByRole('dialog', { name: 'Datenschutz-Einstellungen' })
  await expect(dialog.getByText('Statistik', { exact: true })).toBeVisible()
  await expect(dialog).toContainText('ohne Cookie und ohne Kennung')
  await dialog.getByRole('checkbox', { name: 'Statistik' }).check({ force: true })
  await dialog.getByRole('button', { name: 'Auswahl speichern' }).click()
  await expect(dialog).toBeHidden()
}

test.describe('phone-click counter', () => {
  test('sends nothing without consent and no Web Analytics script at all', async ({ page }) => {
    const sent = await recordClicks(page)
    const beacon: string[] = []
    page.on('request', (request) => {
      if (request.url().includes('cloudflareinsights')) beacon.push(request.url())
    })
    await page.goto('/')
    await page.locator('[data-site-topbar] a[href^="tel:"]').click()
    await page.locator('main a[href^="tel:"]').first().click()
    await page.waitForTimeout(300)
    expect(sent).toHaveLength(0)
    expect(beacon).toEqual([])
    expect(await page.locator('script[data-statistics-beacon]').count()).toBe(0)
  })

  test('after consent one click sends only the page path and the place of the link', async ({ page }) => {
    const sent = await recordClicks(page)
    await page.goto('/rohrreinigung-fuerth/')
    await allowStatistics(page)

    await page.locator('[data-site-topbar] a[href^="tel:"]').click()
    await expect.poll(() => sent.length).toBe(1)
    const request = sent[0] as Request
    expect(request.method()).toBe('POST')
    expect(JSON.parse(request.postData() ?? '')).toEqual({ path: '/rohrreinigung-fuerth/', placement: 'header' })
    expect(request.headers()['cookie']).toBeUndefined()

    await page.locator('[data-contact-card] a[href^="tel:"]').first().click()
    await expect.poll(() => sent.length).toBe(2)
    expect(JSON.parse(sent[1]?.postData() ?? '')).toEqual({ path: '/rohrreinigung-fuerth/', placement: 'contact-card' })

    // The choice is kept on the next page and can be withdrawn.
    await page.goto('/kontakt/')
    await page.getByRole('contentinfo').getByRole('button', { name: 'Datenschutz-Einstellungen' }).click()
    const dialog = page.getByRole('dialog', { name: 'Datenschutz-Einstellungen' })
    await expect(dialog.getByRole('checkbox', { name: 'Statistik' })).toBeChecked()
    await dialog.getByRole('checkbox', { name: 'Statistik' }).uncheck({ force: true })
    await dialog.getByRole('button', { name: 'Auswahl speichern' }).click()
    await page.locator('[data-site-topbar] a[href^="tel:"]').click()
    await page.waitForTimeout(300)
    expect(sent).toHaveLength(2)
  })

  test('the mobile call bar is counted as such', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    const sent = await recordClicks(page)
    await page.goto('/')
    await allowStatistics(page)
    await page.locator('[data-mobile-call-bar] a[href^="tel:"]').click()
    await expect.poll(() => sent.length).toBe(1)
    expect(JSON.parse(sent[0]?.postData() ?? '')).toEqual({ path: '/', placement: 'call-bar' })
  })
})
