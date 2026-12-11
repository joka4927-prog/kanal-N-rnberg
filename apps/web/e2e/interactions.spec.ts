import { expect, test } from '@playwright/test'
import { SHOW_AI_IMAGE_LABEL } from '../src/lib/aiImageMap'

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
    // the blockage holds the water back: backed up before it, dry behind it
    await expect(diagram.locator('[data-part="2"]')).toHaveAttribute('data-water-state', 'backed')
    await expect(diagram.locator('[data-part="5"]')).toHaveAttribute('data-water-state', 'dry')
    await page.keyboard.press('Enter')
    await expect(third).toHaveAttribute('aria-pressed', 'false')
    await expect(explanation).toContainText('Wählen Sie eine Nummer')
    await expect(diagram.locator('[data-water-state="flowing"]')).toHaveCount(5)
  })

  test('cleaning lab: cause, tool and progress work with keyboard and button', async ({ page }) => {
    await page.goto('/')
    const lab = page.locator('[data-lab]')
    const range = lab.getByRole('slider', { name: 'Werkzeug durch das Rohr ziehen' })
    await expect(lab.getByRole('heading', { level: 3 })).toHaveText(/Fett und Sand: Hochdruckspülung/)

    await range.focus()
    await page.keyboard.press('Home')
    await expect(range).toHaveAttribute('aria-valuetext', /verstopft/)
    await page.keyboard.press('End')
    await expect(range).toHaveAttribute('aria-valuetext', /Rohr frei/)
    const button = lab.getByRole('button')
    await expect(button).toHaveText('Noch einmal verstopfen')

    // another cause starts over with its own tool and links to the matching service page
    // (click the visible card like a visitor; the radio input itself is visually hidden)
    await lab.getByText('Wurzeln und Kalk', { exact: true }).click()
    await expect(lab.getByRole('radio', { name: /Wurzeln und Kalk/ })).toBeChecked()
    await expect(lab.getByRole('heading', { level: 3 })).toHaveText(/Wurzeln und Kalk: Fräse/)
    await expect(button).toHaveText('Rohr jetzt reinigen')
    await expect(lab.getByRole('link', { name: /Kanalinspektion mit der Kamera/ })).toHaveAttribute('href', '/leistungen/kanalinspektion/')

    await button.click()
    await expect(lab.getByRole('status')).toHaveText(/Rohr frei/, { timeout: 8000 })
    await expect(range).toHaveValue('100')
  })

  test('water in the house drawing stops by itself and runs again while the visitor uses it', async ({ page }) => {
    await page.goto('/')
    const drawing = page.locator('[data-diagram]')
    const endless = () =>
      page.evaluate(
        () => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations === Infinity).length,
      )
    const running = () => drawing.evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length)
    await expect(drawing).toBeInViewport()
    expect(await endless()).toBe(0)
    await expect.poll(running, { timeout: 8000 }).toBe(0)
    await drawing.getByRole('button').first().focus()
    await expect.poll(endless).toBeGreaterThan(0)
  })

  test('without motion preference nothing moves', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(await page.evaluate(() => document.getAnimations().filter((a) => a.effect?.getTiming().iterations === Infinity).length)).toBe(0)
    await context.close()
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
    await expect(section.locator('blockquote')).toHaveCount(4)
    await expect(section).toContainText('4,8 von 5 Sternen')
    await expect(section).toContainText('4 geprüfte Kundenbewertungen')
    await expect(section.locator('figure').filter({ hasText: 'Test C.' }).getByRole('img', { name: '4 von 5 Sternen' })).toBeVisible()
    // example cards are a preview-only design aid and must never reach production
    await expect(section).not.toHaveAttribute('data-reviews-example')
    await expect(section).not.toContainText('Beispiel')
    await expect(section).not.toContainText('Ungeprüfte Testbewertung')
    await expect(section).toContainText('Hinweis zur Echtheit')
  })

  test('reviews slide with the arrows and the keyboard and stop at both ends', async ({ page }) => {
    await page.goto('/')
    const section = page.locator('[data-reviews]')
    const rail = section.getByRole('region', { name: /Kundenbewertungen/ })
    const back = section.getByRole('button', { name: 'Vorherige Bewertung' })
    const next = section.getByRole('button', { name: 'Nächste Bewertung' })
    const last = section.locator('figcaption').last()

    // the whole row is on screen, so the last card can only be missing sideways
    await rail.scrollIntoViewIfNeeded()
    await expect(section.locator('figcaption').first()).toBeInViewport()
    await expect(back).toHaveAttribute('aria-disabled', 'true')
    await expect(next).toHaveAttribute('aria-disabled', 'false')
    await expect(last).not.toBeInViewport()

    await next.click()
    await expect(back).toHaveAttribute('aria-disabled', 'false')
    // the same row also scrolls with the keyboard
    await rail.focus()
    await expect(async () => {
      await page.keyboard.press('ArrowRight')
      await expect(next).toHaveAttribute('aria-disabled', 'true', { timeout: 400 })
    }).toPass()
    await expect(last).toBeInViewport()
  })

  test('homepage order: help first, then reviews, places and reasons; reading matter later, the request closes the page', async ({
    page,
  }) => {
    await page.goto('/')
    const order = [
      'highlights',
      'services',
      'ablauf',
      'reviews',
      'umgebung',
      'callband',
      'why',
      'stadtteile',
      'lab',
      'nuernberg-vor-ort',
      'articles',
      'faq',
      'contact',
    ]
    const found = await page.locator('main').evaluate((main) => {
      const at = (selector: string) => main.querySelector(selector)?.getBoundingClientRect().top ?? null
      return {
        highlights: at('[data-highlights]'),
        services: at('#services-heading'),
        ablauf: at('#ablauf'),
        reviews: at('[data-reviews]'),
        callband: at('section[aria-label*="Wir helfen Ihnen weiter"]'),
        why: at('#why-heading'),
        umgebung: at('[data-area-preview]'),
        stadtteile: at('#stadtteile'),
        lab: at('[data-lab]'),
        'nuernberg-vor-ort': at('#nuernberg-vor-ort'),
        articles: at('#articles-heading'),
        faq: at('#faq-heading'),
        contact: at('#contact-heading'),
      }
    })
    expect(Object.entries(found).filter(([, top]) => top === null)).toEqual([])
    expect(
      Object.entries(found)
        .sort((a, b) => a[1]! - b[1]!)
        .map(([name]) => name),
    ).toEqual(order)
    await expect(page.locator('[data-highlights]').getByRole('heading', { level: 3 })).toHaveText([
      'Modernes Equipment',
      'Erfahrene Monteure',
      '24/7 persönlicher Service',
    ])
    // the call band in the middle jumps to the form on the same page
    await page
      .getByRole('region', { name: /Wir helfen Ihnen weiter/ })
      .getByRole('link', { name: 'Rückruf anfordern' })
      .click()
    await expect(page).toHaveURL(/\/#rueckruf$/)
    await expect(page.locator('#rueckruf')).toBeInViewport()
  })

  test('town page: choosing a case shows how we help and leads to the service', async ({ page }) => {
    await page.goto('/rohrreinigung-fuerth/')
    const finder = page.locator('[data-case-finder]')
    await expect(finder.getByRole('heading', { level: 2 })).toHaveText('Womit wir Ihnen in Fürth helfen')
    const answer = finder.getByText('Ausbauen müssen wir die Toilette nur selten.')
    await expect(answer).toBeHidden()
    await finder.locator('summary', { hasText: 'Toilette verstopft' }).first().click()
    await expect(answer).toBeVisible()
    // opening another case of the same column closes the first one
    await finder.locator('summary', { hasText: 'Rohrreinigung Kosten' }).click()
    await expect(answer).toBeHidden()
    await finder.getByRole('link', { name: 'Wovon der Preis abhängt' }).click()
    await expect(page).toHaveURL(/\/rohrreinigung-fuerth\/#kosten$/)
    await expect(page.locator('#kosten')).toBeInViewport()
    await finder.locator('summary', { hasText: 'Toilette verstopft' }).first().click()
    await finder.getByRole('link', { name: 'WC-Verstopfung im Detail' }).click()
    await expect(page).toHaveURL(/\/leistungen\/wc-verstopfung\/$/)
  })

  test('Nürnberg stories: each card leads to its own article with sources', async ({ page }) => {
    await page.goto('/')
    const stories = page.locator('[data-local-story]')
    await expect(stories).toHaveCount(2)
    const history = stories.filter({ hasText: 'Die Nürnberger Kanalisation' })
    await expect(history.getByRole('img')).toHaveAttribute('alt', /Nürnberg/)
    // the whole card is clickable, also the button below the text
    const position = await history.getByText('Weiterlesen').evaluate((button) => {
      const [inner, card] = [button.getBoundingClientRect(), button.closest('article')!.getBoundingClientRect()]
      return { x: inner.x - card.x + inner.width / 2, y: inner.y - card.y + inner.height / 2 }
    })
    await history.click({ position })
    await expect(page).toHaveURL(/\/ratgeber\/nuernberger-kanalisation-geschichte\/$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Die Nürnberger Kanalisation: von 1874 bis heute')
    await expect(page.getByRole('link', { name: /Jahresbericht 2025/ })).toHaveAttribute('href', /^https:\/\/www\.nuernberg\.de\//)
  })

  test('article: table, no prices but the way to ask us, questions with answers, bold links to our services', async ({ page }) => {
    await page.goto('/ratgeber/was-kostet-eine-professionelle-rohrreinigung/')
    const table = page.getByRole('table', { name: 'Was den Preis einer Rohrreinigung bestimmt' })
    await expect(table.getByRole('columnheader')).toHaveText(['Punkt', 'Weniger Aufwand', 'Mehr Aufwand'])
    await expect(table.getByRole('row', { name: /^Technik/ })).toContainText('Hochdruck, Fräse oder Kamera')
    // owner, 2026-12-04: no market prices, readers ask us for the price
    await expect(page.locator('main')).not.toContainText(/ADAC|\d Euro(?! im Jahr)/)
    await expect(page.locator('.prose-content').getByRole('link', { name: 'fordern Sie einen Rückruf an' })).toHaveAttribute(
      'href',
      '/kontakt/#rueckruf',
    )
    const answer = page.getByText('Den Preis erfahren Sie in beiden Fällen vorher.')
    await expect(answer).toBeHidden()
    await page.locator('summary', { hasText: 'Ist eine Rohrreinigung am Wochenende teurer?' }).click()
    await expect(answer).toBeVisible()
    const link = page.locator('.prose-content').getByRole('link', { name: 'Hochdruckspülung' })
    await expect(link).toHaveCSS('font-weight', '700')
    await expect(link).toHaveCSS('text-decoration-line', 'underline')
    await expect(link).toHaveAttribute('href', '/leistungen/hochdruckspuelung/')
    // the table of contents also leads to the questions
    await page.getByRole('navigation', { name: 'Inhalt' }).getByRole('link', { name: 'Häufige Fragen' }).click()
    await expect(page).toHaveURL(/#haeufige-fragen$/)
  })

  test('articles show the contact card at the side: phone, request, place and e-mail', async ({ page }) => {
    await page.goto('/ratgeber/abfluss-kanal-verstopft-nuernberg/')
    const card = page.getByRole('complementary', { name: 'Kontakt' }).locator('[data-contact-card]')
    await expect(card.getByRole('link', { name: /Jetzt anrufen/ })).toHaveAttribute('href', /^tel:\+49/)
    // Nürnberg shows the company office (confirmed in the fixtures) with a map link
    await expect(card.locator('[data-office-address]')).toContainText('Testweg 3')
    await expect(card.locator('[data-office-address]')).toHaveAttribute(
      'href',
      /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=Testweg/,
    )
    // name, address and phone also in the footer
    await expect(page.locator('footer [data-office-address]')).toHaveText(/Testweg 3, 99999 Nürnberg/)
    await expect(card.getByRole('link', { name: /@/ })).toHaveAttribute('href', /^mailto:/)
    // it stays in view while reading
    await page.getByRole('heading', { name: /^Fall 3/ }).scrollIntoViewIfNeeded()
    await expect(card.getByRole('link', { name: /Jetzt anrufen/ })).toBeInViewport()
    // articles have no form of their own, so the button opens the one on the contact page
    await card.getByRole('link', { name: 'Anfrage senden' }).click()
    await expect(page).toHaveURL(/\/kontakt\/#rueckruf$/)
    await expect(page.locator('#rueckruf')).toBeInViewport()
  })

  test('article contents stand beside the text, stay in view and mark the section being read', async ({ page }) => {
    await page.goto('/ratgeber/abfluss-kanal-verstopft-nuernberg/')
    const toc = page.getByRole('navigation', { name: 'Inhalt' })
    const text = page.locator('.prose-content').first()
    const card = page.locator('[data-contact-card]')
    const left = async (locator: typeof toc) => (await locator.boundingBox())!.x
    // large screen: contents, text, contact card from left to right
    expect(await left(toc)).toBeLessThan(await left(text))
    expect(await left(text)).toBeLessThan(await left(card))
    await expect(toc.locator('[aria-current]')).toHaveCount(0)

    const entry = toc.getByRole('link', { name: /^Fall 3/ })
    await entry.click()
    await expect(page.getByRole('heading', { name: /^Fall 3/ })).toBeInViewport()
    await expect(entry).toBeInViewport()
    await expect(entry).toHaveAttribute('aria-current', 'true')
    await expect(toc.locator('[aria-current]')).toHaveCount(1)
    // back at the top nothing is marked any more
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await expect(toc.locator('[aria-current]')).toHaveCount(0)

    // small laptop: no room for three columns, so the contents move above the contact card
    await page.setViewportSize({ width: 1100, height: 800 })
    expect(await left(toc)).toBe(await left(card))
    expect((await toc.boundingBox())!.y).toBeLessThan((await card.boundingBox())!.y)
    expect(await left(text)).toBeLessThan(await left(toc))
  })

  test('homepage previews selected towns; the area directory shows the full list with a map', async ({ page }) => {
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
    // link texts contain only the phrase, not the distance next to it
    for (const text of await page.locator('[data-nearby-cities] a').allInnerTexts())
      expect(text).toMatch(/^Rohrreinigung \p{Lu}[\p{L}. ]+$/u)
    await expect(page.getByRole('link', { name: /Alle Einsatzgebiete rund um Nürnberg/ })).toBeVisible()
  })

  test('footer links every published town on each page, Nürnberg first, then by population', async ({ page }) => {
    for (const path of ['/', '/rohrreinigung-zirndorf/', '/ratgeber/']) {
      await page.goto(path)
      const areas = page.getByRole('contentinfo').getByRole('navigation', { name: 'Unsere Einsatzgebiete für Rohr- und Kanalreinigung' })
      await expect(areas.getByRole('heading')).toHaveText('Unsere Einsatzgebiete für Rohr- und Kanalreinigung')
      const links = areas.locator('[data-footer-areas] a')
      // fixture: only confirmed towns with a published page; the heading names the service, the links
      // only the place (owner 2026-12-10: no „Rohrreinigung {Ort}“ on every page)
      await expect(links, path).toHaveText(['Nürnberg', 'Fürth', 'Erlangen', 'Zirndorf'])
      expect(await links.evaluateAll((els) => els.map((e) => e.getAttribute('href')))).toEqual([
        '/',
        '/rohrreinigung-fuerth/',
        '/rohrreinigung-erlangen/',
        '/rohrreinigung-zirndorf/',
      ])
    }
    // The fixture has no confirmed emergency service, so it must not be advertised anywhere.
    await expect(page.locator('a[href="/notdienst/"]')).toHaveCount(0)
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

  test('Über uns: the AI team image follows the label switch; only confirmed evidence is shown', async ({ page }) => {
    await page.goto('/ueber-uns/')
    const team = page.locator('#team')
    // no real team photo in the fixture: the AI symbol image stays ("Symbolbild" in its alt text); the visible
    // label follows SHOW_AI_IMAGE_LABEL (owner 2026-12-11: off everywhere)
    await expect(team.getByRole('img', { name: /^Symbolbild/ })).toBeVisible()
    if (SHOW_AI_IMAGE_LABEL) await expect(team.locator('[data-ai-label]')).toHaveText('KI-generiertes Symbolbild')
    else await expect(team.locator('[data-ai-label]')).toHaveCount(0)
    await expect(team.locator('[data-team-photo="real"]')).toHaveCount(0)

    // evidence: the confirmed machine photo and qualification, never an unconfirmed, expired or AI item
    const machines = page.locator('[data-proof="technik-fotos"]')
    await expect(machines.getByRole('heading', { name: 'Fahrzeuge und Geräte im Einsatz' })).toBeVisible()
    await expect(machines.locator('[data-proof-item]')).toHaveText([/Testgerät für Kamerabefahrungen/])
    await expect(machines.getByRole('img', { name: 'Testfoto eines Geräts' })).toHaveCount(1)
    const documents = page.locator('[data-proof="nachweise"]')
    await expect(documents.locator('[data-proof-item]')).toHaveCount(1)
    await expect(documents).toContainText('Testnachweis Sachkunde (Testdaten)')
    await expect(documents).toContainText('Ausgestellt von: Testkammer')
    await expect(documents).toContainText('Gültig bis: 31. Dezember 2099')
    for (const hidden of ['Unbestätigter Testnachweis', 'Abgelaufenes Testzertifikat', 'KI-Testbild'])
      await expect(page.getByText(hidden)).toHaveCount(0)
  })

  test('footer lists the legal pages and names the copyright holder', async ({ page }) => {
    await page.goto('/')
    const footer = page.getByRole('contentinfo')
    const legal = footer.getByRole('navigation', { name: 'Rechtliches' })
    expect(await legal.getByRole('link').allInnerTexts()).toEqual(['Impressum', 'Datenschutz', 'AGB'])
    await expect(footer).toContainText(`© ${new Date().getFullYear()} Testagentur Limited (Testdaten) – All Rights Reserved`)
    await footer.getByRole('button', { name: 'Datenschutz-Einstellungen' }).click()
    await expect(page.getByRole('dialog', { name: 'Datenschutz-Einstellungen' })).toBeVisible()
    await page.keyboard.press('Escape')
    await legal.getByRole('link', { name: 'AGB' }).click()
    await expect(page).toHaveURL('/agb/')
    await expect(page.locator('h1')).toHaveText('Allgemeine Geschäftsbedingungen')
  })

  test('service links name the place people search for and never compete with a town page', async ({ page }) => {
    await page.goto('/rohrreinigung-fuerth/')
    const footer = page.getByRole('contentinfo')
    await expect(footer.getByRole('link', { name: 'Kanalreinigung Nürnberg' })).toHaveAttribute('href', '/leistungen/kanalreinigung/')
    await expect(footer.getByRole('link', { name: 'Rohrreinigung im Detail' })).toHaveAttribute('href', '/leistungen/rohrreinigung/')
    const cards = page.locator('#leistungen')
    // Rohrreinigung is the town page itself: plain heading, the link goes to the shared explanation.
    await expect(cards.getByRole('heading', { name: 'Rohrreinigung in Fürth', exact: true })).toBeVisible()
    await expect(cards.getByRole('link', { name: 'Rohrreinigung im Detail' })).toHaveAttribute('href', '/leistungen/rohrreinigung/')
    await expect(cards.getByRole('link', { name: /^Rohrreinigung (in )?Fürth$/ })).toHaveCount(0)
    // Every other published service has its own page for Fürth (owner, 2026-12-07): the link text is that
    // page's H1 and leads there – one phrase, one URL. The fixture keeps the Notdienst unconfirmed.
    const servicePages = [
      ['Abflussreinigung Fürth', '/abflussreinigung-fuerth/'],
      ['Kanalreinigung Fürth', '/kanalreinigung-fuerth/'],
      ['Hochdruckspülung Fürth', '/hochdruckspuelung-fuerth/'],
      ['Kanalinspektion Fürth', '/kanalinspektion-fuerth/'],
      ['Rohrsanierung Fürth', '/rohrsanierung-fuerth/'],
      ['WC-Verstopfung Fürth', '/wc-verstopfung-fuerth/'],
      ['Rohrwartung Fürth', '/rohrwartung-fuerth/'],
    ] as const
    await expect(cards.getByRole('link', { name: /Fürth/ })).toHaveText(servicePages.map(([name]) => name))
    for (const [name, href] of servicePages) await expect(cards.getByRole('link', { name, exact: true })).toHaveAttribute('href', href)
  })

  test('contact card: confirmed office address with map link, otherwise the service area', async ({ page }) => {
    await page.goto('/rohrreinigung-fuerth/')
    const card = page.locator('#verfuegbarkeit [data-contact-card]')
    await expect(card).toContainText('Kontakt Fürth')
    await expect(card.getByRole('link', { name: /Jetzt anrufen/ })).toHaveAttribute('href', 'tel:+499110000000')
    const address = card.getByRole('link', { name: /Teststraße 1, 99999 Fürth/ })
    await expect(address).toHaveAttribute('href', /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=Teststra/)
    await card.getByRole('link', { name: 'Anfrage senden' }).click()
    await expect(page).toHaveURL(/#rueckruf$/)
    await expect(page.locator('form[data-lead-form]')).toBeInViewport()

    // an unconfirmed address never reaches the live page, not even in the HTML
    const response = await page.goto('/rohrreinigung-erlangen/')
    expect(await response!.text()).not.toContain('Ungeprüfte Teststraße')
    await expect(card.locator('[data-branch-address]')).toHaveCount(0)
    await expect(card.locator('[data-service-area]')).toHaveText(/Im Einsatz in Erlangen und allen/)
    await expect(card).not.toContainText('Vorschau')
  })

  test('contact card e-mail: the place’s own address, the company address on company pages', async ({ page }) => {
    const mail = (scope: string) => page.locator(`${scope} [data-contact-card] a[href^="mailto:"]`)
    await page.goto('/rohrreinigung-fuerth/')
    await expect(mail('#verfuegbarkeit')).toHaveAttribute('href', 'mailto:fuerth@example.org')
    await expect(mail('#verfuegbarkeit')).toContainText('fuerth@example.org')
    // a town without its own address shows the company address
    await page.goto('/rohrreinigung-erlangen/')
    await expect(mail('#verfuegbarkeit')).toHaveAttribute('href', 'mailto:kontakt@example.org')
    // the homepage is the Nürnberg page
    await page.goto('/')
    for (const link of await mail('main').all()) await expect(link).toHaveAttribute('href', 'mailto:nuernberg@example.org')
    await expect(mail('main')).not.toHaveCount(0)
    // company pages keep the company address, also on their Nürnberg card
    await page.goto('/kontakt/')
    await expect(mail('main')).toHaveAttribute('href', 'mailto:kontakt@example.org')
    await expect(page.locator('main a[href="mailto:nuernberg@example.org"]')).toHaveCount(0)
  })

  test('footer: a town’s pages add its own address and e-mail; the company block stays on every page', async ({ page }) => {
    const footer = page.getByRole('contentinfo')
    const company = async () => {
      await expect(footer.locator('[data-office-address]')).toHaveText(/Testweg 3, 99999 Nürnberg/)
      await expect(footer.locator('[data-office-address]')).toHaveAttribute(
        'href',
        /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=Testweg/,
      )
      await expect(footer.locator('a[href="tel:+499110000000"]')).toHaveCount(1)
      await expect(footer.locator('a[href="mailto:kontakt@example.org"]')).toHaveCount(1)
    }
    for (const path of ['/rohrreinigung-fuerth/', '/kanalreinigung-fuerth/']) {
      await page.goto(path)
      const town = footer.locator('[data-footer-town]')
      await expect(town.locator('[data-footer-place]')).toHaveText('Kontakt Fürth')
      await expect(town.getByRole('link', { name: 'Teststraße 1, 99999 Fürth' })).toHaveAttribute(
        'href',
        /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=Teststra/,
      )
      await expect(town.locator('a[href^="mailto:"]')).toHaveAttribute('href', 'mailto:fuerth@example.org')
      await expect(footer.locator('[data-footer-company]')).toHaveText('Zentrale Nürnberg')
      await company()
    }
    // Erlangen has neither a confirmed branch nor an own address: only the company block
    await page.goto('/rohrreinigung-erlangen/')
    await expect(footer.locator('[data-footer-town]')).toHaveCount(0)
    await expect(footer.locator('[data-footer-company]')).toHaveCount(0)
    await company()
    // homepage (Nürnberg) and company pages: the company block as before, without headings
    for (const path of ['/', '/kontakt/']) {
      await page.goto(path)
      await expect(footer.locator('[data-footer-town]')).toHaveCount(0)
      await expect(footer.locator('[data-footer-company]')).toHaveCount(0)
      await company()
    }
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
