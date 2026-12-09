import { expect, test } from '@playwright/test'

/**
 * Critical journeys on the fixture build (see fixtures/scenario.ts):
 * Fürth, Erlangen, Zirndorf approved; Schwabach in review; Lauf draft;
 * emergency service unconfirmed; last blog post in review.
 */

test.describe('homepage and navigation', () => {
  test('1 · homepage loads with SEO essentials', { tag: '@smoke' }, async ({ page }) => {
    const response = await page.goto('/')
    expect(response?.status()).toBe(200)
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('h1')).toHaveText('Rohrreinigung in Nürnberg und Umgebung')
    await expect(page).toHaveTitle(/Rohrreinigung Nürnberg/)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /^index, follow/)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'http://127.0.0.1:8790/')
    await expect(page.locator('[data-preview-banner]')).toHaveCount(0)
    const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents()
    const data = jsonLd.map((j) => JSON.parse(j))
    // the fixtures confirm the company office → LocalBusiness subtype with the postal address
    expect(data.map((d) => d['@type'])).toEqual(expect.arrayContaining(['WebSite', 'HomeAndConstructionBusiness']))
    expect(data.find((d) => d['@type'] === 'HomeAndConstructionBusiness')).toMatchObject({
      telephone: '+499110000000',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Testweg 3',
        postalCode: '99999',
        addressLocality: 'Nürnberg',
        addressCountry: 'DE',
      },
    })
  })

  test('2 · main navigation reaches every section', { tag: '@smoke' }, async ({ page }) => {
    await page.goto('/')
    const nav = page.getByRole('navigation', { name: 'Hauptnavigation' })
    for (const [label, path, heading] of [
      ['Leistungen', '/leistungen/', /Rohr-, Abfluss- und Kanalreinigung/],
      ['Einsatzgebiete', '/einsatzgebiete/', /^\s*Einsatzgebiete: Rohrreinigung rund um Nürnberg/],
      ['Ratgeber', '/ratgeber/', /Ratgeber/],
      ['Kontakt', '/kontakt/', /.+/],
    ] as const) {
      await nav.getByRole('link', { name: label, exact: true }).click()
      await expect(page).toHaveURL(path)
      await expect(page.locator('h1')).toHaveText(heading)
      await expect(nav.getByRole('link', { name: label, exact: true })).toHaveAttribute('aria-current', 'page')
    }
  })
})

test.describe('city landing pages', () => {
  for (const [slug, name] of [
    ['fuerth', 'Fürth'],
    ['erlangen', 'Erlangen'],
  ] as const) {
    test(`3/4 · ${name} landing page renders from structured content`, { tag: '@smoke' }, async ({ page }) => {
      const response = await page.goto(`/rohrreinigung-${slug}/`)
      expect(response?.status()).toBe(200)
      await expect(page.locator('h1')).toHaveText(`Rohrreinigung ${name}`)
      await expect(page).toHaveTitle(new RegExp(name))
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `http://127.0.0.1:8790/rohrreinigung-${slug}/`)
      await expect(page.getByRole('navigation', { name: 'Brotkrümelnavigation' })).toContainText('Einsatzgebiete')
      await expect(page.getByRole('heading', { name: `Häufige Fragen zur Rohrreinigung in ${name}` })).toBeVisible()
      await expect(page.locator('#rueckruf input[name="location"]')).toHaveValue(name)
      const types = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((j) => JSON.parse(j)['@type'])
      expect(types).toEqual(expect.arrayContaining(['BreadcrumbList', 'Service']))
    })
  }

  test(
    '3c · service page of a town: reached from the town page, own H1, breadcrumb and sitemap entry',
    { tag: '@smoke' },
    async ({ page, request }) => {
      await page.goto('/rohrreinigung-fuerth/')
      await page.locator('#leistungen').getByRole('link', { name: 'Kanalreinigung Fürth', exact: true }).click()
      await expect(page).toHaveURL('/kanalreinigung-fuerth/')
      await expect(page.locator('h1')).toHaveText('Kanalreinigung Fürth')
      await expect(page).toHaveTitle(/^Kanalreinigung Fürth – /)
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /^index, follow/)
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'http://127.0.0.1:8790/kanalreinigung-fuerth/')
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /^Kanalreinigung in Fürth/)
      const crumbs = page.getByRole('navigation', { name: 'Brotkrümelnavigation' })
      await expect(crumbs.getByRole('link')).toHaveText(['Startseite', 'Einsatzgebiete', 'Fürth'])
      const jsonLd = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((j) => JSON.parse(j))
      const trail = jsonLd.find((j) => j['@type'] === 'BreadcrumbList')
      expect(trail.itemListElement.map((i: { name: string }) => i.name)).toEqual([
        'Startseite',
        'Einsatzgebiete',
        'Fürth',
        'Kanalreinigung',
      ])
      expect(jsonLd.find((j) => j['@type'] === 'Service')).toMatchObject({ name: 'Kanalreinigung Fürth', areaServed: { name: 'Fürth' } })
      await expect(page.locator('#rueckruf input[name="location"]')).toHaveValue('Fürth')
      await expect(page.getByRole('link', { name: 'Rohrreinigung Fürth', exact: true }).first()).toHaveAttribute(
        'href',
        '/rohrreinigung-fuerth/',
      )

      const sitemap = await (await request.get('/sitemap.xml')).text()
      expect(sitemap).toContain('/kanalreinigung-fuerth/')
      expect(sitemap).not.toContain('/kanalreinigung-schwabach/')
      expect((await page.goto('/kanalreinigung-schwabach/'))?.status()).toBe(404)
    },
  )

  test('5 · nearby-city links are generated and work', async ({ page }) => {
    await page.goto('/rohrreinigung-fuerth/')
    const links = page.locator('[data-nearby-cities] a')
    const count = await links.count()
    expect(count).toBeGreaterThan(0)
    expect(count).toBeLessThanOrEqual(4)
    const hrefs = await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')))
    expect(hrefs).not.toContain('/rohrreinigung-fuerth/')
    expect(hrefs).not.toContain('/rohrreinigung-schwabach/')
    for (const href of hrefs) expect((await page.request.get(href!)).status()).toBe(200)
    await links.filter({ hasText: 'Rohrreinigung Zirndorf' }).click()
    await expect(page).toHaveURL('/rohrreinigung-zirndorf/')
    await expect(page.locator('h1')).toHaveText('Rohrreinigung Zirndorf')
  })
})

test.describe('blog', () => {
  test('6 · listing and article render with table of contents', async ({ page }) => {
    await page.goto('/ratgeber/')
    const cards = page.locator('[data-post-list] article')
    expect(await cards.count()).toBeGreaterThan(0)
    await cards.first().locator('h2 a').click()
    await expect(page).toHaveURL(/\/ratgeber\/[a-z0-9-]+\/$/)
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('article time').first()).toBeVisible()
    const toc = page.getByRole('navigation', { name: 'Inhalt' }).last()
    const firstEntry = toc.locator('a').first()
    const target = await firstEntry.getAttribute('href')
    expect(target).toMatch(/^#/)
    await expect(page.locator(target!)).toHaveCount(1)
    const types = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((j) => JSON.parse(j)['@type'])
    expect(types).toContain('BlogPosting')
  })

  test('6b · category filter narrows the list', async ({ page }) => {
    await page.goto('/ratgeber/')
    const buttons = page.locator('[data-filter]')
    if ((await buttons.count()) < 3) test.skip(true, 'fewer than two categories in fixtures')
    await buttons.nth(1).click()
    await expect(buttons.nth(1)).toHaveAttribute('aria-pressed', 'true')
    const visible = await page.locator('[data-post]:not([hidden])').count()
    const total = await page.locator('[data-post]').count()
    expect(visible).toBeLessThan(total)
  })
})

test.describe('routing and publication rules', () => {
  test('7 · nonexistent city route returns 404', async ({ page }) => {
    const response = await page.goto('/rohrreinigung-gibt-es-nicht/')
    expect(response?.status()).toBe(404)
    await expect(page.locator('h1')).toContainText('Diese Seite gibt es nicht')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow')
  })

  test('10 · draft and unapproved content is excluded from production routing', { tag: '@smoke' }, async ({ page, request }) => {
    for (const path of ['/rohrreinigung-schwabach/', '/rohrreinigung-lauf-an-der-pegnitz/', '/notdienst/', '/rohrreinigung-nuernberg/']) {
      const response = await page.goto(path)
      expect(response?.status(), path).toBe(404)
    }
    const sitemap = await (await request.get('/sitemap.xml')).text()
    expect(sitemap).toContain('/rohrreinigung-fuerth/')
    expect(sitemap).not.toContain('schwabach')
    expect(sitemap).not.toContain('lauf-an-der-pegnitz')
    expect(sitemap).not.toContain('/notdienst/')
    await page.goto('/einsatzgebiete/')
    await expect(page.locator('a[href="/rohrreinigung-schwabach/"]')).toHaveCount(0)
  })

  test('CMS redirects and old town URLs are served as permanent redirects', { tag: '@smoke' }, async ({ request }) => {
    // CMS redirect (fixture) and the legacy scheme /einsatzgebiete/{town}/ → /rohrreinigung-{town}/
    for (const path of ['/fuerth/', '/fuerth', '/einsatzgebiete/fuerth/', '/einsatzgebiete/fuerth']) {
      const response = await request.get(path, { maxRedirects: 0 })
      expect(response.status(), path).toBe(301)
      expect(response.headers().location, path).toMatch(/\/rohrreinigung-fuerth\/$/)
    }
    expect((await request.get('/einsatzgebiete/')).status()).toBe(200)
  })

  test('robots.txt allows crawling in production and references the sitemap', { tag: '@smoke' }, async ({ request }) => {
    const robots = await (await request.get('/robots.txt')).text()
    expect(robots).toContain('Allow: /')
    expect(robots).toContain('Sitemap: http://127.0.0.1:8790/sitemap.xml')
  })
})

test.describe('contact form', () => {
  test('8 · client-side validation, server errors and success state', { tag: '@smoke' }, async ({ page }) => {
    let calls = 0
    await page.route('**/__mock-lead-api/v1/leads', async (route) => {
      calls++
      const body = route.request().postDataJSON() as Record<string, unknown>
      if (body.name === 'Fehlerfall') {
        await route.fulfill({
          status: 422,
          contentType: 'application/json',
          body: JSON.stringify({
            ok: false,
            error: 'validation_failed',
            message: 'Bitte prüfen Sie die markierten Felder.',
            fieldErrors: { location: ['Bitte nennen Sie Ort oder Postleitzahl des Einsatzortes.'] },
          }),
        })
        return
      }
      expect(body).toMatchObject({ phone: '0911 123456', service: 'rohrreinigung', privacyAccepted: true, website: '' })
      expect(typeof body.idempotencyKey).toBe('string')
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true, leadId: 'test-1', status: 'accepted', mode: 'production' }),
      })
    })

    await page.goto('/kontakt/')
    const form = page.locator('form[data-lead-form]')
    await form.getByRole('button', { name: 'Rückruf anfordern' }).click()
    await expect(form.locator('[data-error-for="name"]')).toBeVisible()
    await expect(form.locator('[data-error-for="phone"]')).toBeVisible()
    await expect(form.locator('[data-error-for="privacyAccepted"]')).toBeVisible()
    await expect(form.locator('input[name="name"]')).toHaveAttribute('aria-invalid', 'true')
    await expect(form.locator('input[name="name"]')).toBeFocused()
    expect(calls).toBe(0)

    await form.locator('input[name="name"]').fill('Fehlerfall')
    await form.locator('input[name="phone"]').fill('0911 123456')
    await form.locator('input[name="location"]').fill('Fürth')
    await form.locator('select[name="service"]').selectOption('rohrreinigung')
    await form.locator('input[name="privacyAccepted"]').check()
    await form.getByRole('button', { name: 'Rückruf anfordern' }).click()
    await expect(form.locator('[data-form-error]')).toContainText('Bitte prüfen Sie')
    await expect(form.locator('[data-form-success]')).toBeHidden()

    await form.locator('input[name="name"]').fill('Erika Muster')
    await form.getByRole('button', { name: 'Rückruf anfordern' }).click()
    await expect(form.locator('[data-form-success]')).toBeVisible()
    await expect(form.locator('[data-form-success]')).toContainText('Ihre Anfrage ist eingegangen')
    expect(calls).toBe(2)
  })

  test('8b · no success message when the API is unreachable', { tag: '@smoke' }, async ({ page }) => {
    await page.route('**/__mock-lead-api/v1/leads', (route) => route.abort('connectionrefused'))
    await page.goto('/kontakt/')
    const form = page.locator('form[data-lead-form]')
    await form.locator('input[name="name"]').fill('Erika Muster')
    await form.locator('input[name="phone"]').fill('0911 123456')
    await form.locator('input[name="location"]').fill('90762')
    await form.locator('select[name="service"]').selectOption('kanalinspektion')
    await form.locator('input[name="privacyAccepted"]').check()
    await form.getByRole('button', { name: 'Rückruf anfordern' }).click()
    await expect(form.locator('[data-form-error]')).toContainText('Keine Verbindung')
    await expect(form.locator('[data-form-success]')).toBeHidden()
  })
})
