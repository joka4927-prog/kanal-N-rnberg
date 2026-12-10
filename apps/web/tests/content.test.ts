import { buildSite, nearbyCityLinks, ProductionReadinessError } from '@nsp/domain'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { applyScenario } from '../fixtures/scenario'
import { ContentValidationError, mapContent, toDistricts } from '../src/infrastructure/content/schema'
import caseNotes from '../src/lib/caseNotes.json'
import { caseGroups, localNote, SEARCHED_QUESTIONS } from '../src/lib/cases'

/**
 * Integration tests of the content pipeline on the recorded GROQ snapshot:
 * Sanity result → Zod validation → domain mapping → SiteModel.
 */

const snapshot: unknown = JSON.parse(readFileSync(join(import.meta.dirname, '..', 'fixtures', 'content.snapshot.json'), 'utf8'))
const options = { projectId: 'ooyooxhm', dataset: 'production' }
const now = new Date('2026-11-30T12:00:00Z')

describe('GROQ data mapping', () => {
  it('maps the recorded snapshot into domain content', () => {
    const content = mapContent(snapshot, options)
    expect(content.cities).toHaveLength(25)
    expect(content.cities.filter((c) => c.isPrimary).map((c) => c.slug)).toEqual(['nuernberg'])
    expect(content.services.map((s) => s.slug)).toEqual(
      expect.arrayContaining(['rohrreinigung', 'abflussreinigung', 'kanalreinigung', 'kanalinspektion', 'wc-verstopfung', 'notdienst']),
    )
    expect(content.landingPages).toHaveLength(24)
    for (const page of content.landingPages) expect(content.cities.some((c) => c.id === page.cityId)).toBe(true)
    expect(content.settings.businessModel).toBe('direct')
  })

  it('maps district documents into ordered groups with the right terminology', () => {
    const content = mapContent(snapshot, options)
    const bySlug = (slug: string) => content.cities.find((c) => c.slug === slug)!
    const nuernberg = bySlug('nuernberg')
    expect(nuernberg.districtsStatistical).toBe(true)
    expect(nuernberg.districtGroups).toHaveLength(10)
    expect(nuernberg.districtGroups[0]).toMatchObject({ name: 'Altstadt und engere Innenstadt' })
    expect(nuernberg.districtGroups.flatMap((g) => g.districts)).toHaveLength(87)
    expect(bySlug('feucht')).toMatchObject({ districtLabel: 'Ortsteile', districtsStatistical: false })
    expect(bySlug('feucht').districtGroups[0]!.districts[0]).toBe('Feucht')
    // every place has its official subdivisions
    for (const city of content.cities) expect(city.districtGroups.length, city.slug).toBeGreaterThan(0)
    expect(content.home.featuredCityIds.length).toBeGreaterThanOrEqual(8)
  })

  it('turns GROQ nulls into safe defaults', () => {
    const raw = structuredClone(snapshot) as Record<string, Record<string, unknown>[]>
    const city = raw.cities![0]!
    city.postalCodes = null as never
    city.nearbyCitiesIds = null as never
    city.coverage = null as never
    const mapped = mapContent(raw, options).cities.find((c) => c.id === city.id)!
    expect(mapped.postalCodes).toEqual([])
    expect(mapped.nearbyCityIds).toEqual([])
    expect(mapped.coverage).toBe('unverified')
  })

  it('rejects malformed content with a precise message', () => {
    const raw = structuredClone(snapshot) as Record<string, Record<string, unknown>[]>
    raw.cities![0]!.name = 42 as never
    expect(() => mapContent(raw, options)).toThrow(ContentValidationError)
    expect(() => mapContent(raw, options)).toThrow(/cities\.0\.name/)
  })

  it('fails when a singleton is missing', () => {
    const raw = { ...(snapshot as object), settings: null }
    expect(() => mapContent(raw, options)).toThrow(/Firmendaten/)
  })
})

describe('published-content filtering', () => {
  it('blocks a production build of the real (unapproved) CMS content', () => {
    const content = mapContent(snapshot, options)
    expect(() => buildSite(content, { env: 'production', siteUrl: 'https://example.de', now })).toThrow(ProductionReadinessError)
  })

  it('renders the real content in preview without making anything indexable', () => {
    const site = buildSite(mapContent(snapshot, options), { env: 'preview', siteUrl: 'https://example.de', now })
    expect(site.registry.has('/rohrreinigung-fuerth/')).toBe(true)
    expect(site.registry.indexable()).toEqual([])
  })

  it('gives every surrounding place its own page that passes the content checks', () => {
    const content = mapContent(snapshot, options)
    const site = buildSite(content, { env: 'preview', siteUrl: 'https://example.de', now })
    const others = content.cities.filter((c) => !c.isPrimary).map((c) => c.slug)
    expect(site.cityPages.map((p) => p.city.slug).sort()).toEqual(others.sort())
    const cityReports = site.reports.filter((r) => r.entity.startsWith('cityLandingPage'))
    expect(cityReports).toHaveLength(others.length)
    // No near-duplicates, thin sections or over-long snippets; the coverage confirmation is a business decision.
    for (const report of cityReports) expect(report.issues.filter((i) => i.code !== 'coverage_unconfirmed')).toEqual([])
  })

  it('routes only approved, confirmed and quality-checked pages in the fixture scenario', () => {
    const site = buildSite(mapContent(applyScenario(snapshot), options), { env: 'production', siteUrl: 'http://127.0.0.1:8790', now })
    expect(site.cityPages.map((p) => p.city.slug).sort()).toEqual(['erlangen', 'fuerth', 'zirndorf'])
    expect(site.registry.has('/rohrreinigung-schwabach/')).toBe(false)
    expect(site.registry.has('/rohrreinigung-lauf-an-der-pegnitz/')).toBe(false)
    expect(site.registry.has('/notdienst/')).toBe(false)
    expect(site.reports.filter((r) => !r.passes && r.entity.startsWith('cityLandingPage'))).toEqual([])
    const fuerth = site.cityPages.find((p) => p.city.slug === 'fuerth')!
    for (const link of nearbyCityLinks(site, fuerth.page, fuerth.city)) expect(site.registry.has(link.href)).toBe(true)
  })
})

describe('district and population mapping', () => {
  it('groups districts by their group value in document order and skips empty names', () => {
    const mapped = toDistricts([
      { name: ' Altstadt ', group: ' Mitte ', kind: 'stadtteil' },
      { name: '   ', group: 'Mitte', kind: 'stadtteil' },
      { name: 'Südstadt', group: 'Süd', kind: 'stadtteil' },
      { name: 'Gostenhof', group: 'Mitte', kind: 'stadtteil' },
    ])
    expect(mapped.districtGroups).toEqual([
      { name: 'Mitte', districts: ['Altstadt', 'Gostenhof'] },
      { name: 'Süd', districts: ['Südstadt'] },
    ])
    expect(mapped).toMatchObject({ districtLabel: 'Stadtteile', districtsStatistical: false })
  })

  it('uses the most frequent kind as label and one unnamed group for plain lists', () => {
    const mapped = toDistricts([
      { name: 'Feucht', kind: 'ortsteil' },
      { name: 'Moosbach', kind: 'ortsteil' },
      { name: 'Weiherhaus', kind: 'gemeindeteil' },
      { name: 'Ohne Art', kind: null },
    ])
    expect(mapped.districtGroups).toEqual([{ name: undefined, districts: ['Feucht', 'Moosbach', 'Weiherhaus', 'Ohne Art'] }])
    expect(mapped.districtLabel).toBe('Ortsteile')
  })

  it('labels statistical lists as Stadtteile and flags them', () => {
    const mapped = toDistricts([
      { name: 'Bezirk 1', group: 'Nord', kind: 'statistischer_bezirk' },
      { name: 'Dorf', group: 'Nord', kind: 'gemeindeteil' },
    ])
    expect(mapped).toMatchObject({ districtLabel: 'Stadtteile', districtsStatistical: true })
  })

  it('defaults to an empty list labelled Stadtteile', () => {
    expect(toDistricts([])).toEqual({ districtGroups: [], districtLabel: 'Stadtteile', districtsStatistical: false })
  })

  const withFirstCity = (patch: Record<string, unknown>) => {
    const raw = structuredClone(snapshot) as { cities: Record<string, unknown>[] }
    Object.assign(raw.cities[0]!, patch)
    return mapContent(raw, options).cities.find((c) => c.id === raw.cities[0]!.id)!
  }

  it('maps the population only together with its reference date', () => {
    expect(withFirstCity({ population: 1000, populationAsOf: null }).population).toBeUndefined()
    expect(withFirstCity({ population: null, populationAsOf: '2025-12-31' }).population).toBeUndefined()
    expect(withFirstCity({ population: 1000, populationAsOf: '2025-12-31' }).population).toEqual({ count: 1000, asOf: '2025-12-31' })
    expect(withFirstCity({ districts: null }).districtGroups).toEqual([])
  })

  it('maps an office address only when it is complete, unconfirmed by default', () => {
    expect(withFirstCity({ branchStreet: 'Teststraße 1', branchPostalCode: null }).branch).toBeUndefined()
    expect(withFirstCity({ branchStreet: null, branchPostalCode: '90762' }).branch).toBeUndefined()
    expect(withFirstCity({ branchStreet: 'Teststraße 1', branchPostalCode: '90762', branchConfirmed: null }).branch).toEqual({
      street: 'Teststraße 1',
      postalCode: '90762',
      confirmed: false,
    })
    expect(withFirstCity({ branchStreet: 'Teststraße 1', branchPostalCode: '90762', branchConfirmed: true }).branch?.confirmed).toBe(true)
    expect(() => withFirstCity({ branchStreet: 'Teststraße 1', branchPostalCode: '9076' })).toThrow(ContentValidationError)
  })

  it('maps the e-mail address of a town, none when it is empty', () => {
    expect(withFirstCity({ email: 'zirndorf@firma.de' }).email).toBe('zirndorf@firma.de')
    expect(withFirstCity({ email: null }).email).toBeUndefined()
  })

  it('rejects impossible population values', () => {
    expect(() => withFirstCity({ population: -5, populationAsOf: '2025-12-31' })).toThrow(ContentValidationError)
    expect(() => withFirstCity({ population: 12.5, populationAsOf: '2025-12-31' })).toThrow(ContentValidationError)
  })
})

describe('cases on town pages („Ihr Fall“)', () => {
  const later = new Date('2026-12-31T12:00:00Z')
  const build = (patch: (content: ReturnType<typeof mapContent>) => void = () => undefined) => {
    const content = mapContent(applyScenario(snapshot), options)
    content.settings.emergencyServiceConfirmed = true
    for (const entry of [...content.services, ...content.posts]) entry.status = 'approved'
    patch(content)
    return buildSite(content, { env: 'production', siteUrl: 'http://127.0.0.1:8790', now: later })
  }
  const titles = (site: ReturnType<typeof build>) => caseGroups(site).flatMap((g) => g.cases.map((c) => c.title))

  it('links every case to a page of this build', () => {
    const site = build()
    expect(caseGroups(site).map((g) => g.cases.length)).toEqual([4, 5, 5])
    for (const { link } of caseGroups(site).flatMap((g) => g.cases)) {
      expect(link.label).not.toBe('')
      if (link.href !== '#kosten') expect(site.registry.has(link.href)).toBe(true)
    }
  })

  it('leaves out cases whose service, article or emergency service is not published', () => {
    const withoutWc = build((c) => c.services.forEach((s) => s.slug === 'wc-verstopfung' && (s.status = 'in_review')))
    expect(titles(withoutWc)).not.toContain('Toilette verstopft')
    expect(titles(withoutWc)).toContain('Abfluss verstopft')
    const withoutRoots = build((c) => c.posts.forEach((p) => p.slug === 'wurzeln-im-abwasserrohr' && (p.status = 'in_review')))
    expect(titles(withoutRoots)).not.toContain('Wurzeln im Abwasserrohr')
    expect(titles(build((c) => (c.settings.emergencyServiceConfirmed = false)))).not.toContain('Notdienst rund um die Uhr')
  })

  it('drops a group that would be empty', () => {
    const site = build((c) => {
      c.settings.emergencyServiceConfirmed = false
      for (const s of c.services) if (['abflussreinigung', 'kanalreinigung', 'rohrreinigung'].includes(s.slug)) s.status = 'in_review'
    })
    expect(caseGroups(site).map((g) => g.heading)).toEqual(['Typische Anlässe', 'Kamera, Spülung und Prüfung'])
  })

  it('never repeats a phrase and never combines it with a town (keyword stuffing)', () => {
    const phrases = [...titles(build()), ...SEARCHED_QUESTIONS.map((q) => q.question)]
    expect(new Set(phrases).size).toBe(phrases.length)
    const towns = mapContent(snapshot, options).cities.map((c) => c.name)
    for (const phrase of phrases) expect(towns.filter((town) => new RegExp(`(?<!\\p{L})${town}(?!\\p{L})`, 'u').test(phrase))).toEqual([])
  })

  it('adds the local notes of the town to its cases, and only of that town', () => {
    const site = build()
    const notes = (slug?: string) =>
      Object.fromEntries(
        caseGroups(site, slug)
          .flatMap((g) => g.cases)
          .filter((c) => c.note)
          .map((c) => [c.title, c.note]),
      )
    expect(notes()).toEqual({})
    expect(notes('a-town-without-notes')).toEqual({})
    const fuerth = notes('fuerth')
    expect(Object.keys(fuerth).sort()).toEqual([
      'Dichtheitsprüfung',
      'Kanal verstopft',
      'Urinstein und Kalk im Rohr',
      'Wasser kommt aus dem Abfluss hoch',
    ])
    expect(fuerth['Urinstein und Kalk im Rohr']).toEqual(localNote('fuerth', 'kalk'))
    expect(notes('erlangen')['Kanal verstopft']).not.toEqual(fuerth['Kanal verstopft'])
    // A case without a note key never gets one; an unpublished case takes its note with it.
    expect(localNote('fuerth', undefined)).toBeUndefined()
    const withoutKalk = build((c) =>
      c.posts.forEach((p) => p.slug === 'urinstein-kalk-im-abflussrohr-entfernen' && (p.status = 'in_review')),
    )
    expect(caseGroups(withoutKalk, 'fuerth').flatMap((g) => g.cases.map((c) => c.title))).not.toContain('Urinstein und Kalk im Rohr')
  })

  it('keeps every local note short, sourced and free of claims the site may not make', () => {
    const towns = new Set(mapContent(snapshot, options).cities.map((c) => c.slug))
    const entries = Object.entries(caseNotes.towns).flatMap(([slug, notes]) =>
      Object.entries(notes).map(([key, note]) => ({ slug, key, note })),
    )
    expect(entries.length).toBeGreaterThan(60)
    for (const { slug, key, note } of entries) {
      expect(towns.has(slug), slug).toBe(true)
      expect(['kalk', 'rueckstau', 'kanal', 'dichtheit']).toContain(key)
      expect(note.text.split(/\s+/).length, `${slug}/${key}`).toBeLessThanOrEqual(36)
      expect(note.facts.length, `${slug}/${key}`).toBeGreaterThan(0)
      expect(note.sources.length, `${slug}/${key}`).toBeGreaterThan(0)
      for (const source of note.sources) {
        expect(source.source.trim()).not.toBe('')
        expect(source.url).toMatch(/^https:\/\//)
        expect(source.url).not.toMatch(/wikipedia/i)
      }
      // No prices, no promises about us, no competitor (CLAUDE.md: honesty, Ratgeber rules).
      expect(note.text, `${slug}/${key}`).not.toMatch(/€|\bEuro\b|\bwir\b|\bunser|\buns\b|\bADAC\b|zertifi|garantier/i)
    }
  })
})
