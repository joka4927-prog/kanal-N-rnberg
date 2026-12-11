import { describe, expect, it } from 'vitest'
import {
  BRAND_PLACEHOLDER,
  PLACEHOLDER_IDENTITY,
  ProductionReadinessError,
  buildSite,
  contactEmail,
  townContactEmail,
  copyrightName,
  findPlaceholder,
  legalReviewWaived,
  siteRobotsTxt,
  sitemapEntries,
  validateBusinessIdentity,
  validateRootPageSlug,
  type CityLandingPage,
  type Review,
  type SiteContent,
  type SiteEnvironment,
  type SiteModel,
  type SiteSettings,
  type StaticPage,
} from '../src'
import { content, countedWords, landingPage, legalPage, paragraph, post, service, settings } from './factories'

const SITE = 'https://www.example.de'
const NOW = new Date('2026-11-30T12:00:00Z')

const build = (c: SiteContent, env: SiteEnvironment = 'production', now: Date = NOW) => buildSite(c, { env, siteUrl: SITE, now })

/** The problems of the ProductionReadinessError a production build of `c` throws. */
function readinessProblems(c: SiteContent): readonly string[] {
  let thrown: unknown
  try {
    build(c, 'production')
  } catch (error) {
    thrown = error
  }
  expect(thrown).toBeInstanceOf(ProductionReadinessError)
  const { problems, message } = thrown as ProductionReadinessError
  for (const problem of problems) {
    expect(problem.trim()).not.toBe('')
    expect(message).toContain(problem)
  }
  return problems
}

/** Reason why `entity` is missing from the build; every exclusion must be explained. */
function exclusion(site: SiteModel, entity: string): string {
  const entry = site.excluded.find((e) => e.entity === entity)
  expect(entry, `${entity} should be excluded`).toBeDefined()
  expect(entry!.reason.trim(), `reason for ${entity}`).not.toBe('')
  return entry!.reason
}

const identityErrors = (s: SiteSettings) =>
  validateBusinessIdentity(s)
    .issues.filter((i) => i.severity === 'error')
    .map((i) => i.message)

/** Copy of a landing page with every occurrence of one city name swapped for another. */
function swapCity(page: CityLandingPage, from: string, to: string, id: string, cityId: string): CityLandingPage {
  return { ...(JSON.parse(JSON.stringify(page).replaceAll(from, to)) as CityLandingPage), id, cityId }
}

describe('production readiness', () => {
  it('lists every blocker of an unfinished site in one error, identity errors first', () => {
    const unfinished = settings({
      brandName: '',
      legalName: '',
      phoneE164: undefined,
      email: undefined,
      businessModel: 'unconfirmed',
      openingHours: [{ label: 'Mo–Fr', hours: '7–18 Uhr' }],
    })
    const c = content({ settings: unfinished, pages: [] })
    c.home.status = 'draft'
    const problems = readinessProblems(c)
    const identity = identityErrors(unfinished)
    expect(identity).toHaveLength(5)
    expect(problems).toHaveLength(identity.length + 3)
    expect(problems.slice(0, 5)).toEqual(identity)
    // the opening-hours warning is not a blocker
    const warning = validateBusinessIdentity(unfinished).issues.find((i) => i.code === 'opening_hours_unverified')!
    expect(problems).not.toContain(warning.message)
    expect(problems[5]).toContain('/impressum/')
    expect(problems[6]).toContain('/datenschutz/')
    expect(problems[7]).toContain('Startseite')
  })

  it.each<[string, Partial<SiteSettings>]>([
    ['missing brand', { brandName: '' }],
    ['placeholder brand token', { brandName: '[FIRMA]' }],
    ['stand-in brand', { brandName: PLACEHOLDER_IDENTITY.brandName }],
    ['missing legal name', { legalName: '  ' }],
    ['missing phone', { phoneE164: undefined }],
    ['stand-in phone', { phoneE164: PLACEHOLDER_IDENTITY.phoneE164 }],
    ['missing e-mail', { email: undefined }],
    ['stand-in e-mail', { email: PLACEHOLDER_IDENTITY.email }],
    ['unconfirmed business model', { businessModel: 'unconfirmed' }],
    ['intermediary without disclosure', { businessModel: 'intermediary' }],
  ])('blocks production on its own: %s', (_, overrides) => {
    const s = settings(overrides)
    const expected = identityErrors(s)
    expect(expected).toHaveLength(1)
    expect(readinessProblems(content({ settings: s }))).toEqual(expected)
  })

  it.each<[string, (pages: StaticPage[]) => void]>([
    ['missing', (pages) => pages.splice(0, 1)],
    ['not approved', (pages) => (pages[0]!.status = 'in_review')],
    ['a draft', (pages) => (pages[0]!.status = 'draft')],
    ['without legal review', (pages) => (pages[0]!.legalReviewCompleted = false)],
    ['incomplete', (pages) => (pages[0]!.body = paragraph(countedWords(20)))],
  ])('blocks production while the Impressum is %s', (_, change) => {
    const pages = [legalPage('impressum'), legalPage('datenschutz')]
    change(pages)
    const problems = readinessProblems(content({ pages }))
    expect(problems).toHaveLength(1)
    expect(problems[0]).toContain('/impressum/')
  })

  it.each(['draft', 'in_review', 'archived'] as const)('blocks production while the homepage is %s', (status) => {
    const c = content()
    c.home.status = status
    const problems = readinessProblems(c)
    expect(problems).toHaveLength(1)
    expect(problems[0]).toContain('Startseite')
  })

  it('lets warnings through: unconfirmed opening hours do not block production', () => {
    const s = settings({ openingHours: [{ label: 'Mo–Fr', hours: '7–18 Uhr' }], openingHoursVerified: false })
    const site = build(content({ settings: s }))
    expect(site.identity.passes).toBe(true)
    expect(site.identity.issues.map((i) => i.code)).toEqual(['opening_hours_unverified'])
  })

  it('builds an unfinished site in preview and development, never indexable', () => {
    const c = content({ settings: settings({ brandName: '', phoneE164: undefined }), pages: [] })
    c.home.status = 'draft'
    for (const env of ['preview', 'development'] as const) {
      const site = build(c, env)
      expect(site.pages).toEqual([])
      expect(site.registry.has('/impressum/')).toBe(false)
      expect(site.registry.indexable()).toEqual([])
    }
  })
})

describe('what crawlers may read', () => {
  const PRODUCTION_ROBOTS = ['User-agent: *', 'Allow: /', '', 'Sitemap: https://www.example.de/sitemap.xml', '']
  const PREVIEW_ROBOTS = [
    'User-agent: Googlebot',
    'Allow: /',
    '',
    'User-agent: *',
    'Disallow: /',
    '',
    'Sitemap: https://www.example.de/sitemap.xml',
    '',
  ]
  it.each([
    ['production', true, PRODUCTION_ROBOTS],
    ['preview', false, PREVIEW_ROBOTS],
    ['preview', true, PRODUCTION_ROBOTS],
    ['development', false, ['User-agent: *', 'Disallow: /', '']],
  ] as const)('robots.txt in %s (indexing %s)', (env, indexing, lines) => {
    expect(siteRobotsTxt({ env, indexing, siteUrl: 'https://www.example.de//' }).split(String.fromCharCode(10))).toEqual(lines)
  })

  it('lists the pages of the preview in its sitemap although none of them is indexable', () => {
    const site = build(content(), 'preview')
    expect(site.registry.indexable()).toEqual([])
    expect(sitemapEntries(site).map((e) => e.path)).toEqual(site.registry.all().map((e) => e.path))
    expect(sitemapEntries(site).map((e) => e.path)).toContain('/rohrreinigung-fuerth/')
  })

  it('lists only indexable pages in production and nothing in development', () => {
    const site = build(content())
    site.registry.register({ path: '/nur-intern/', kind: 'page', title: 'Intern', indexable: false })
    const paths = sitemapEntries(site).map((e) => e.path)
    expect(paths).toContain('/rohrreinigung-fuerth/')
    expect(paths).not.toContain('/nur-intern/')
    expect(sitemapEntries(build(content(), 'development'))).toEqual([])
  })
})

describe('a preview opened to search engines (owner, 2026-12-06)', () => {
  const open = (c: SiteContent, env: SiteEnvironment = 'preview') => buildSite(c, { env, siteUrl: SITE, now: NOW, previewIndexing: true })
  const indexed = (site: SiteModel) => site.registry.indexable().map((e) => e.path)

  it('indexes every page, also those still in review, and lists them in the sitemap', () => {
    const c = content()
    c.home.status = 'in_review'
    for (const item of [...c.services, ...c.landingPages, ...c.posts, ...c.pages]) item.status = 'in_review'
    const site = open(c)
    expect(site.indexing).toBe(true)
    expect(indexed(site)).toEqual(site.registry.all().map((e) => e.path))
    expect(indexed(site)).toEqual(
      expect.arrayContaining(['/', '/einsatzgebiete/', '/leistungen/', '/notdienst/', '/ratgeber/', '/impressum/']),
    )
    expect(sitemapEntries(site).map((e) => e.path)).toEqual(indexed(site))
    expect(siteRobotsTxt(site).split(String.fromCharCode(10)).slice(0, 2)).toEqual(['User-agent: *', 'Allow: /'])
  })

  it('keeps pages that fail their quality check out of search engines', () => {
    const placeholder = paragraph('Betreiber: [FIRMENNAME]')
    const c = content({
      services: [
        service('svc-rohr', 'rohrreinigung'),
        service('svc-kanal', 'kanalreinigung', { metaDescription: '' }),
        service('svc-notdienst', 'notdienst', { isEmergency: true, order: 90, metaDescription: '' }),
      ],
      posts: [post('post-a', 'abfluss-verstopft'), post('post-b', 'kanalinspektion', { body: placeholder })],
      pages: [legalPage('impressum', { body: placeholder }), legalPage('datenschutz')],
    })
    c.landingPages[1]!.metaDescription = ''
    c.landingPages[2]!.indexingAllowed = false
    const site = open(c)
    expect(site.registry.all().map((e) => e.path)).toEqual(
      expect.arrayContaining([
        '/leistungen/kanalreinigung/',
        '/notdienst/',
        '/ratgeber/kanalinspektion/',
        '/impressum/',
        '/rohrreinigung-zirndorf/',
      ]),
    )
    expect(indexed(site)).toEqual([
      '/',
      '/datenschutz/',
      '/einsatzgebiete/',
      '/leistungen/',
      '/leistungen/rohrreinigung/',
      '/ratgeber/',
      '/ratgeber/abfluss-verstopft/',
      '/rohrreinigung-fuerth/',
    ])
    expect(site.cityPages.map((p) => [p.city.id, p.indexable])).toEqual([
      ['erlangen', false],
      ['fuerth', true],
      ['zirndorf', false],
    ])
    expect(sitemapEntries(site).map((e) => e.path)).toEqual(indexed(site))
  })

  it('changes nothing in development and is not needed in production', () => {
    const development = open(content(), 'development')
    expect(development.indexing).toBe(false)
    expect(development.registry.indexable()).toEqual([])
    expect(build(content(), 'preview').indexing).toBe(false)
    expect(build(content()).indexing).toBe(true)
  })
})

describe('contact e-mail shown to visitors', () => {
  it.each([
    ['kontakt@kanalreinigung-zentrale.de', 'kontakt@kanalreinigung-zentrale.de'],
    ['  info@firma.de ', 'info@firma.de'],
    [PLACEHOLDER_IDENTITY.email, undefined],
    ['Kontakt@Example.com', undefined],
    ['keine-adresse', undefined],
    ['info@firma', undefined],
    ['in fo@firma.de', undefined],
    ['', undefined],
    [undefined, undefined],
  ])('%j → %j', (email, expected) => {
    expect(contactEmail({ email })).toBe(expected)
  })
})

describe('contact e-mail of a town (its own address first)', () => {
  const company = { email: 'kontakt@firma.de' }
  it.each([
    ['zirndorf@firma.de', 'zirndorf@firma.de'],
    [' lauf_an_der_pegnitz@firma.de ', 'lauf_an_der_pegnitz@firma.de'],
    ['keine-adresse', 'kontakt@firma.de'],
    ['   ', 'kontakt@firma.de'],
    ['', 'kontakt@firma.de'],
    [undefined, 'kontakt@firma.de'],
  ])('%j → %j', (email, expected) => {
    expect(townContactEmail({ email }, company)).toBe(expected)
  })

  it('has nothing to show when neither the town nor the company has a valid address', () => {
    expect(townContactEmail({ email: undefined }, { email: undefined })).toBeUndefined()
    expect(townContactEmail({ email: 'ungültig' }, { email: PLACEHOLDER_IDENTITY.email })).toBeUndefined()
  })

  it('keeps the town address even while the company address is a placeholder', () => {
    expect(townContactEmail({ email: 'roth@firma.de' }, { email: PLACEHOLDER_IDENTITY.email })).toBe('roth@firma.de')
  })
})

describe('brand', () => {
  it('keeps the visible placeholder token while no brand is confirmed', () => {
    const site = build(content({ settings: settings({ brandName: '' }) }), 'preview')
    expect(site.brand).toBe(BRAND_PLACEHOLDER)
    expect(findPlaceholder(site.brand)).toBe('[COMPANY_NAME]')
    expect(site.registry.get('/')?.title).toBe(BRAND_PLACEHOLDER)
  })

  it('shows the confirmed brand, trimmed, even when other identity data is still missing', () => {
    const site = build(content({ settings: settings({ brandName: '  Rohrprofi Franken  ', phoneE164: undefined }) }), 'preview')
    expect(site.brand).toBe('Rohrprofi Franken')
    expect(site.registry.get('/')?.title).toBe('Rohrprofi Franken')
  })

  it('shows the stand-in brand in preview (it is a name, not a missing value)', () => {
    expect(build(content({ settings: settings({ brandName: PLACEHOLDER_IDENTITY.brandName }) }), 'preview').brand).toBe(
      PLACEHOLDER_IDENTITY.brandName,
    )
  })
})

describe('copyright line', () => {
  it('names the copyright holder, otherwise the operator, otherwise the brand', () => {
    const name = (overrides: Partial<SiteSettings>) =>
      copyrightName(build(content({ settings: settings({ brandName: 'Rohrprofi', legalName: 'Muster GmbH', ...overrides }) }), 'preview'))
    expect(name({ copyrightHolder: 'Agentur Limited' })).toBe('Agentur Limited')
    expect(name({})).toBe('Muster GmbH')
    expect(name({ legalName: '' })).toBe('Rohrprofi')
  })

  it('does not replace the legal name that production requires', () => {
    const c = content({ settings: settings({ legalName: '', copyrightHolder: 'Agentur Limited' }) })
    expect(readinessProblems(c)).toHaveLength(1)
  })
})

describe('services in the site model', () => {
  it('lists published services by order, then title, and keeps the emergency service apart', () => {
    const c = content({
      settings: settings({ emergencyServiceConfirmed: true }),
      services: [
        service('svc-delta', 'kanalreinigung', { order: 10, title: 'Kanalreinigung' }),
        service('svc-alpha', 'kamera', { order: 30, title: 'Abflussreinigung' }),
        service('svc-charlie', 'hochdruck', { order: 10, title: 'Hochdruckspülung' }),
        service('svc-notdienst', 'notdienst', { isEmergency: true, order: 1 }),
        service('svc-rohr', 'rohrreinigung', { order: 20, title: 'Rohrreinigung' }),
      ],
    })
    const site = build(c)
    expect(site.services.map((s) => s.id)).toEqual(['svc-charlie', 'svc-delta', 'svc-rohr', 'svc-alpha'])
    expect(site.emergencyService?.id).toBe('svc-notdienst')
    expect(site.serviceHref('svc-notdienst')).toBe('/notdienst/')
    expect(site.serviceHref('svc-rohr')).toBe('/leistungen/rohrreinigung/')
  })

  it('hides services that are not approved in production and archived ones everywhere', () => {
    const c = content()
    c.services[0]!.status = 'in_review'
    const site = build(c)
    expect(site.services).toEqual([])
    expect(site.registry.has('/leistungen/rohrreinigung/')).toBe(false)
    expect(exclusion(site, 'service:rohrreinigung')).toContain('in_review')
    expect(site.serviceHref('svc-rohr')).toBeUndefined()

    expect(build(c, 'preview').services.map((s) => s.id)).toEqual(['svc-rohr'])
    c.services[0]!.status = 'archived'
    expect(exclusion(build(c, 'preview'), 'service:rohrreinigung')).toContain('archived')
  })

  it('hides services that fail the quality check in production only', () => {
    const c = content()
    c.services[0]!.summary = ''
    const site = build(c)
    expect(site.services).toEqual([])
    expect(site.registry.has('/leistungen/rohrreinigung/')).toBe(false)
    exclusion(site, 'service:rohrreinigung')
    expect(build(c, 'preview').services.map((s) => s.id)).toEqual(['svc-rohr'])
  })

  it('publishes the emergency service only after the business confirmed it', () => {
    const unconfirmed = build(content())
    expect(unconfirmed.emergencyService).toBeUndefined()
    expect(unconfirmed.registry.has('/notdienst/')).toBe(false)
    expect(unconfirmed.serviceHref('svc-notdienst')).toBeUndefined()
    exclusion(unconfirmed, 'service:notdienst')
    // preview shows it for review
    expect(build(content(), 'preview').emergencyService?.id).toBe('svc-notdienst')
  })

  it('accepts a city page that links only the confirmed emergency service', () => {
    const c = content({ settings: settings({ emergencyServiceConfirmed: true }) })
    c.landingPages[0]!.serviceIds = ['svc-notdienst']
    const site = build(c)
    expect(site.cityPages.map((p) => p.city.id)).toContain('fuerth')
    expect(site.serviceById.get('svc-notdienst')?.isEmergency).toBe(true)

    const unconfirmed = content()
    unconfirmed.landingPages[0]!.serviceIds = ['svc-notdienst']
    expect(build(unconfirmed).cityPages.map((p) => p.city.id)).not.toContain('fuerth')
  })

  it('creates the services overview only when a service is published, dated by the newest service', () => {
    const c = content({
      services: [
        service('svc-a', 'rohrreinigung', { order: 1, updatedAt: '2026-11-25T10:00:00Z' }),
        service('svc-b', 'kanalreinigung', { order: 2, updatedAt: '2026-11-01T10:00:00Z' }),
        service('svc-c', 'hochdruck', { order: 3, updatedAt: '2026-11-10T10:00:00Z' }),
      ],
    })
    expect(build(c).registry.get('/leistungen/')?.lastModified).toBe('2026-11-25T10:00:00Z')

    const none = content()
    none.services = none.services.filter((s) => s.isEmergency)
    none.landingPages = []
    const site = build(none, 'preview')
    expect(site.services).toEqual([])
    expect(site.registry.has('/leistungen/')).toBe(false)
  })
})

describe('city landing pages in the site model', () => {
  it('routes approved, confirmed, passing pages; indexable only in production with indexing allowed', () => {
    const c = content()
    c.landingPages[1]!.indexingAllowed = false
    const production = build(c)
    expect(production.cityPages.map((p) => [p.city.id, p.indexable])).toEqual([
      ['erlangen', true],
      ['fuerth', true],
      ['zirndorf', false],
    ])
    expect(production.isIndexable('/rohrreinigung-fuerth/')).toBe(true)
    expect(production.isIndexable('/rohrreinigung-zirndorf/')).toBe(false)
    const preview = build(c, 'preview')
    expect(preview.cityPages.every((p) => !p.indexable)).toBe(true)
    expect(preview.isIndexable('/rohrreinigung-fuerth/')).toBe(false)
  })

  it('lists city pages by rollout phase, then by name', () => {
    const c = content()
    c.cities.find((x) => x.id === 'fuerth')!.rolloutPhase = 2
    expect(build(c).cityPages.map((p) => p.city.name)).toEqual(['Erlangen', 'Zirndorf', 'Fürth'])
  })

  it('excludes nothing from a complete production build except the unconfirmed emergency service', () => {
    expect(build(content()).excluded.map((e) => e.entity)).toEqual(['service:notdienst'])
  })

  it('explains city pages hidden by their status', () => {
    const c = content()
    c.landingPages[0]!.status = 'in_review'
    const site = build(c)
    expect(exclusion(site, 'cityLandingPage:lp-fuerth')).toContain('in_review')
    expect(site.cityHref('fuerth')).toBeUndefined()
  })

  it('skips a page whose city does not exist instead of failing the build', () => {
    const c = content()
    c.landingPages.push(landingPage('lp-geist', 'geisterstadt', 'Geisterstadt', 'omega'))
    for (const env of ['production', 'preview'] as const) {
      const site = build(c, env)
      exclusion(site, 'cityLandingPage:lp-geist')
      expect(site.cityPages).toHaveLength(3)
      expect(site.reports.find((r) => r.entity === 'cityLandingPage:lp-geist')?.issues.map((i) => i.code)).toEqual(['city_missing'])
    }
  })

  it('never gives the primary city a landing page, not even in preview', () => {
    const c = content()
    c.landingPages.push(landingPage('lp-nbg', 'nuernberg', 'Nürnberg', 'delta'))
    const site = build(c, 'preview')
    exclusion(site, 'cityLandingPage:nuernberg')
    expect(site.primaryCity?.id).toBe('nuernberg')
    expect(site.cityHref('nuernberg')).toBe('/')
    expect(site.registry.has('/rohrreinigung-nuernberg/')).toBe(false)
  })

  it('never shows pages of towns the business does not serve, while unverified towns appear in preview only', () => {
    const c = content()
    c.cities.find((x) => x.id === 'zirndorf')!.coverage = 'not_served'
    c.cities.find((x) => x.id === 'erlangen')!.coverage = 'unverified'
    const preview = build(c, 'preview')
    expect(preview.cityPages.map((p) => p.city.id)).toEqual(['erlangen', 'fuerth'])
    const notServed = exclusion(preview, 'cityLandingPage:zirndorf')
    expect(preview.registry.has('/rohrreinigung-zirndorf/')).toBe(false)

    const production = build(c)
    expect(production.cityPages.map((p) => p.city.id)).toEqual(['fuerth'])
    const unverified = exclusion(production, 'cityLandingPage:erlangen')
    expect(unverified).not.toBe(notServed)
  })

  it('hides pages that fail the quality check in production only', () => {
    const c = content()
    c.landingPages[2]!.faqs = []
    const site = build(c)
    expect(site.cityPages.map((p) => p.city.id)).toEqual(['fuerth', 'zirndorf'])
    exclusion(site, 'cityLandingPage:erlangen')
    expect(build(c, 'preview').cityPages.map((p) => p.city.id)).toEqual(['erlangen', 'fuerth', 'zirndorf'])
  })

  it('blocks both pages of a name-swapped pair and names the other town in each report', () => {
    const c = content()
    c.landingPages[1] = swapCity(c.landingPages[0]!, 'Fürth', 'Zirndorf', 'lp-zirndorf', 'zirndorf')
    const site = build(c)
    expect(site.cityPages.map((p) => p.city.id)).toEqual(['erlangen'])
    exclusion(site, 'cityLandingPage:fuerth')
    exclusion(site, 'cityLandingPage:zirndorf')

    const duplicateMessage = (entity: string) => {
      const issues = site.reports.find((r) => r.entity === entity)!.issues.filter((i) => i.code === 'near_duplicate')
      expect(issues, entity).toHaveLength(1)
      return issues[0]!.message
    }
    expect(duplicateMessage('cityLandingPage:fuerth')).toContain('Zirndorf')
    expect(duplicateMessage('cityLandingPage:fuerth')).not.toContain('lp-zirndorf')
    expect(duplicateMessage('cityLandingPage:zirndorf')).toContain('Fürth')
    expect(duplicateMessage('cityLandingPage:zirndorf')).not.toContain('lp-fuerth')
    expect(site.reports.find((r) => r.entity === 'cityLandingPage:erlangen')!.passes).toBe(true)

    // preview still shows both for editing
    expect(build(c, 'preview').cityPages.map((p) => p.city.id)).toEqual(['erlangen', 'fuerth', 'zirndorf'])
  })
})

describe('blog posts in the site model', () => {
  it('lists posts newest first by publication date, not by last edit', () => {
    const c = content({
      posts: [
        post('post-old', 'alt', { publishedAt: '2026-10-01T08:00:00Z', updatedAt: '2026-11-28T08:00:00Z' }),
        post('post-new', 'neu', { publishedAt: '2026-11-20T08:00:00Z', updatedAt: '2026-11-20T08:00:00Z' }),
        post('post-mid', 'mitte', { publishedAt: '2026-11-01T08:00:00Z', updatedAt: '2026-11-01T08:00:00Z' }),
      ],
    })
    const site = build(c)
    expect(site.posts.map((p) => p.id)).toEqual(['post-new', 'post-mid', 'post-old'])
    expect(site.registry.get('/ratgeber/')?.lastModified).toBe('2026-11-20T08:00:00Z')
    expect(site.registry.get('/ratgeber/alt/')?.lastModified).toBe('2026-11-28T08:00:00Z')
  })

  it('dates unpublished drafts in preview by their last edit', () => {
    const c = content({
      posts: [
        post('post-a', 'a', { publishedAt: '2026-11-10T08:00:00Z' }),
        post('post-draft', 'entwurf', { status: 'draft', publishedAt: undefined, updatedAt: '2026-11-15T08:00:00Z' }),
      ],
    })
    const site = build(c, 'preview')
    expect(site.posts.map((p) => p.id)).toEqual(['post-draft', 'post-a'])
    expect(site.registry.get('/ratgeber/')?.lastModified).toBe('2026-11-15T08:00:00Z')
  })

  it('hides posts that are not approved in production', () => {
    const c = content()
    c.posts[1]!.status = 'draft'
    const site = build(c)
    expect(site.posts.map((p) => p.id)).toEqual(['post-a'])
    expect(exclusion(site, 'blogPost:kanalinspektion')).toContain('draft')
    expect(site.postHref('post-b')).toBeUndefined()
    expect(build(c, 'preview').posts.map((p) => p.id)).toEqual(['post-b', 'post-a'])
  })

  it('publishes a post at its publication time, not before', () => {
    const at = content({ posts: [post('p', 'termin', { publishedAt: NOW.toISOString() })] })
    expect(build(at).posts.map((p) => p.id)).toEqual(['p'])
    const later = content({ posts: [post('p', 'termin', { publishedAt: new Date(NOW.getTime() + 1000).toISOString() })] })
    const site = build(later)
    expect(site.posts).toEqual([])
    expect(site.registry.has('/ratgeber/')).toBe(false)
    exclusion(site, 'blogPost:termin')
  })

  it('needs a publication date in production', () => {
    const site = build(content({ posts: [post('p', 'ohne-datum', { publishedAt: undefined })] }))
    expect(site.posts).toEqual([])
    exclusion(site, 'blogPost:ohne-datum')
  })

  it('compares against the build time given, else the current time', () => {
    const c = content({ posts: [post('p', 'termin', { publishedAt: '2026-11-10T08:00:00Z' })] })
    expect(build(c, 'production', new Date('2026-01-01T00:00:00Z')).posts).toEqual([])
    const withoutNow = (publishedAt: string) =>
      buildSite(content({ posts: [post('p', 'x', { publishedAt })] }), { env: 'production', siteUrl: SITE }).posts.length
    expect(withoutNow('2000-01-01T00:00:00Z')).toBe(1)
    expect(withoutNow('2999-01-01T00:00:00Z')).toBe(0)
  })

  it('hides posts that fail the quality check in production only', () => {
    const c = content()
    c.posts[0]!.body = paragraph(countedWords(100))
    const site = build(c)
    expect(site.posts.map((p) => p.id)).toEqual(['post-b'])
    exclusion(site, 'blogPost:abfluss-verstopft')
    expect(build(c, 'preview').posts.map((p) => p.id)).toEqual(['post-b', 'post-a'])
  })

  it('creates the Ratgeber overview only when a post is published', () => {
    expect(build(content({ posts: [] })).registry.has('/ratgeber/')).toBe(false)
  })
})

describe('static pages in the site model', () => {
  it.each(['leistungen', 'rohrreinigung-fuerth', 'Über-uns'])('never routes the root slug %s, in any environment', (slug) => {
    const page = legalPage(slug, { kind: 'company' })
    for (const env of ['production', 'preview'] as const) {
      const site = build(content({ pages: [legalPage('impressum'), legalPage('datenschutz'), page] }), env)
      expect(exclusion(site, `page:${slug}`)).toBe(validateRootPageSlug(slug))
      expect(site.pages.map((p) => p.slug)).toEqual(['impressum', 'datenschutz'])
    }
  })

  it('hides pages that are not approved in production', () => {
    const draft = legalPage('ueber-uns', { kind: 'company', status: 'draft' })
    const site = build(content({ pages: [legalPage('impressum'), legalPage('datenschutz'), draft] }))
    expect(exclusion(site, 'page:ueber-uns')).toContain('draft')
    expect(site.pageHref('ueber-uns')).toBeUndefined()
    expect(build(content({ pages: [draft] }), 'preview').pageHref('ueber-uns')).toBe('/ueber-uns/')
  })

  it('hides a non-legal page that fails the quality check without blocking the build', () => {
    const page = legalPage('ueber-uns', { kind: 'company', title: 'Über uns TODO' })
    const site = build(content({ pages: [legalPage('impressum'), legalPage('datenschutz'), page] }))
    exclusion(site, 'page:ueber-uns')
    expect(site.pages.map((p) => p.slug)).toEqual(['impressum', 'datenschutz'])
    expect(site.pageHref('impressum')).toBe('/impressum/')
    expect(site.pageHref('ueber-uns')).toBeUndefined()
  })
})

describe('legal pages before the lawyer’s review (owner, 2026-12-11: „i want them indexable“)', () => {
  const pending = (slug: string, overrides: Partial<StaticPage> = {}) => legalPage(slug, { legalReviewCompleted: false, ...overrides })
  const open = (c: SiteContent) => buildSite(c, { env: 'preview', siteUrl: SITE, now: NOW, previewIndexing: true })
  const indexed = (site: SiteModel) => site.registry.indexable().map((e) => e.path)

  it('are indexed on an open preview when only the review is missing, and listed in the sitemap', () => {
    const site = open(content({ pages: [pending('impressum'), pending('datenschutz'), pending('agb')] }))
    expect(indexed(site)).toEqual(expect.arrayContaining(['/impressum/', '/datenschutz/', '/agb/']))
    expect(sitemapEntries(site).map((e) => e.path)).toEqual(expect.arrayContaining(['/impressum/', '/datenschutz/', '/agb/']))
    // the report still names the open review
    expect(site.reports.find((r) => r.entity === 'page:impressum')?.passes).toBe(false)
  })

  it('stay out of Google with a placeholder or a missing text, also on the open preview', () => {
    const site = open(
      content({
        pages: [pending('impressum', { intro: 'Inhaber: [INHABER]' }), pending('datenschutz', { body: paragraph(countedWords(10)) })],
      }),
    )
    expect(indexed(site)).not.toContain('/impressum/')
    expect(indexed(site)).not.toContain('/datenschutz/')
    expect(site.pageHref('impressum')).toBe('/impressum/')
  })

  it('are not indexed on a closed preview', () => {
    const site = build(content({ pages: [pending('impressum'), pending('datenschutz')] }), 'preview')
    expect(indexed(site)).toEqual([])
  })

  it('still stop the production build without the review', () => {
    expect(readinessProblems(content({ pages: [pending('impressum'), legalPage('datenschutz')] }))).toEqual(
      expect.arrayContaining([expect.stringContaining('/impressum/')]),
    )
  })

  it('waives only the review, only outside production and only when it is the sole error', () => {
    const report = (codes: string[], severity: 'error' | 'warning' = 'error') => ({
      entity: 'page:impressum',
      passes: severity !== 'error' || codes.length === 0,
      issues: codes.map((code) => ({ code, severity, message: code })),
    })
    expect(legalReviewWaived(report(['legal_review_pending']), 'preview')).toBe(true)
    expect(legalReviewWaived(report(['legal_review_pending']), 'development')).toBe(true)
    expect(legalReviewWaived(report(['legal_review_pending']), 'production')).toBe(false)
    expect(legalReviewWaived(report(['legal_review_pending', 'placeholder_text']), 'preview')).toBe(false)
    expect(legalReviewWaived(report(['legal_text_missing']), 'preview')).toBe(false)
    expect(legalReviewWaived(report([]), 'preview')).toBe(false)
    expect(legalReviewWaived(report(['legal_review_pending'], 'warning'), 'preview')).toBe(false)
  })
})

describe('route registry and lookups', () => {
  it('registers every generated page with its kind and a title', () => {
    const site = build(content({ settings: settings({ emergencyServiceConfirmed: true }) }))
    expect(site.registry.all().map((e) => [e.path, e.kind])).toEqual([
      ['/', 'home'],
      ['/datenschutz/', 'page'],
      ['/einsatzgebiete/', 'areas'],
      ['/impressum/', 'page'],
      ['/leistungen/', 'services'],
      ['/leistungen/rohrreinigung/', 'service'],
      ['/notdienst/', 'emergency'],
      ['/ratgeber/', 'blog'],
      ['/ratgeber/abfluss-verstopft/', 'post'],
      ['/ratgeber/kanalinspektion/', 'post'],
      ['/rohrreinigung-erlangen/', 'city'],
      ['/rohrreinigung-fuerth/', 'city'],
      ['/rohrreinigung-zirndorf/', 'city'],
    ])
    for (const entry of site.registry.all()) expect(entry.title.trim(), entry.path).not.toBe('')
    expect(site.registry.get('/')?.label?.trim()).toBeTruthy()
    expect(site.registry.get('/rohrreinigung-fuerth/')).toMatchObject({ documentId: 'lp-fuerth', label: 'Fürth' })
  })

  it('resolves links only to pages that exist in this build', () => {
    const site = build(content())
    expect(site.cityHref('nuernberg')).toBe('/')
    expect(site.cityHref('fuerth')).toBe('/rohrreinigung-fuerth/')
    expect(site.cityHref('stein')).toBeUndefined()
    expect(site.cityHref('gibt-es-nicht')).toBeUndefined()
    expect(site.serviceHref('gibt-es-nicht')).toBeUndefined()
    expect(site.postHref('post-a')).toBe('/ratgeber/abfluss-verstopft/')
    expect(site.postHref('gibt-es-nicht')).toBeUndefined()
    expect(site.pageHref('impressum')).toBe('/impressum/')
    expect(site.pageHref('gibt-es-nicht')).toBeUndefined()
    expect(site.isIndexable('/gibt-es-nicht/')).toBe(false)
  })

  it('stores the site URL without trailing slashes', () => {
    expect(buildSite(content(), { env: 'production', siteUrl: `${SITE}///`, now: NOW }).siteUrl).toBe(SITE)
  })

  it('reports the quality of every checked entity, including excluded ones', () => {
    const c = content()
    c.posts[0]!.status = 'draft'
    expect(build(c).reports.map((r) => r.entity)).toEqual([
      'siteSettings',
      'service:rohrreinigung',
      'service:notdienst',
      'cityLandingPage:fuerth',
      'cityLandingPage:zirndorf',
      'cityLandingPage:erlangen',
      'blogPost:abfluss-verstopft',
      'blogPost:kanalinspektion',
      'page:impressum',
      'page:datenschutz',
    ])
  })
})

describe('reviews in the site model', () => {
  const review = (id: string, date: string | undefined): Review => ({
    id,
    authorName: 'Kerstin W.',
    rating: 5,
    text: 'Termin eingehalten, Ursache erklärt.',
    date,
    source: 'direct',
    verified: true,
    consentGiven: true,
    status: 'approved',
  })

  it('shows publishable reviews newest first, undated ones last', () => {
    const c = content({
      reviews: [
        review('r-old', '2026-09-01'),
        review('r-undated', undefined),
        { ...review('r-hidden', '2026-11-30'), consentGiven: false },
        review('r-new', '2026-11-01'),
      ],
    })
    expect(build(c).reviews.map((r) => r.id)).toEqual(['r-new', 'r-old', 'r-undated'])
  })
})
