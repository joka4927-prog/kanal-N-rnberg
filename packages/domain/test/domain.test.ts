import { describe, expect, it } from 'vitest'
import {
  BRAND_PLACEHOLDER,
  PLACEHOLDER_IDENTITY,
  ProductionReadinessError,
  RouteConflictError,
  LEGACY_REDIRECTS,
  RouteRegistry,
  branchAddress,
  contactAddress,
  mapsSearchUrl,
  townFooterContact,
  officeAddress,
  breadcrumbs,
  buildMetaDescription,
  buildPageTitle,
  buildSite,
  canonicalUrl,
  emergencyLink,
  distanceKm,
  featuredCityLinks,
  findNearDuplicates,
  findPlaceholder,
  groupCitiesByRegion,
  isStatusVisible,
  isValidSlug,
  jaccard,
  isReservedRootSlug,
  linkableSurroundingCities,
  nearbyCityLinks,
  neutralizeCityNames,
  normalizePath,
  normalizeSlug,
  organizationJsonLd,
  firstSentence,
  leadSentence,
  contactPageJsonLd,
  parseEnvironment,
  paths,
  populationDirectory,
  primaryNavigation,
  regionDirectory,
  relatedPosts,
  robotsDirective,
  robotsTxt,
  selectNearbyCities,
  serializeJsonLd,
  serviceCardText,
  serviceKeywordLabel,
  serviceLinks,
  shingles,
  sitemapXml,
  toCloudflareRedirects,
  validateBusinessIdentity,
  validateCityLandingPage,
  validateRedirects,
  validateRootPageSlug,
  type SiteModel,
  type SiteSettings,
} from '../src'
import { city, content, landingPage, legalPage, paragraph, settings } from './factories'
import { initials, isReviewPublishable, summarizeReviews } from '../src/reviews'
import type { Review } from '../src/model'

const SITE = 'https://www.example.de'
const NOW = new Date('2026-11-30T12:00:00Z')

describe('slug normalization', () => {
  it.each([
    ['Fürth', 'fuerth'],
    ['Lauf an der Pegnitz', 'lauf-an-der-pegnitz'],
    ['Röthenbach an der Pegnitz', 'roethenbach-an-der-pegnitz'],
    ['Höchstadt a. d. Aisch', 'hoechstadt-a-d-aisch'],
    ['Straße & Kanal', 'strasse-und-kanal'],
    ['  --Neumarkt i.d.OPf.--  ', 'neumarkt-i-d-opf'],
    ['Café Crème', 'cafe-creme'],
  ])('normalizes %s → %s', (input, expected) => {
    expect(normalizeSlug(input)).toBe(expected)
    expect(isValidSlug(expected)).toBe(true)
  })

  it('rejects invalid slugs', () => {
    expect(isValidSlug('Fürth')).toBe(false)
    expect(isValidSlug('a--b')).toBe(false)
    expect(isValidSlug('')).toBe(false)
    expect(isValidSlug('-x')).toBe(false)
  })

  it('caps slug length without trailing hyphen', () => {
    const slug = normalizeSlug('a '.repeat(100))
    expect(slug.length).toBeLessThanOrEqual(80)
    expect(slug.endsWith('-')).toBe(false)
  })

  it('blocks reserved root slugs for static pages', () => {
    expect(validateRootPageSlug('leistungen')).toMatch(/reserviert/)
    expect(validateRootPageSlug('Impressum')).toMatch(/gültig/)
    expect(validateRootPageSlug('impressum')).toBeUndefined()
  })
})

describe('geography', () => {
  const nuernberg = { lat: 49.4521, lng: 11.0767 }
  const fuerth = { lat: 49.4771, lng: 10.9887 }

  it('computes plausible distances', () => {
    expect(distanceKm(nuernberg, fuerth)).toBeGreaterThan(6)
    expect(distanceKm(nuernberg, fuerth)).toBeLessThan(8)
    expect(distanceKm(nuernberg, nuernberg)).toBe(0)
  })

  const cities = content().cities
  const fuerthCity = cities.find((c) => c.id === 'fuerth')!

  it('keeps editorial order and drops ineligible or self references', () => {
    const result = selectNearbyCities({
      city: fuerthCity,
      editorialIds: ['zirndorf', 'fuerth', 'missing', 'stein', 'nuernberg'],
      allCities: cities,
      isEligible: (c) => c.coverage === 'confirmed',
    })
    expect(result.map((r) => r.city.id)).toEqual(['zirndorf', 'nuernberg'])
    expect(result.every((r) => r.source === 'editorial')).toBe(true)
  })

  it('fills up with the closest eligible cities within the radius when editors chose too few', () => {
    const result = selectNearbyCities({
      city: fuerthCity,
      editorialIds: [],
      allCities: cities,
      isEligible: (c) => c.coverage === 'confirmed',
    })
    expect(result.map((r) => r.city.id)).toEqual(['zirndorf', 'nuernberg', 'erlangen'])
    expect(result.every((r) => (r.distanceKm ?? 99) <= 20)).toBe(true)
    // Bamberg (~47 km) is never suggested automatically
    expect(result.some((r) => r.city.id === 'bamberg')).toBe(false)
  })

  it('never exceeds maxResults', () => {
    const many = Array.from({ length: 12 }, (_, i) => city(`c${i}`, `Ort ${i}`, { location: { lat: 49.47 + i * 0.001, lng: 10.99 } }))
    const result = selectNearbyCities({
      city: fuerthCity,
      editorialIds: [],
      allCities: [...cities, ...many],
      isEligible: () => true,
      maxResults: 4,
    })
    expect(result).toHaveLength(4)
  })

  it('does not auto-fill without coordinates', () => {
    const noLocation = { ...fuerthCity, location: undefined }
    expect(selectNearbyCities({ city: noLocation, editorialIds: [], allCities: cities, isEligible: () => true })).toEqual([])
  })

  it('groups cities by region and keeps orphans last', () => {
    const groups = groupCitiesByRegion(content().regions, [...cities, city('x', 'Ohne Region', { regionId: undefined })])
    expect(groups.map((g) => g.region?.id ?? 'none')).toEqual(['nbg', 'west', 'north', 'none'])
  })
})

describe('publication policy', () => {
  it('only shows approved content in production', () => {
    expect(isStatusVisible('approved', 'production')).toBe(true)
    expect(isStatusVisible('in_review', 'production')).toBe(false)
    expect(isStatusVisible('draft', 'production')).toBe(false)
    expect(isStatusVisible('draft', 'preview')).toBe(true)
    expect(isStatusVisible('archived', 'preview')).toBe(false)
  })

  it('falls back to development (never indexable) for unknown environments', () => {
    expect(parseEnvironment('prod')).toBe('development')
    expect(parseEnvironment(undefined)).toBe('development')
    expect(parseEnvironment('production')).toBe('production')
  })
})

describe('ContentQualityValidator', () => {
  const ctx = { publishedServiceIds: new Set(['svc-rohr']), duplicates: [] }

  it('accepts a complete page', () => {
    const report = validateCityLandingPage(landingPage('p', 'fuerth', 'Fürth', 'a'), { ...ctx, city: city('fuerth', 'Fürth') })
    expect(report.issues.filter((i) => i.severity === 'error')).toEqual([])
    expect(report.passes).toBe(true)
  })

  it('rejects unconfirmed coverage, missing city name in H1 and thin content', () => {
    const page = landingPage('p', 'fuerth', 'Fürth', 'a', {
      h1: 'Rohrreinigung vor Ort',
      intro: paragraph('Kurz.'),
      faqs: [],
      sections: [],
    })
    const report = validateCityLandingPage(page, { ...ctx, city: city('fuerth', 'Fürth', { coverage: 'unverified' }) })
    const codes = report.issues.map((i) => i.code)
    expect(report.passes).toBe(false)
    expect(codes).toEqual(
      expect.arrayContaining(['coverage_unconfirmed', 'h1_without_city', 'intro_too_short', 'local_context_missing', 'faq_too_few']),
    )
  })

  it('rejects placeholders, unlicensed images and pages for the primary city', () => {
    const page = landingPage('p', 'nuernberg', 'Nürnberg', 'a', {
      metaDescription: 'Rufen Sie [COMPANY_NAME] an – wir sind für Sie da in Nürnberg und Umgebung, schnell und zuverlässig erreichbar.',
      heroImage: { url: 'x', width: 1, height: 1, alt: '', rightsConfirmed: false },
    })
    const codes = validateCityLandingPage(page, { ...ctx, city: city('nuernberg', 'Nürnberg', { isPrimary: true }) }).issues.map(
      (i) => i.code,
    )
    expect(codes).toEqual(expect.arrayContaining(['primary_city', 'placeholder_text', 'image_alt_missing', 'image_rights_unconfirmed']))
  })

  it('requires at least one published service', () => {
    const report = validateCityLandingPage(landingPage('p', 'fuerth', 'Fürth', 'a'), {
      ...ctx,
      publishedServiceIds: new Set(),
      city: city('fuerth', 'Fürth'),
    })
    expect(report.issues.map((i) => i.code)).toContain('services_missing')
  })

  it('detects city pages that only swap the city name', () => {
    const fuerth = landingPage('a', 'fuerth', 'Fürth', 'same')
    const swapped = JSON.parse(JSON.stringify(fuerth).replaceAll('Fürth', 'Zirndorf')) as typeof fuerth
    swapped.id = 'b'
    swapped.cityId = 'zirndorf'
    const unique = landingPage('c', 'erlangen', 'Erlangen', 'different')
    const matches = findNearDuplicates(
      [fuerth, swapped, unique],
      [city('fuerth', 'Fürth'), city('zirndorf', 'Zirndorf'), city('erlangen', 'Erlangen')],
    )
    expect(matches).toHaveLength(1)
    expect(matches[0]).toMatchObject({ pageId: 'a', otherPageId: 'b' })
    expect(matches[0]!.similarity).toBeGreaterThan(0.95)
  })

  it('neutralizes longer city names first', () => {
    expect(
      neutralizeCityNames('Röthenbach an der Pegnitz und Lauf an der Pegnitz', ['Lauf an der Pegnitz', 'Röthenbach an der Pegnitz']),
    ).toBe(' ortsname  und  ortsname ')
  })

  it('computes shingle similarity', () => {
    expect(jaccard(shingles('a b c d'), shingles('a b c d'))).toBe(1)
    expect(jaccard(shingles('a b c d'), shingles('w x y z'))).toBe(0)
  })

  it('finds placeholder markers', () => {
    expect(findPlaceholder('Firma [FIRMENNAME] GmbH')).toBe('[FIRMENNAME]')
    expect(findPlaceholder('Text wird ergänzt')).toBeTruthy()
    expect(findPlaceholder('Normale Zeile [1]')).toBeUndefined()
  })

  it('requires a complete business identity', () => {
    expect(validateBusinessIdentity(settings()).passes).toBe(true)
    const incomplete = validateBusinessIdentity(settings({ brandName: '', phoneE164: undefined, businessModel: 'unconfirmed' }))
    expect(incomplete.issues.map((i) => i.code)).toEqual(
      expect.arrayContaining(['brand_missing', 'phone_missing', 'business_model_unconfirmed']),
    )
    expect(validateBusinessIdentity(settings({ businessModel: 'intermediary' })).issues.map((i) => i.code)).toContain(
      'intermediary_disclosure_missing',
    )
  })

  it('never accepts the stand-in brand and contact details for production', () => {
    const standIn = validateBusinessIdentity(
      settings({
        brandName: PLACEHOLDER_IDENTITY.brandName,
        phoneE164: PLACEHOLDER_IDENTITY.phoneE164,
        phoneDisplay: PLACEHOLDER_IDENTITY.phoneDisplay,
        email: 'Kontakt@Example.com',
      }),
    )
    expect(standIn.passes).toBe(false)
    expect(standIn.issues.map((i) => i.code)).toEqual(
      expect.arrayContaining(['brand_placeholder', 'phone_placeholder', 'email_placeholder']),
    )
    // the stand-in number cannot reach anyone: German subscriber numbers never start with 0
    expect(PLACEHOLDER_IDENTITY.phoneE164.startsWith('+499110')).toBe(true)
    expect(PLACEHOLDER_IDENTITY.email.endsWith('@example.com')).toBe(true)
  })
})

describe('routing', () => {
  it('normalizes paths', () => {
    expect(normalizePath('Einsatzgebiete/Fuerth')).toBe('/einsatzgebiete/fuerth/')
    expect(normalizePath('/ratgeber//x?utm=1#top')).toBe('/ratgeber/x/')
    expect(normalizePath('/sitemap.xml')).toBe('/sitemap.xml')
  })

  it('detects URL conflicts', () => {
    const registry = new RouteRegistry()
    registry.register({ path: '/rohrreinigung-fuerth/', kind: 'city', documentId: 'a', title: 'A', indexable: true })
    expect(() => registry.register({ path: '/rohrreinigung-Fuerth', kind: 'city', documentId: 'b', title: 'B', indexable: true })).toThrow(
      RouteConflictError,
    )
  })

  it('validates redirects against generated routes', () => {
    const registry = new RouteRegistry()
    registry.register({ path: '/rohrreinigung-fuerth/', kind: 'city', title: 'Fürth', indexable: true })
    const result = validateRedirects(
      [
        { id: '1', from: '/fuerth', to: '/rohrreinigung-fuerth/', statusCode: 301 },
        { id: '2', from: '/rohrreinigung-fuerth/', to: '/', statusCode: 301 },
        { id: '3', from: '/alt', to: '/gibt-es-nicht/', statusCode: 301 },
        { id: '4', from: '/kette', to: '/fuerth/', statusCode: 301 },
        { id: '5', from: '/fuerth/', to: '/rohrreinigung-fuerth/', statusCode: 302 },
        { id: '6', from: '/extern', to: 'https://example.org/', statusCode: 302 },
      ],
      registry,
    )
    expect(result.valid.map((r) => r.from)).toEqual(['/fuerth/', '/extern/'])
    expect(result.rejected.map((r) => r.redirect.id)).toEqual(['2', '3', '4', '5'])
    expect(toCloudflareRedirects(result.valid)).toBe(
      '/fuerth/ /rohrreinigung-fuerth/ 301\n/fuerth /rohrreinigung-fuerth/ 301\n/extern/ https://example.org/ 302\n/extern https://example.org/ 302\n',
    )
  })
})

describe('routing edge cases', () => {
  it('rejects redirects from the homepage and to the same path', () => {
    const result = validateRedirects(
      [
        { id: 'home', from: '/', to: '/rohrreinigung-fuerth/', statusCode: 301 },
        { id: 'self', from: '/a/', to: '/A', statusCode: 301 },
        { id: 'ext', from: '/b', to: '  https://example.org/x  ', statusCode: 301 },
      ],
      new RouteRegistry(),
    )
    expect(result.rejected.map((r) => [r.redirect.id, r.reason])).toEqual([
      ['home', 'Die Startseite kann nicht umgeleitet werden.'],
      ['self', 'Quelle und Ziel sind identisch.'],
    ])
    expect(result.valid).toEqual([{ from: '/b/', to: 'https://example.org/x', statusCode: 301 }])
  })

  it('normalizes paths with queries, double slashes and file names', () => {
    expect(normalizePath('rohrreinigung-fuerth?utm=x#kontakt')).toBe('/rohrreinigung-fuerth/')
    expect(normalizePath('//ratgeber//a')).toBe('/ratgeber/a/')
    expect(normalizePath('/sitemap.xml')).toBe('/sitemap.xml')
  })

  it('finds routes by document and names both owners in a conflict', () => {
    const registry = new RouteRegistry()
    registry.register({ path: '/rohrreinigung-fuerth/', kind: 'city', documentId: 'lp-1', title: 'Fürth', indexable: true })
    expect(registry.byDocumentId('lp-1')?.path).toBe('/rohrreinigung-fuerth/')
    expect(registry.byDocumentId('missing')).toBeUndefined()
    expect(() =>
      registry.register({ path: '/rohrreinigung-fuerth/', kind: 'page', documentId: 'p-9', title: 'X', indexable: false }),
    ).toThrow('URL-Konflikt: /rohrreinigung-fuerth/ wird von city (lp-1) und page (p-9) beansprucht.')
  })
})

describe('buildSite', () => {
  it('builds a production site with all approved pages indexable', () => {
    const site = buildSite(content(), { env: 'production', siteUrl: `${SITE}/`, now: NOW })
    expect(site.siteUrl).toBe(SITE)
    expect(site.brand).toBe('Testbetrieb Rohrtechnik')
    expect(site.registry.indexable().map((e) => e.path)).toEqual([
      '/',
      '/datenschutz/',
      '/einsatzgebiete/',
      '/impressum/',
      '/leistungen/',
      '/leistungen/rohrreinigung/',
      '/ratgeber/',
      '/ratgeber/abfluss-verstopft/',
      '/ratgeber/kanalinspektion/',
      '/rohrreinigung-erlangen/',
      '/rohrreinigung-fuerth/',
      '/rohrreinigung-zirndorf/',
    ])
  })

  it('refuses to build production with placeholder identity or missing legal pages', () => {
    expect(() => buildSite(content({ settings: settings({ brandName: '' }) }), { env: 'production', siteUrl: SITE, now: NOW })).toThrow(
      ProductionReadinessError,
    )
    expect(() => buildSite(content({ pages: [legalPage('impressum')] }), { env: 'production', siteUrl: SITE, now: NOW })).toThrow(
      /datenschutz/,
    )
    expect(() =>
      buildSite(content({ pages: [legalPage('impressum', { legalReviewCompleted: false }), legalPage('datenschutz')] }), {
        env: 'production',
        siteUrl: SITE,
        now: NOW,
      }),
    ).toThrow(/impressum/)
  })

  it('refuses to build production while the homepage texts are not approved', () => {
    const c = content()
    c.home.status = 'in_review'
    expect(() => buildSite(c, { env: 'production', siteUrl: SITE, now: NOW })).toThrow(/Startseite/)
  })

  it('shows placeholders and drafts in preview but never makes them indexable', () => {
    const c = content({ settings: settings({ brandName: '' }) })
    c.landingPages[0]!.status = 'draft'
    const site = buildSite(c, { env: 'preview', siteUrl: SITE, now: NOW })
    expect(site.brand).toBe(BRAND_PLACEHOLDER)
    expect(site.registry.has('/rohrreinigung-fuerth/')).toBe(true)
    expect(site.registry.indexable()).toEqual([])
  })

  it('excludes drafts, unconfirmed coverage, failing pages and future posts from production routing', () => {
    const c = content()
    c.landingPages[0]!.status = 'in_review'
    c.cities.find((x) => x.id === 'zirndorf')!.coverage = 'unverified'
    c.landingPages[2]!.faqs = []
    c.posts[0]!.publishedAt = '2026-12-24T08:00:00Z'
    const site = buildSite(c, { env: 'production', siteUrl: SITE, now: NOW })
    expect(site.cityPages).toEqual([])
    expect(site.registry.has('/rohrreinigung-fuerth/')).toBe(false)
    expect(site.registry.has('/ratgeber/abfluss-verstopft/')).toBe(false)
    expect(site.excluded.map((e) => e.entity)).toEqual(
      expect.arrayContaining([
        'cityLandingPage:lp-fuerth',
        'cityLandingPage:zirndorf',
        'cityLandingPage:erlangen',
        'blogPost:abfluss-verstopft',
      ]),
    )
  })

  it('keeps approved pages without indexing permission out of the index', () => {
    const c = content()
    c.landingPages[0]!.indexingAllowed = false
    const site = buildSite(c, { env: 'production', siteUrl: SITE, now: NOW })
    expect(site.registry.has('/rohrreinigung-fuerth/')).toBe(true)
    expect(site.isIndexable('/rohrreinigung-fuerth/')).toBe(false)
  })

  it('publishes the emergency page only when the service is confirmed', () => {
    expect(buildSite(content(), { env: 'production', siteUrl: SITE, now: NOW }).registry.has('/notdienst/')).toBe(false)
    const confirmed = content({ settings: settings({ emergencyServiceConfirmed: true }) })
    expect(buildSite(confirmed, { env: 'production', siteUrl: SITE, now: NOW }).registry.has('/notdienst/')).toBe(true)
    // preview shows it for review
    expect(buildSite(content(), { env: 'preview', siteUrl: SITE, now: NOW }).registry.has('/notdienst/')).toBe(true)
  })

  it('serves the primary city through the homepage and rejects a second page for it', () => {
    const c = content()
    c.landingPages.push(landingPage('lp-nbg', 'nuernberg', 'Nürnberg', 'delta'))
    const site = buildSite(c, { env: 'preview', siteUrl: SITE, now: NOW })
    expect(site.cityHref('nuernberg')).toBe('/')
    expect(site.registry.has('/rohrreinigung-nuernberg/')).toBe(false)
  })

  it('keeps only one landing page per city', () => {
    const c = content()
    c.landingPages.push(landingPage('lp-fuerth-2', 'fuerth', 'Fürth', 'epsilon'))
    const site = buildSite(c, { env: 'preview', siteUrl: SITE, now: NOW })
    expect(site.cityPages.filter((p) => p.city.id === 'fuerth')).toHaveLength(1)
    expect(site.excluded.some((e) => e.reason.includes('bereits eine Ortsseite'))).toBe(true)
  })
})

describe('internal linking', () => {
  const site = buildSite(content(), { env: 'production', siteUrl: SITE, now: NOW })
  const fuerth = site.cityPages.find((p) => p.city.id === 'fuerth')!

  it('links nearby cities only to generated, confirmed pages with descriptive text', () => {
    const links = nearbyCityLinks(site, fuerth.page, fuerth.city)
    expect(links.map((l) => [l.href, l.label])).toEqual([
      ['/', 'Rohrreinigung Nürnberg'],
      ['/rohrreinigung-zirndorf/', 'Rohrreinigung Zirndorf'],
      ['/rohrreinigung-erlangen/', 'Rohrreinigung Erlangen'],
    ])
    for (const link of links) expect(site.registry.has(link.href)).toBe(true)
  })

  it('does not link to unconfirmed or unpublished cities', () => {
    const c = content()
    c.cities.find((x) => x.id === 'fuerth')!.nearbyCityIds = ['stein', 'bamberg', 'zirndorf']
    const s = buildSite(c, { env: 'production', siteUrl: SITE, now: NOW })
    const page = s.cityPages.find((p) => p.city.id === 'fuerth')!
    const hrefs = nearbyCityLinks(s, page.page, page.city).map((l) => l.href)
    expect(hrefs).not.toContain('/rohrreinigung-stein/')
    expect(hrefs).not.toContain('/rohrreinigung-bamberg/')
    expect(hrefs[0]).toBe('/rohrreinigung-zirndorf/')
  })

  it('never links a page to itself', () => {
    const c = content()
    c.landingPages[0]!.nearbyCityIds = ['fuerth', 'zirndorf']
    const s = buildSite(c, { env: 'production', siteUrl: SITE, now: NOW })
    const page = s.cityPages.find((p) => p.city.id === 'fuerth')!
    expect(nearbyCityLinks(s, page.page, page.city).map((l) => l.city.id)).not.toContain('fuerth')
  })

  it('previews the editorial selection of surrounding places in CMS order', () => {
    expect(featuredCityLinks(site, ['erlangen', 'fuerth', 'erlangen']).map((l) => [l.href, l.label])).toEqual([
      ['/rohrreinigung-erlangen/', 'Erlangen'],
      ['/rohrreinigung-fuerth/', 'Fürth'],
    ])
    // the hub, unconfirmed and unpublished places are never previewed
    expect(featuredCityLinks(site, ['nuernberg', 'stein', 'bamberg', 'zirndorf']).map((l) => l.city.id)).toEqual(['zirndorf'])
  })

  it('orders the preview by population and falls back to the largest places', () => {
    const c = content()
    const set = (id: string, count: number) => (c.cities.find((x) => x.id === id)!.population = { count, asOf: '2024-12-31' })
    set('fuerth', 132000)
    set('erlangen', 117000)
    set('zirndorf', 26000)
    const s = buildSite(c, { env: 'production', siteUrl: SITE, now: NOW })
    expect(featuredCityLinks(s, ['zirndorf', 'erlangen', 'fuerth']).map((l) => l.city.id)).toEqual(['fuerth', 'erlangen', 'zirndorf'])
    expect(featuredCityLinks(s, [], 2).map((l) => l.city.id)).toEqual(['fuerth', 'erlangen'])
    for (const link of featuredCityLinks(s, [])) expect(s.registry.has(link.href)).toBe(true)
  })

  it('resolves service links and drops unpublished ones', () => {
    expect(serviceLinks(site, ['svc-rohr', 'svc-notdienst', 'missing'])).toEqual([
      { href: '/leistungen/rohrreinigung/', label: 'rohrreinigung', description: 'Kurzbeschreibung rohrreinigung' },
    ])
    expect(serviceLinks(site, [], { fallbackToAll: true })).toHaveLength(1)
  })

  it('shows an office address on indexed builds only after the business confirmed it', () => {
    const branch = { street: 'Teststraße 1', postalCode: '90762' }
    const open = city('fuerth', 'Fürth', { branch: { ...branch, confirmed: false } })
    const confirmed = city('fuerth', 'Fürth', { branch: { ...branch, confirmed: true } })
    expect(branchAddress(open, true)).toBeUndefined()
    expect(branchAddress(confirmed, true)).toEqual({ ...branch, confirmed: true })
    expect(branchAddress(open, false)).toEqual({ ...branch, confirmed: false })
    for (const indexed of [true, false]) expect(branchAddress(city('roth', 'Roth'), indexed)).toBeUndefined()
  })

  it('shows the company office on indexed builds only after its use is confirmed', () => {
    const address = { street: 'Katzwanger Straße 150', postalCode: '90461', city: 'Nürnberg' }
    expect(officeAddress({ address, addressVerified: false }, true)).toBeUndefined()
    expect(officeAddress({ address, addressVerified: true }, true)).toEqual(address)
    expect(officeAddress({ address, addressVerified: false }, false)).toEqual(address)
    for (const indexed of [true, false]) expect(officeAddress({ address: undefined, addressVerified: true }, indexed)).toBeUndefined()
  })

  it('puts the company office on the card of the primary city and branches on the other towns', () => {
    const address = { street: 'Katzwanger Straße 150', postalCode: '90461', city: 'Nürnberg' }
    const branch = { street: 'Rathausplatz 1', postalCode: '90403', confirmed: true }
    const nuernberg = city('nuernberg', 'Nürnberg', { isPrimary: true, branch })
    const fuerth = city('fuerth', 'Fürth', { branch: { ...branch, postalCode: '90762' } })
    // the office wins over the primary city's branch
    expect(contactAddress(nuernberg, { address, addressVerified: true }, true)).toEqual({ ...address, office: true })
    // not confirmed on a live build: the primary city falls back to its own (confirmed) branch
    expect(contactAddress(nuernberg, { address, addressVerified: false }, true)).toEqual({
      street: 'Rathausplatz 1',
      postalCode: '90403',
      city: 'Nürnberg',
      office: false,
    })
    // other towns never show the company office
    expect(contactAddress(fuerth, { address, addressVerified: true }, true)).toEqual({
      street: 'Rathausplatz 1',
      postalCode: '90762',
      city: 'Fürth',
      office: false,
    })
    expect(contactAddress(city('roth', 'Roth'), { address, addressVerified: true }, true)).toBeUndefined()
  })

  it('footer: a town block with its shown address and own e-mail, beside the company block', () => {
    const company = { email: 'kontakt@firma.de' }
    const branch = { street: 'Rathausplatz 1', postalCode: '91052' }
    const erlangen = city('erlangen', 'Erlangen', { branch: { ...branch, confirmed: true }, email: 'erlangen@firma.de' })

    expect(townFooterContact(erlangen, company, true)).toEqual({
      name: 'Erlangen',
      address: { street: 'Rathausplatz 1', postalCode: '91052', city: 'Erlangen' },
      email: 'erlangen@firma.de',
    })
    // an unconfirmed branch only on closed builds; the e-mail alone still makes a block
    const open = city('erlangen', 'Erlangen', { branch: { ...branch, confirmed: false }, email: 'erlangen@firma.de' })
    expect(townFooterContact(open, company, true)).toEqual({ name: 'Erlangen', email: 'erlangen@firma.de' })
    expect(townFooterContact(open, company, false)).toMatchObject({ address: { street: 'Rathausplatz 1' } })
    // the address alone makes a block too
    expect(townFooterContact(city('erlangen', 'Erlangen', { branch: { ...branch, confirmed: true } }), company, true)).toEqual({
      name: 'Erlangen',
      address: { street: 'Rathausplatz 1', postalCode: '91052', city: 'Erlangen' },
    })
    // the company address is not repeated as the town's, an invalid one is no address
    expect(townFooterContact(city('roth', 'Roth', { email: 'Kontakt@Firma.de' }), company, true)).toBeUndefined()
    expect(townFooterContact(city('roth', 'Roth', { email: 'roth-at-firma' }), company, true)).toBeUndefined()
    expect(townFooterContact(city('roth', 'Roth', { email: 'roth@firma.de' }), { email: undefined }, true)).toEqual({
      name: 'Roth',
      email: 'roth@firma.de',
    })
    // nothing of its own, Nürnberg (homepage) and pages without a town: no block
    expect(townFooterContact(city('roth', 'Roth'), company, true)).toBeUndefined()
    const nuernberg = city('nuernberg', 'Nürnberg', {
      isPrimary: true,
      branch: { ...branch, confirmed: true },
      email: 'nuernberg@firma.de',
    })
    expect(townFooterContact(nuernberg, company, true)).toBeUndefined()
    expect(townFooterContact(undefined, company, true)).toBeUndefined()
  })

  it('links an address to the Google Maps search', () => {
    expect(mapsSearchUrl({ street: 'Katzwanger Straße 150', postalCode: '90461', city: 'Nürnberg' })).toBe(
      'https://www.google.com/maps/search/?api=1&query=Katzwanger%20Stra%C3%9Fe%20150%2C%2090461%20N%C3%BCrnberg',
    )
  })

  describe('link texts: one search phrase, one URL', () => {
    const base = site.services[0]!
    const pipe = { ...base, shortTitle: 'Rohrreinigung' }
    const sewer = { ...base, shortTitle: 'Kanalreinigung' }
    const nuernberg = city('nuernberg', 'Nürnberg', { isPrimary: true })
    const fuerth = city('fuerth', 'Fürth')

    it('names the place in service links, except for the phrase of the homepage and the town pages', () => {
      const model = { ...site, primaryCity: nuernberg }
      expect(serviceKeywordLabel(model, sewer)).toBe('Kanalreinigung Nürnberg')
      expect(serviceKeywordLabel(model, pipe)).toBe('Rohrreinigung im Detail')
      expect(serviceKeywordLabel({ ...site, primaryCity: undefined }, sewer)).toBe('Kanalreinigung im Detail')
      expect(serviceLinks(model, [base.id], { withPlace: true })[0]!.label).toBe(`${base.shortTitle} Nürnberg`)
      expect(serviceLinks(model, [base.id])[0]!.label).toBe(base.shortTitle)
    })

    it('links the card heading only where it describes the service page', () => {
      expect(serviceCardText(sewer)).toEqual({ heading: 'Kanalreinigung', headingIsLink: true, linkText: 'Kanalreinigung im Detail' })
      expect(serviceCardText(sewer, nuernberg)).toMatchObject({ heading: 'Kanalreinigung in Nürnberg', headingIsLink: true })
      expect(serviceCardText(pipe, nuernberg)).toMatchObject({ heading: 'Rohrreinigung in Nürnberg', headingIsLink: false })
      // town pages: the service pages are not about the town
      expect(serviceCardText(sewer, fuerth)).toMatchObject({ heading: 'Kanalreinigung in Fürth', headingIsLink: false })
    })
  })

  it('offers the prominent emergency link only once the business confirmed the service', () => {
    const confirmed = content({ settings: settings({ emergencyServiceConfirmed: true }) })
    const build = (c: ReturnType<typeof content>, env: 'production' | 'preview') => buildSite(c, { env, siteUrl: SITE, now: NOW })
    expect(emergencyLink(build(confirmed, 'production'))).toEqual({
      href: '/notdienst/',
      label: 'notdienst',
      description: 'Kurzbeschreibung notdienst',
    })
    // The preview already renders the page for review, but must not advertise an unconfirmed service.
    const preview = build(content(), 'preview')
    expect(preview.emergencyService?.id).toBe('svc-notdienst')
    expect(emergencyLink(preview)).toBeUndefined()
    // Confirmed, but no emergency page exists
    const withoutPage = { ...confirmed, services: confirmed.services.filter((s) => !s.isEmergency) }
    expect(emergencyLink(build(withoutPage, 'production'))).toBeUndefined()
  })

  it('selects related posts: editorial, then matching, then newest', () => {
    expect(relatedPosts(site, { postIds: ['post-a'], limit: 2 }).map((p) => p.id)).toEqual(['post-a', 'post-b'])
    expect(relatedPosts(site, { serviceIds: ['svc-rohr'], limit: 1 }).map((p) => p.id)).toEqual(['post-b'])
    expect(relatedPosts(site, { excludeId: 'post-b' }).map((p) => p.id)).toEqual(['post-a'])
  })

  it('lists only confirmed areas in the production directory', () => {
    const groups = regionDirectory(site)
    const names = groups.flatMap((g) => g.entries.map((e) => e.city.name))
    expect(names).toEqual(['Nürnberg', 'Fürth', 'Zirndorf', 'Erlangen'])
    expect(groups.flatMap((g) => g.entries).every((e) => e.state === 'page')).toBe(true)
  })

  it('lists planned areas without links in preview', () => {
    const preview = buildSite(content(), { env: 'preview', siteUrl: SITE, now: NOW })
    const stein = regionDirectory(preview)
      .flatMap((g) => g.entries)
      .find((e) => e.city.id === 'stein')!
    expect(stein).toMatchObject({ state: 'planned', href: undefined, label: 'Stein' })
  })

  it('orders the area directory and linkable places by population', () => {
    const c = content()
    const set = (id: string, count: number) => (c.cities.find((x) => x.id === id)!.population = { count, asOf: '2025-12-31' })
    set('erlangen', 116000)
    set('fuerth', 131000)
    set('zirndorf', 26000)
    const s = buildSite(c, { env: 'production', siteUrl: SITE, now: NOW })
    const [group] = populationDirectory(s)
    expect(group!.entries.map((e) => e.city.name)).toEqual(['Nürnberg', 'Fürth', 'Erlangen', 'Zirndorf'])
    expect(linkableSurroundingCities(s).map((city) => city.id)).toEqual(['fuerth', 'erlangen', 'zirndorf'])
  })

  it('builds breadcrumbs from generated ancestors', () => {
    expect(breadcrumbs(site, '/rohrreinigung-fuerth/')).toEqual([
      { label: 'Startseite', href: '/' },
      { label: 'Einsatzgebiete', href: '/einsatzgebiete/' },
      { label: 'Fürth' },
    ])
    expect(breadcrumbs(site, '/')).toEqual([])
  })

  it('puts town pages at /rohrreinigung-{town}/ and keeps old URLs reachable', () => {
    expect(paths.city('fuerth')).toBe('/rohrreinigung-fuerth/')
    expect(validateRootPageSlug('rohrreinigung-test')).toMatch(/reserviert/)
    expect(toCloudflareRedirects(LEGACY_REDIRECTS)).toBe(
      '/einsatzgebiete/:slug/ /rohrreinigung-:slug/ 301\n/einsatzgebiete/:slug /rohrreinigung-:slug/ 301\n',
    )
  })

  it('builds breadcrumbs for nested, unknown and custom-labelled paths', () => {
    expect(breadcrumbs(site, '/ratgeber/abfluss-verstopft/').map((c) => c.label)).toEqual(['Startseite', 'Ratgeber', expect.any(String)])
    expect(breadcrumbs(site, '/unbekannt/seite/', 'Eigener Titel')).toEqual([
      { label: 'Startseite', href: '/' },
      { label: 'Eigener Titel' },
    ])
    expect(breadcrumbs(site, '/unbekannt/')).toEqual([{ label: 'Startseite', href: '/' }, { label: 'unbekannt' }])
    // a town page without an area directory in the build gets no intermediate crumb
    const registry = new RouteRegistry()
    registry.register({ path: '/rohrreinigung-fuerth/', kind: 'city', title: 'Fürth', label: 'Fürth', indexable: true })
    expect(breadcrumbs({ registry } as unknown as SiteModel, '/rohrreinigung-fuerth/').map((c) => c.label)).toEqual(['Startseite', 'Fürth'])
  })

  it('returns an empty population directory when no place may be listed', () => {
    const empty = { env: 'production', content: { regions: [], cities: [] }, cityHref: () => undefined } as unknown as SiteModel
    expect(populationDirectory(empty)).toEqual([])
  })

  it('previews places without coordinates without a distance', () => {
    const c = content()
    delete c.cities.find((x) => x.id === 'erlangen')!.location
    const s = buildSite(c, { env: 'production', siteUrl: SITE, now: NOW })
    expect(featuredCityLinks(s, ['erlangen'])[0]).toMatchObject({ label: 'Erlangen', distanceKm: undefined })
  })

  it('shows navigation items only for existing sections', () => {
    expect(primaryNavigation(site).map((l) => l.href)).toEqual(['/leistungen/', '/einsatzgebiete/', '/ratgeber/'])
  })
})

describe('SEO metadata', () => {
  it('builds titles without repeating the brand or exceeding the limit', () => {
    expect(buildPageTitle('Rohrreinigung Fürth', 'Testbetrieb')).toBe('Rohrreinigung Fürth | Testbetrieb')
    expect(buildPageTitle('Testbetrieb – Startseite', 'Testbetrieb')).toBe('Testbetrieb – Startseite')
    const long = 'Rohrreinigung Röthenbach an der Pegnitz – Abfluss und Kanal'
    expect(buildPageTitle(long, 'Testbetrieb Rohrtechnik')).toBe(long)
  })

  it('takes the first sentence without stopping at abbreviations, ordinals or quotes', () => {
    expect(firstSentence('Erster Satz. Zweiter Satz.')).toBe('Erster Satz.')
    expect(firstSentence('Was tun? Anrufen!')).toBe('Was tun?')
    expect(firstSentence('Halt! Weiter.')).toBe('Halt!')
    expect(firstSentence('Fett, z. B. Bratfett, setzt sich ab. Dann hilft Spülen.')).toBe('Fett, z. B. Bratfett, setzt sich ab.')
    expect(firstSentence('Nach § 9 Abs. 7 EWS prüfen Sie. Danach nicht.')).toBe('Nach § 9 Abs. 7 EWS prüfen Sie.')
    expect(firstSentence('Seit dem 1. Januar gilt das. Vorher nicht.')).toBe('Seit dem 1. Januar gilt das.')
    expect(firstSentence('Häuser von 1949 bis 1978. Wurden sie erneuert?')).toBe('Häuser von 1949 bis 1978.')
    expect(firstSentence('Rund ca. 20 Prozent. Rest.')).toBe('Rund ca. 20 Prozent.')
    expect(firstSentence('Er sagte: Gut. „Neu“ beginnt hier.')).toBe('Er sagte: Gut.')
    expect(firstSentence('kein satzende. klein weiter')).toBe('kein satzende. klein weiter')
    expect(firstSentence('  Nur  ein   Satz  ')).toBe('Nur ein Satz')
    expect(leadSentence(undefined)).toBeUndefined()
    expect(leadSentence([])).toBeUndefined()
    const block = (text: string) => ({ _type: 'block', _key: text.slice(0, 3), children: [{ _type: 'span', text }] })
    expect(leadSentence([block('   '), block('Im Keller staut es. Wir helfen.'), block('Zweiter Absatz.')] as never)).toBe(
      'Im Keller staut es.',
    )
  })

  it('truncates descriptions at word boundaries', () => {
    const description = buildMetaDescription(undefined, 'wort '.repeat(60))
    expect(description.length).toBeLessThanOrEqual(160)
    expect(description.endsWith('…')).toBe(true)
  })

  it('creates self-referencing canonical URLs', () => {
    expect(canonicalUrl('https://www.example.de/', '/einsatzgebiete/Fuerth')).toBe('https://www.example.de/einsatzgebiete/fuerth/')
    expect(canonicalUrl('https://www.example.de', '/')).toBe('https://www.example.de/')
  })

  it('maps indexability to robots directives', () => {
    expect(robotsDirective(true)).toContain('index, follow')
    expect(robotsDirective(false)).toBe('noindex, nofollow')
    expect(robotsTxt(false, SITE)).toBe('User-agent: *\nDisallow: /\n')
    expect(robotsTxt(true, SITE)).toContain('Sitemap: https://www.example.de/sitemap.xml')
  })

  it('emits organization data only for a verified identity and only verified addresses', () => {
    expect(organizationJsonLd(settings(), SITE, false)).toBeNull()
    const org = organizationJsonLd(settings({ address: { street: 'Teststr. 1', postalCode: '90402', city: 'Nürnberg' } }), SITE, true)
    expect(org).not.toHaveProperty('address')
    expect(org).toHaveProperty('@type', 'Organization')
    // a confirmed flag without an address is still no local business
    expect(organizationJsonLd(settings({ address: undefined, addressVerified: true }), SITE, true)).toHaveProperty('@type', 'Organization')
    const verified = organizationJsonLd(
      settings({ address: { street: 'Teststr. 1', postalCode: '90402', city: 'Nürnberg' }, addressVerified: true }),
      SITE,
      true,
    )
    expect(verified).toHaveProperty('@type', 'HomeAndConstructionBusiness')
    expect(verified).toMatchObject({
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Teststr. 1',
        postalCode: '90402',
        addressLocality: 'Nürnberg',
        addressCountry: 'DE',
      },
    })
  })

  it('describes the contact page and names the business only for a verified identity', () => {
    const base = { siteUrl: SITE, path: '/kontakt/', name: 'Kontakt – 24 h erreichbar', identityVerified: false }
    const unverified = contactPageJsonLd(base)
    expect(unverified).toMatchObject({
      '@type': 'ContactPage',
      name: 'Kontakt – 24 h erreichbar',
      url: 'https://www.example.de/kontakt/',
      inLanguage: 'de-DE',
    })
    expect(unverified).not.toHaveProperty('about')
    expect(unverified).not.toHaveProperty('description')
    const verified = contactPageJsonLd({ ...base, description: 'Rufen Sie an.', identityVerified: true })
    expect(verified).toHaveProperty('about', { '@id': 'https://www.example.de/#organization' })
    expect(verified).toHaveProperty('description', 'Rufen Sie an.')
  })

  it('escapes JSON-LD for inline scripts', () => {
    expect(serializeJsonLd({ a: '</script><b>' })).not.toContain('</script>')
  })

  it('writes a sitemap with absolute URLs', () => {
    const xml = sitemapXml([{ path: '/rohrreinigung-fuerth/', lastModified: '2026-11-21T10:00:00Z' }], SITE)
    expect(xml).toContain('<loc>https://www.example.de/rohrreinigung-fuerth/</loc><lastmod>2026-11-21</lastmod>')
  })
})

describe('customer reviews', () => {
  const review = (overrides: Partial<Review> = {}): Review => ({
    id: 'r1',
    authorName: 'Kerstin W.',
    rating: 5,
    text: 'Termin eingehalten, Ursache erklärt.',
    source: 'direct',
    verified: true,
    consentGiven: true,
    status: 'approved',
    ...overrides,
  })

  it('publishes only consented, verified and approved reviews in production', () => {
    expect(isReviewPublishable(review(), 'production')).toBe(true)
    expect(isReviewPublishable(review({ verified: false }), 'production')).toBe(false)
    expect(isReviewPublishable(review({ status: 'in_review' }), 'production')).toBe(false)
    expect(isReviewPublishable(review({ consentGiven: false }), 'preview')).toBe(false)
    expect(isReviewPublishable(review({ verified: false, status: 'draft' }), 'preview')).toBe(true)
  })

  it('rejects invalid ratings and placeholder texts', () => {
    expect(isReviewPublishable(review({ rating: 6 }), 'preview')).toBe(false)
    expect(isReviewPublishable(review({ rating: 4.5 }), 'preview')).toBe(false)
    expect(isReviewPublishable(review({ text: '[PLATZHALTER]' }), 'preview')).toBe(false)
  })

  it('calculates the summary only from shown reviews', () => {
    expect(summarizeReviews([])).toEqual({ count: 0 })
    expect(summarizeReviews([review({ rating: 5 }), review({ rating: 4 }), review({ rating: 4 })])).toEqual({ count: 3, average: 4.3 })
  })

  it('never shows reviews that are not publishable in the site model', () => {
    const c = content({ reviews: [review(), review({ id: 'r2', verified: false })] })
    expect(buildSite(c, { env: 'production', siteUrl: SITE, now: NOW }).reviews.map((r) => r.id)).toEqual(['r1'])
  })

  it('builds initials for avatars', () => {
    expect(initials('Kerstin W.')).toBe('KW')
    expect(initials('Markus')).toBe('M')
  })
})

describe('SERP width estimate', () => {
  // Reference values measured in a browser canvas (Arial 20 px / 14 px).
  it('matches browser measurements for titles and descriptions', async () => {
    const { titleWidthPx, descriptionWidthPx } = await import('../src/serp')
    expect(Math.abs(titleWidthPx('Rohrreinigung Fürth – Abfluss, Kanal & Kamera') - 422)).toBeLessThanOrEqual(3)
    expect(Math.abs(titleWidthPx('Rohrreinigung Erlangen – Abfluss & Kanal') - 375)).toBeLessThanOrEqual(3)
    expect(
      Math.abs(
        descriptionWidthPx(
          'Kanalinspektion mit TV-Kamera: wann sie sinnvoll ist, welche Prüfpflichten in Bayern gelten können und was ein Inspektionsbericht enthält.',
        ) - 861,
      ),
    ).toBeLessThanOrEqual(5)
  })

  it('adds the brand only when the title still fits into Google’s width', () => {
    expect(buildPageTitle('Rohrreinigung Erlangen – Abfluss & Kanal', 'Muster')).toBe('Rohrreinigung Erlangen – Abfluss & Kanal | Muster')
    expect(buildPageTitle('Kanalreinigung Nürnberg – Grundleitung & Hausanschluss', 'Musterfirma Rohrtechnik')).toBe(
      'Kanalreinigung Nürnberg – Grundleitung & Hausanschluss',
    )
  })
})

describe('business identity rules', () => {
  const codes = (overrides: Partial<SiteSettings>) => validateBusinessIdentity(settings(overrides)).issues.map((i) => i.code)

  it('accepts a complete identity without any issue', () => {
    const report = validateBusinessIdentity(settings({ openingHoursVerified: true }))
    expect(report.issues.map((i) => i.code)).toEqual([])
    expect(report.passes).toBe(true)
  })

  it('treats blank or placeholder names as missing', () => {
    expect(codes({ brandName: '   ' })).toContain('brand_missing')
    expect(codes({ brandName: '  Noris Rohrservice  ' })).toContain('brand_placeholder')
    expect(codes({ legalName: '' })).toContain('legal_name_missing')
    expect(codes({ legalName: '   ' })).toContain('legal_name_missing')
    expect(codes({ legalName: '[FIRMA] GmbH' })).toContain('legal_name_missing')
  })

  it('requires a complete E.164 phone number', () => {
    expect(codes({ phoneE164: undefined })).toContain('phone_missing')
    expect(codes({ phoneE164: '0911123456' })).toContain('phone_missing')
    expect(codes({ phoneE164: 'x+49911123456' })).toContain('phone_missing')
    expect(codes({ phoneE164: '+49911123456x' })).toContain('phone_missing')
    expect(codes({ phoneE164: '+4915111268299' })).not.toContain('phone_missing')
  })

  it('requires a plausible e-mail address', () => {
    for (const email of [undefined, 'kein-mailformat', 'a@b', ' a@b.de', 'a@b.de '])
      expect(codes({ email }), String(email)).toContain('email_missing')
    expect(codes({ email: 'info@rohr.example.org' })).not.toContain('email_missing')
  })

  it('requires a disclosure text for intermediaries', () => {
    expect(codes({ businessModel: 'intermediary', intermediaryDisclosure: '   ' })).toContain('intermediary_disclosure_missing')
    expect(codes({ businessModel: 'intermediary', intermediaryDisclosure: 'Wir vermitteln Aufträge an Partnerbetriebe.' })).not.toContain(
      'intermediary_disclosure_missing',
    )
  })

  it('explains every issue in German', () => {
    const report = validateBusinessIdentity(
      settings({ brandName: '', legalName: '', phoneE164: undefined, email: undefined, businessModel: 'unconfirmed' }),
    )
    expect(report.issues.length).toBeGreaterThanOrEqual(5)
    for (const issue of report.issues) expect(issue.message.length, issue.code).toBeGreaterThan(15)
    const placeholders = validateBusinessIdentity(
      settings({ brandName: PLACEHOLDER_IDENTITY.brandName, phoneE164: PLACEHOLDER_IDENTITY.phoneE164, email: PLACEHOLDER_IDENTITY.email }),
    )
    for (const issue of placeholders.issues) expect(issue.message.length, issue.code).toBeGreaterThan(15)
  })
})

describe('slug rules', () => {
  it('transliterates every German special character', () => {
    expect(normalizeSlug('Ärger Öl Übel ä ö ü ß ẞ')).toBe('aerger-oel-uebel-ae-oe-ue-ss-ss')
  })

  it('trims hyphens and keeps slugs within the maximum length', () => {
    expect(normalizeSlug('--Fürth!!--')).toBe('fuerth')
    const long = normalizeSlug('a'.repeat(79) + ' bbb')
    expect(long).toBe('a'.repeat(79))
    expect(isValidSlug('')).toBe(false)
    expect(isValidSlug('a'.repeat(80))).toBe(true)
    expect(isValidSlug('a'.repeat(81))).toBe(false)
    expect(isValidSlug('Fuerth')).toBe(false)
  })

  it('reserves every application segment and the town page prefix', () => {
    for (const slug of [
      'leistungen',
      'einsatzgebiete',
      'ratgeber',
      'notdienst',
      'api',
      'admin',
      'studio',
      'sitemap',
      'sitemap-xml',
      'robots',
      'robots-txt',
      '404',
      '_astro',
      'rohrreinigung-fuerth',
    ])
      expect(isReservedRootSlug(slug), slug).toBe(true)
    expect(isReservedRootSlug('ueber-uns')).toBe(false)
  })
})
