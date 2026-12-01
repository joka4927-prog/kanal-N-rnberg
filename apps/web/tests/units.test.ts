import { describe, expect, it } from 'vitest'
import type { City } from '@nsp/domain'
import { checkOutput, extractFacts } from '../scripts/output-checks'
import { validateLeadForm } from '../src/features/leads/validate'
import { tableOfContents } from '../src/lib/headings'
import { layoutMap } from '../src/lib/mapLayout'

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
})
