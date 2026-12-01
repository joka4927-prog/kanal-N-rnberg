import { expect, test } from '@playwright/test'

test.describe('interactive sections', () => {
  test('drainage diagram explains each point and is keyboard operable', async ({ page }) => {
    await page.goto('/')
    const diagram = page.locator('[data-diagram]')
    const explanation = diagram.locator('[data-diagram-text]')
    await expect(explanation).toContainText('Wählen Sie eine Nummer')
    const third = diagram.locator('button[data-step="3"]')
    await third.focus()
    await page.keyboard.press('Enter')
    await expect(third).toHaveAttribute('aria-pressed', 'true')
    await expect(explanation).toContainText('mehrere Abflüsse')
    await expect(diagram.locator('[data-part="3"]')).toHaveClass(/is-active/)
    await page.keyboard.press('Enter')
    await expect(third).toHaveAttribute('aria-pressed', 'false')
    await expect(explanation).toContainText('Wählen Sie eine Nummer')
  })

  test('city page has an in-page navigation that jumps to sections', async ({ page }) => {
    await page.goto('/rohrreinigung-fuerth/')
    const nav = page.getByRole('navigation', { name: 'Auf dieser Seite' })
    await expect(nav).toBeVisible()
    await nav.getByRole('link', { name: 'Häufige Fragen' }).click()
    await expect(page).toHaveURL(/#fragen$/)
    await expect(page.locator('#fragen h2')).toBeInViewport()
    await expect(nav.getByRole('link', { name: 'Häufige Fragen' })).toHaveAttribute('aria-current', 'true')
  })

  test('directory filter narrows places and dims them on the map', async ({ page }) => {
    await page.goto('/einsatzgebiete/')
    const input = page.getByLabel('Ort oder Postleitzahl suchen')
    await input.fill('Fürth')
    await expect(page.locator('#ort-filter-status')).toHaveText('1 Ort gefunden.')
    await expect(page.locator('[data-directory-entry]:not([hidden])')).toHaveCount(1)
    expect(await page.locator('[data-city-dot].is-dimmed').count()).toBeGreaterThan(0)
    await input.fill('')
    await expect(page.locator('[data-city-dot].is-dimmed')).toHaveCount(0)
  })

  test('hovering a place highlights it on the map', async ({ page }) => {
    await page.goto('/einsatzgebiete/')
    const entry = page.locator('[data-directory-entry][data-city-id]').filter({ hasText: 'Rohrreinigung Erlangen' })
    const id = await entry.getAttribute('data-city-id')
    await entry.hover()
    await expect(page.locator(`[data-city-dot="${id}"]`)).toHaveClass(/is-active/)
  })

  test('callback form validates fields live and counts characters', async ({ page }) => {
    await page.goto('/kontakt/')
    const form = page.locator('form[data-lead-form]')
    const phone = form.locator('input[name="phone"]')
    await phone.fill('abc')
    await phone.blur()
    await expect(form.locator('[data-error-for="phone"]')).toBeVisible()
    await phone.fill('0911 123456')
    await expect(form.locator('[data-error-for="phone"]')).toBeHidden()
    await form.locator('textarea[name="message"]').fill('Abfluss in der Küche')
    await expect(form.locator('[data-char-count]')).toHaveText('20 / 2000 Zeichen')
  })
})

test.describe('new homepage sections', () => {
  test('"Warum" section renders three German rows with checklists', async ({ page }) => {
    await page.goto('/')
    const section = page.locator('section[aria-labelledby="why-heading"]')
    await expect(section.getByRole('heading', { level: 2 })).toHaveText('Warum Eigentümer in Nürnberg auf uns setzen')
    await expect(section.locator('article')).toHaveCount(3)
    await expect(section.getByText('Kamerainspektion (TV-Kamera)')).toBeVisible()
    // region row links only to generated city pages
    for (const href of await section
      .locator('ul[aria-label="Orte mit eigener Seite"] a')
      .evaluateAll((els) => els.map((e) => e.getAttribute('href')))) {
      expect((await page.request.get(href!)).status()).toBe(200)
    }
  })

  test('reviews show only verified, consented entries and a calculated summary', async ({ page }) => {
    await page.goto('/')
    const section = page.locator('[data-reviews]')
    await expect(section.getByRole('heading', { level: 2 })).toHaveText('Was Kundinnen und Kunden aus Nürnberg sagen')
    await expect(section.locator('blockquote')).toHaveCount(1)
    await expect(section).toContainText('5,0')
    await expect(section).toContainText('1 geprüfte Kundenbewertung')
    // example cards are a preview-only design aid and must never reach production
    await expect(section).not.toHaveAttribute('data-reviews-example')
    await expect(section).not.toContainText('Beispiel')
    await expect(section).not.toContainText('Ungeprüfte Testbewertung')
    await expect(section).toContainText('Hinweis zur Echtheit')
  })

  test('homepage previews selected towns; the full list lives only on the area directory', async ({ page }) => {
    await page.goto('/')
    const preview = page.locator('[data-area-preview]')
    // CMS selection in CMS order, limited to confirmed towns with a published page (fixture: Fürth, Erlangen, Zirndorf)
    expect(await preview.locator('ul a').evaluateAll((els) => els.map((e) => e.getAttribute('href')))).toEqual([
      '/rohrreinigung-fuerth/',
      '/rohrreinigung-erlangen/',
      '/rohrreinigung-zirndorf/',
    ])
    await expect(preview.locator('article').first()).toContainText('Einwohner')
    await expect(preview).toContainText('Sortiert nach Einwohnerzahl')
    await preview.getByRole('link', { name: /Alle .*Einsatzgebiete mit Karte/ }).click()
    await expect(page).toHaveURL(/\/einsatzgebiete\/$/)
    // geographic groups, no compass directions
    await expect(page.locator('[data-directory-group]').first()).toBeVisible()
    await expect(page.locator('main')).not.toContainText('Westlich von Nürnberg')
    // ordered by population, Nürnberg first (fixture: confirmed places only)
    await expect(page.locator('[data-directory-entry]')).toContainText([/Nürnberg/, /Fürth/, /Erlangen/, /Zirndorf/, /Oberasbach/, /Stein/])
    await expect(page.locator('main')).toContainText('Sortiert nach Einwohnerzahl')
    // town pages show a small nearby selection, not the whole region
    await page.goto('/rohrreinigung-erlangen/')
    const nearby = await page.locator('[data-nearby-cities] a').count()
    expect(nearby).toBeGreaterThan(0)
    expect(nearby).toBeLessThanOrEqual(6)
    await expect(page.getByRole('link', { name: /Alle Einsatzgebiete rund um Nürnberg/ })).toBeVisible()
  })

  test('"Stadtteile im Detail" is compact: collapsed Stadtteile, search opens the matching one', async ({ page }) => {
    await page.goto('/')
    const section = page.locator('#stadtteile')
    await expect(section.getByRole('heading', { level: 2 })).toHaveText('Rohrreinigung in Nürnberg – Stadtteile und Wohngebiete')
    await expect(section.locator('[data-district-group]')).toHaveCount(10)
    // all 87 names are in the HTML, but the groups start collapsed
    await expect(section.locator('[data-district]')).toHaveCount(87)
    await expect(section.locator('[data-district]:visible')).toHaveCount(0)
    await expect(section).toContainText('nach amtlicher Statistik')
    // a click on a Stadtteil opens it
    await section.getByText('Östliche Außenstadt', { exact: true }).click()
    await expect(section.locator('[data-district]:visible')).toHaveCount(8)
    await section.getByText('Östliche Außenstadt', { exact: true }).click()
    // search opens the group with the hit and restores the collapsed state afterwards
    await section.getByLabel('Bezirk suchen').fill('gostenhof')
    await expect(section.getByRole('status')).toHaveText('1 Treffer gefunden.')
    await expect(section.locator('[data-district]:visible')).toHaveText(['Gostenhof'])
    await expect(section.locator('[data-district-group]:visible summary')).toContainText('Altstadt und engere Innenstadt')
    await section.getByLabel('Bezirk suchen').fill('')
    await expect(section.locator('[data-district]:visible')).toHaveCount(0)
    // "Alle anzeigen" opens and closes everything
    await section.getByRole('button', { name: 'Alle 87 anzeigen' }).click()
    await expect(section.locator('[data-district]:visible')).toHaveCount(87)
    await section.getByRole('button', { name: 'Alle einklappen' }).click()
    await expect(section.locator('[data-district]:visible')).toHaveCount(0)
  })

  test('a town page lists its own Stadtteile in the in-page navigation', async ({ page }) => {
    await page.goto('/rohrreinigung-fuerth/')
    const section = page.locator('#stadtteile')
    await expect(section.getByRole('heading', { level: 2 })).toHaveText(/ von Fürth im Detail$/)
    expect(await section.locator('[data-district]').count()).toBeGreaterThan(3)
    await page.locator('[data-in-page-nav] a[href="#stadtteile"]').click()
    await expect(section).toBeInViewport()
  })
})
