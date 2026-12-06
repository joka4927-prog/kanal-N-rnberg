import { describe, expect, it } from 'vitest'
import type { City } from '@nsp/domain'
import { checkOutput, extractFacts, linkPhrase } from '../scripts/output-checks'
import { validateLeadForm } from '../src/features/leads/validate'
import { tableOfContents } from '../src/lib/headings'
import { layoutMap } from '../src/lib/mapLayout'
import { autoCleanPosition, cleaningStatus, LAB_FREE_FROM, waterState, type DrainSection } from '../src/lib/pipes'
import { railState } from '../src/lib/rail'

describe('lead form validation (client)', () => {
  const valid = {
    name: 'Erika Muster',
    phone: '0911 123456',
    email: '',
    location: 'Fürth',
    service: 'rohrreinigung',
    message: '',
    privacyAccepted: true,
  }

  it('accepts a valid form with optional fields empty', () => {
    expect(validateLeadForm(valid)).toEqual({})
  })

  it('reports every invalid field with German messages', () => {
    const errors = validateLeadForm({
      ...valid,
      name: 'E',
      phone: 'abc',
      email: 'x@',
      location: '',
      service: 'unbekannt',
      privacyAccepted: false,
    })
    expect(Object.keys(errors).sort()).toEqual(['email', 'location', 'name', 'phone', 'privacyAccepted', 'service'])
    expect(errors.phone).toMatch(/Telefonnummer/)
  })
})

describe('table of contents', () => {
  it('creates stable ids from H2/H3 headings', () => {
    const toc = tableOfContents([
      { _type: 'block', _key: 'a', style: 'h2', children: [{ text: 'Ursachen für Verstopfungen' }] },
      { _type: 'block', _key: 'b', style: 'normal', children: [{ text: 'Text' }] },
      { _type: 'block', _key: 'c', style: 'h3', children: [{ text: 'Fett & Öl' }] },
    ])
    expect(toc).toEqual([
      { id: 'ursachen-fuer-verstopfungen', text: 'Ursachen für Verstopfungen', level: 2 },
      { id: 'fett-und-oel', text: 'Fett & Öl', level: 3 },
    ])
  })
})

describe('schematic map layout', () => {
  const city = (id: string, lat: number, lng: number, isPrimary = false): City => ({
    id,
    name: id,
    slug: id,
    state: 'Bayern',
    postalCodes: [],
    postalCodesVerified: false,
    coverage: 'confirmed',
    rolloutPhase: 1,
    isPrimary,
    serviceIds: [],
    nearbyCityIds: [],
    districtLabel: 'Stadtteile',
    districtGroups: [],
    districtsStatistical: false,
    location: { lat, lng },
  })

  it('keeps labels on the same side at least 19px apart', () => {
    const entries = [
      { city: city('nuernberg', 49.4521, 11.0767, true), state: 'primary' as const },
      { city: city('oberasbach', 49.4223, 10.9666), state: 'page' as const },
      { city: city('stein', 49.4167, 11.0167), state: 'page' as const },
      { city: city('zirndorf', 49.4425, 10.9541), state: 'page' as const },
      { city: city('fuerth', 49.4771, 10.9887), state: 'page' as const },
    ]
    const map = layoutMap(entries, { height: 400 })
    const left = map.labels
      .filter((l) => l.anchor === 'end')
      .map((l) => l.y)
      .sort((a, b) => a - b)
    for (let i = 1; i < left.length; i++) expect(left[i]! - left[i - 1]!).toBeGreaterThanOrEqual(19)
    expect(map.rings.map((r) => r.km)).toEqual([10, 20, 40])
  })

  it('moves a long name to the left of its dot when it would run over the right edge', () => {
    const nuernberg = { city: city('nuernberg', 49.4521, 11.0767, true), state: 'primary' as const }
    const anchor = (name: string) =>
      layoutMap([nuernberg, { city: city(name, 49.28, 11.46), state: 'page' as const }], { height: 300, highlightId: name }).labels.find(
        (l) => l.point.city.id === name,
      )!.anchor
    expect(anchor('Neumarkt in der Oberpfalz')).toBe('end')
    expect(anchor('Feucht')).toBe('start')
  })

  it.each([300, 420, 560])('draws places at separate, geographically correct positions on a map %i px high', (height) => {
    const entries = [
      { city: city('nuernberg', 49.4521, 11.0767, true), state: 'primary' as const },
      { city: city('erlangen', 49.596, 11.004), state: 'page' as const },
      { city: city('fuerth', 49.4771, 10.9887), state: 'page' as const },
      { city: city('stein', 49.416, 11.015), state: 'page' as const },
    ]
    const map = layoutMap(entries, { height, highlightId: 'fuerth' })
    const at = (id: string) => map.points.find((p) => p.city.id === id)!
    // North is up, west is left
    expect(at('erlangen').y).toBeLessThan(at('fuerth').y)
    expect(at('fuerth').y).toBeLessThan(at('nuernberg').y)
    expect(at('nuernberg').y).toBeLessThan(at('stein').y)
    expect(at('fuerth').x).toBeLessThan(at('nuernberg').x)
    // The places use the available height instead of collapsing into one spot
    expect(at('stein').y - at('erlangen').y).toBeGreaterThanOrEqual(height / 3)
    for (const point of map.points) {
      expect(point.y).toBeGreaterThanOrEqual(0)
      expect(point.y).toBeLessThanOrEqual(height)
    }
  })
})

describe('output checks', () => {
  const page = (path: string, body: string, robots = 'index, follow') =>
    `<html><head><title>T ${path}</title><meta name="description" content="D ${path}"><meta name="robots" content="${robots}"><link rel="canonical" href="https://x.de${path}"></head><body>${body}</body></html>`

  it('extracts SEO facts', () => {
    const facts = extractFacts(page('/a/', '<h1>A</h1><a href="/b/">b</a><img src="x" alt="">'))
    expect(facts).toMatchObject({ h1Count: 1, robots: 'index, follow', canonical: 'https://x.de/a/', links: ['/b/'], imagesWithoutAlt: 0 })
  })

  it('finds broken links, sitemap mismatches, placeholders and missing H1', () => {
    const issues = checkOutput({
      siteUrl: 'https://x.de',
      sitemap: ['/a/', '/c/', '/gone/'],
      redirectSources: ['/alt/'],
      assets: new Set(['/favicon.svg']),
      pages: [
        { path: '/a/', html: page('/a/', '<h1>A</h1><a href="/b/">ok</a><a href="/alt/">r</a><a href="/missing/">x</a>') },
        { path: '/b/', html: page('/b/', '<h1>B</h1>[COMPANY_NAME]') },
        { path: '/c/', html: page('/c/', '<p>no heading</p>', 'noindex, nofollow') },
      ],
    })
    const messages = issues.map((i) => `${i.path} ${i.message}`)
    expect(messages).toEqual(
      expect.arrayContaining([
        '/a/ broken internal link: /missing/',
        '/b/ indexable page missing from sitemap.xml',
        '/b/ placeholder "[COMPANY_NAME]" on an indexable page',
        '/c/ expected exactly one <h1>, found 0',
        '/c/ noindex page listed in sitemap.xml',
        '/gone/ sitemap lists a page that does not exist',
      ]),
    )
    expect(messages.some((m) => m.includes('/alt/'))).toBe(false)
  })

  it('lets a preview list its noindex pages in the sitemap, but reports every indexable one', () => {
    const run = (preview: boolean, robots: string) =>
      checkOutput({
        siteUrl: 'https://x.de',
        sitemap: ['/a/'],
        redirectSources: [],
        assets: new Set(),
        pages: [{ path: '/a/', html: page('/a/', '<h1>A</h1>', robots) }],
        preview,
      }).map((i) => i.message)
    expect(run(true, 'noindex, nofollow')).toEqual([])
    expect(run(true, 'index, follow')).toEqual(['indexable page in a preview build'])
    expect(run(false, 'noindex, nofollow')).toEqual(['noindex page listed in sitemap.xml'])
    expect(run(false, 'index, follow')).toEqual([])
  })

  it('reports a named or linked competitor, also on pages that are not indexed', () => {
    const run = (body: string) =>
      checkOutput({
        siteUrl: 'https://x.de',
        sitemap: [],
        redirectSources: [],
        assets: new Set(),
        pages: [{ path: '/a/', html: page('/a/', `<h1>A</h1>${body}`, 'noindex, nofollow') }],
      }).map((i) => i.message)
    expect(run('<p>Laut ADAC hilft Spülmittel.</p>')).toEqual(['names the competitor "ADAC"'])
    expect(run('<a href="https://www.adac.de/abfluss/">Quelle</a>')).toEqual(['names the competitor "adac.de"'])
    expect(run('<p>Rufen Sie uns an.</p>')).toEqual([])
  })

  it('reports titles and descriptions that Google would cut off, on indexable pages only', () => {
    const run = (title: string, description: string, robots = 'index, follow') =>
      checkOutput({
        siteUrl: 'https://x.de',
        sitemap: robots.startsWith('index') ? ['/a/'] : [],
        redirectSources: [],
        assets: new Set(),
        pages: [{ path: '/a/', html: page('/a/', '<h1>A</h1>', robots).replace('T /a/', title).replace('D /a/', description) }],
      }).map((i) => i.message)
    // 'n' is 11.12 px wide in titles, 70 % of that in descriptions; '&amp;' counts as one character.
    // Exactly 580 px and 920 px are fine, one more letter is not.
    const title = 'n'.repeat(51) + '&amp;'
    const description = 'n'.repeat(117) + '&amp;'
    expect(run(title, description)).toEqual([])
    expect(run(title + 'n', description)).toEqual(['title is 592 px wide, Google shows about 580'])
    expect(run(title, description + 'n')).toEqual(['meta description is 928 px wide, Google shows about 920'])
    expect(run(title + 'n', description + 'n', 'noindex, nofollow')).toEqual([])
  })

  it('reads link texts the way a search engine does', () => {
    const texts = extractFacts(
      page(
        '/a/',
        [
          '<a href="/1/">\n  Rohr &amp; Kanal <svg aria-hidden="true"><title>Pfeil</title></svg></a>',
          '<a href="/2/" aria-label="Zur Startseite">x</a>',
          '<a href="/3/"><img src="a.jpg" alt="Rathaus in Fürth"></a>',
          '<a href="/4/"><svg aria-hidden="true"><path d="M0 0"/></svg></a>',
          '<a>ohne Ziel</a>',
        ].join(''),
      ),
    ).anchors
    expect(texts).toEqual([
      { href: '/1/', text: 'Rohr & Kanal' },
      { href: '/2/', text: 'Zur Startseite' },
      { href: '/3/', text: 'Rathaus in Fürth' },
      { href: '/4/', text: '' },
    ])
  })

  it('treats "in {Ort}" and "{Ort}" as the same search phrase', () => {
    expect(linkPhrase('Rohrreinigung in Fürth')).toBe(linkPhrase('Rohrreinigung  Fürth'))
    expect(linkPhrase('Rohrreinigung Fürth')).not.toBe(linkPhrase('Kanalreinigung Fürth'))
    expect(linkPhrase('24-h-Notdienst für Roth')).toBe('24 h notdienst roth')
  })

  it('reports empty, generic and competing link texts', () => {
    const run = (a: string, b: string) =>
      checkOutput({
        siteUrl: 'https://x.de',
        sitemap: ['/a/', '/b/'],
        redirectSources: [],
        assets: new Set(),
        pages: [
          { path: '/a/', html: page('/a/', `<h1>A</h1>${a}`) },
          { path: '/b/', html: page('/b/', `<h1>B</h1>${b}`) },
        ],
      }).map((i) => `${i.path} ${i.message}`)

    expect(run('<a href="/b/"></a>', '')).toEqual(['/a/ link without text: /b/'])
    expect(run('<a href="/b/">Mehr erfahren</a>', '')).toEqual(['/a/ link text "Mehr erfahren" does not describe /b/'])
    // one search phrase, two URLs – also when the links are on different pages
    expect(run('<a href="/a/">Rohrreinigung Fürth</a>', '<a href="/b/">Rohrreinigung in Fürth</a>')).toEqual([
      '/b/ link text "Rohrreinigung in Fürth" points to /b/, elsewhere to /a/',
    ])
    // fine: same target (with and without fragment), in-page, phone and external links
    expect(
      run(
        '<a href="/b/">Rohrreinigung Fürth</a><a href="#kontakt">Kontakt</a><a href="tel:+49911">Anrufen</a>',
        '<a href="/b/#kosten">Rohrreinigung in Fürth</a><a href="/a/">Kontakt</a><a href="https://a.de/">Anrufen</a><a href="//b.de/">Kontakt</a>',
      ),
    ).toEqual([])
  })
})

describe('interactive pipe drawings', () => {
  const states = (blocked?: DrainSection) => ([1, 2, 3, 4, 5] as const).map((section) => waterState(section, blocked))

  it('lets the water flow everywhere without a blockage', () => {
    expect(states()).toEqual(['flowing', 'flowing', 'flowing', 'flowing', 'flowing'])
  })

  it('backs up only the kitchen branch when the kitchen drain is blocked', () => {
    expect(states(1)).toEqual(['backed', 'flowing', 'flowing', 'flowing', 'flowing'])
  })

  it('backs water up before the blockage and leaves the pipe behind it dry', () => {
    expect(states(2)).toEqual(['backed', 'backed', 'dry', 'dry', 'dry'])
    expect(states(3)).toEqual(['backed', 'backed', 'backed', 'dry', 'dry'])
    expect(states(5)).toEqual(['backed', 'backed', 'backed', 'backed', 'backed'])
  })

  it('describes the cleaning progress', () => {
    expect(cleaningStatus(0)).toMatchObject({ state: 'blocked', text: expect.stringContaining('verstopft') })
    expect(cleaningStatus(4).state).toBe('blocked')
    expect(cleaningStatus(5)).toMatchObject({ state: 'running', text: expect.stringContaining('5 %') })
    expect(cleaningStatus(41.6).text).toContain('42 %')
    expect(cleaningStatus(LAB_FREE_FROM - 1).state).toBe('running')
    expect(cleaningStatus(LAB_FREE_FROM)).toMatchObject({ state: 'free', text: expect.stringContaining('frei') })
    expect(cleaningStatus(100).state).toBe('free')
  })

  it('moves the automatic run smoothly from the start to the end', () => {
    expect(autoCleanPosition(34, 0, 1000)).toBe(34)
    expect(autoCleanPosition(34, -20, 1000)).toBe(34)
    expect(autoCleanPosition(20, 500, 1000)).toBeCloseTo(60)
    expect(autoCleanPosition(0, 250, 1000)).toBeCloseTo(12.5)
    expect(autoCleanPosition(0, 750, 1000)).toBeCloseTo(87.5)
    expect(autoCleanPosition(34, 1000, 1000)).toBe(100)
    expect(autoCleanPosition(34, 5000, 1000)).toBe(100)
    expect(autoCleanPosition(34, 1, 0)).toBe(100)
  })
})

describe('row of cards with arrows', () => {
  it('knows where the arrows end', () => {
    expect(railState(0, 800, 2000)).toEqual({ scrollable: true, atStart: true, atEnd: false })
    expect(railState(600, 800, 2000)).toEqual({ scrollable: true, atStart: false, atEnd: false })
    expect(railState(1200, 800, 2000)).toEqual({ scrollable: true, atStart: false, atEnd: true })
  })

  it('accepts fractional positions at both ends', () => {
    expect(railState(2, 800, 2000).atStart).toBe(true)
    expect(railState(3, 800, 2000).atStart).toBe(false)
    expect(railState(1198, 800, 2000).atEnd).toBe(true)
    expect(railState(1197, 800, 2000).atEnd).toBe(false)
  })

  it('needs no arrows when everything fits', () => {
    expect(railState(0, 800, 800)).toEqual({ scrollable: false, atStart: true, atEnd: true })
    expect(railState(0, 800, 802).scrollable).toBe(false)
    expect(railState(0, 800, 803).scrollable).toBe(true)
  })
})
