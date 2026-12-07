import { describe, expect, it } from 'vitest'
import {
  breadcrumbs,
  buildSite,
  cityServicePathWord,
  findCityServiceDuplicates,
  nearbyCityServiceLinks,
  paths,
  serviceCardText,
  sitemapEntries,
  townServiceLinks,
  validateCityServicePage,
  type CityServicePage,
  type SiteContent,
  type SiteEnvironment,
} from '../src'
import { city, cityServicePage, content, countedWords, landingPage, lorem, paragraph, service } from './factories'

/** Service pages of towns (owner, 2026-12-07): „Kanalreinigung Fürth“ at /kanalreinigung-fuerth/. */

const SITE = 'https://www.example.de'
const build = (c: SiteContent, env: SiteEnvironment = 'production', previewIndexing = false) =>
  buildSite(c, { env, siteUrl: SITE, now: new Date('2026-12-07T12:00:00Z'), previewIndexing })

const kanal = service('svc-kanal', 'kanalreinigung', { shortTitle: 'Kanalreinigung', order: 30 })
const abfluss = service('svc-abfluss', 'abflussreinigung', { shortTitle: 'Abflussreinigung', order: 20 })
const sanierung = service('svc-erneuern', 'abwasserrohre-erneuern', { shortTitle: 'Rohrerneuerung', order: 45 })

const kanalFuerth = () => cityServicePage('csp-kanal-fuerth', 'svc-kanal', 'fuerth', 'Kanalreinigung Fürth', 'kf')
const abflussFuerth = () => cityServicePage('csp-abfluss-fuerth', 'svc-abfluss', 'fuerth', 'Abflussreinigung Fürth', 'af')
const kanalErlangen = () => cityServicePage('csp-kanal-erlangen', 'svc-kanal', 'erlangen', 'Kanalreinigung Erlangen', 'ke')

function withServicePages(pages: CityServicePage[], overrides: Partial<SiteContent> = {}): SiteContent {
  const base = content()
  return { ...base, services: [...base.services, kanal, abfluss, sanierung], cityServicePages: pages, ...overrides }
}

describe('URL of a service in a town', () => {
  it('is /{service}-{town}/ at the root', () => {
    expect(paths.cityService('kanalreinigung', 'fuerth')).toBe('/kanalreinigung-fuerth/')
    expect(paths.cityService('notdienst', 'lauf-an-der-pegnitz')).toBe('/notdienst-lauf-an-der-pegnitz/')
  })

  it('uses the searched word where it differs from the service slug', () => {
    expect(cityServicePathWord('abwasserrohre-erneuern')).toBe('rohrsanierung')
    expect(paths.cityService('abwasserrohre-erneuern', 'fuerth')).toBe('/rohrsanierung-fuerth/')
    expect(cityServicePathWord('wc-verstopfung')).toBe('wc-verstopfung')
  })
})

describe('quality of a service page of a town', () => {
  const fuerth = city('fuerth', 'Fürth')
  const ctx = { city: fuerth, service: kanal, duplicates: [] }

  it('passes with its own text, local sections and questions', () => {
    const quality = validateCityServicePage(kanalFuerth(), ctx)
    expect(quality.issues).toEqual([])
    expect(quality.passes).toBe(true)
    expect(quality.entity).toBe('cityServicePage:kanalreinigung-fuerth')
  })

  it('names the town and the missing service when the links are broken', () => {
    expect(validateCityServicePage(kanalFuerth(), { ...ctx, city: undefined }).issues.map((i) => i.code)).toEqual(['city_missing'])
    expect(validateCityServicePage(kanalFuerth(), { ...ctx, service: undefined }).issues.map((i) => i.code)).toEqual([
      'service_unpublished',
    ])
    const both = validateCityServicePage(kanalFuerth(), { ...ctx, city: undefined, service: undefined })
    expect(both.issues.map((i) => i.code)).toEqual(['city_missing', 'service_unpublished'])
    expect(both.passes).toBe(false)
    expect(both.entity).toBe('cityServicePage:csp-kanal-fuerth')
    for (const issue of both.issues) expect(issue.message.length).toBeGreaterThan(10)
  })

  it('rejects Nürnberg: its services have their own pages', () => {
    const quality = validateCityServicePage(kanalFuerth(), { ...ctx, city: city('nuernberg', 'Nürnberg', { isPrimary: true }) })
    expect(quality.issues.map((i) => i.code)).toContain('primary_city')
    expect(quality.issues.find((i) => i.code === 'primary_city')?.message).toContain('Nürnberg')
    expect(quality.passes).toBe(false)
  })

  it('rejects „Rohrreinigung {Ort}“: that is the town page itself', () => {
    const rohr = service('svc-rohr', 'rohrreinigung', { shortTitle: 'Rohrreinigung' })
    const page = cityServicePage('x', 'svc-rohr', 'fuerth', 'Rohrreinigung Fürth', 'rr')
    const quality = validateCityServicePage(page, { ...ctx, service: rohr })
    expect(quality.issues.map((i) => i.code)).toEqual(['service_is_town_page'])
    expect(quality.issues[0]?.message).toContain('Rohrreinigung Fürth')
  })

  it('applies the town page rules: coverage, H1 with the town, length, questions, copies, placeholders', () => {
    const codes = (page: CityServicePage, extra: Partial<typeof ctx> = {}) =>
      validateCityServicePage(page, { ...ctx, ...extra }).issues.map((i) => i.code)
    expect(codes(kanalFuerth(), { city: city('fuerth', 'Fürth', { coverage: 'unverified' }) })).toContain('coverage_unconfirmed')
    expect(codes({ ...kanalFuerth(), h1: 'Kanalreinigung' })).toContain('h1_without_city')
    expect(codes({ ...kanalFuerth(), intro: paragraph(countedWords(39)) })).toContain('intro_too_short')
    expect(codes({ ...kanalFuerth(), faqs: kanalFuerth().faqs.slice(0, 1) })).toContain('faq_too_few')
    expect(codes({ ...kanalFuerth(), seoTitle: '' })).toContain('seo_title_missing')
    expect(codes({ ...kanalFuerth(), intro: paragraph(`${lorem('x', 50)} [COMPANY_NAME]`) })).toContain('placeholder_text')
    const copy = validateCityServicePage(kanalFuerth(), {
      ...ctx,
      duplicates: [{ pageId: 'csp-kanal-fuerth', otherPageId: 'other', similarity: 0.91 }],
      describePage: () => 'Kanalreinigung Erlangen',
    })
    expect(copy.issues.map((i) => i.code)).toEqual(['near_duplicate'])
    expect(copy.issues[0]?.message).toContain('91 %')
    expect(copy.issues[0]?.message).toContain('Kanalreinigung Erlangen')
  })
})

describe('copies among service pages of towns', () => {
  const cities = [city('fuerth', 'Fürth'), city('erlangen', 'Erlangen')]
  const names = { cities, services: [kanal, abfluss] }
  const text = lorem('gleich', 120)
  const same = (page: CityServicePage, words: string): CityServicePage => ({
    ...page,
    intro: paragraph(words),
    localServiceInfo: paragraph(words),
    sections: [{ key: 'a', heading: 'Vor Ort', body: paragraph(words) }],
    faqs: [],
  })

  it('finds a page that only swaps the town name', () => {
    const a = same(kanalFuerth(), `Kanalreinigung in Fürth ${text}`)
    const b = same(kanalErlangen(), `Kanalreinigung in Erlangen ${text}`)
    expect(findCityServiceDuplicates([a, b], [], names)).toEqual([{ pageId: a.id, otherPageId: b.id, similarity: 1 }])
  })

  it('finds a page that only swaps the service name', () => {
    const a = same(kanalFuerth(), `Die Kanalreinigung in Fürth ${text}`)
    const b = same(abflussFuerth(), `Die Abflussreinigung in Fürth ${text}`)
    expect(findCityServiceDuplicates([a, b], [], names)).toHaveLength(1)
  })

  it('reports a copy of the town page as the service page only', () => {
    const town = landingPage('lp-fuerth', 'fuerth', 'Fürth', 'alpha')
    const copy = { ...kanalFuerth(), intro: town.intro, localServiceInfo: town.localServiceInfo, sections: town.sections, faqs: town.faqs }
    const matches = findCityServiceDuplicates([copy], [town], names)
    expect(matches).toEqual([{ pageId: copy.id, otherPageId: 'lp-fuerth', similarity: 1 }])
    expect(findCityServiceDuplicates([], [town, landingPage('lp-2', 'erlangen', 'Erlangen', 'alpha')], names)).toEqual([])
  })

  it('keeps pages with their own text apart, also at the threshold', () => {
    expect(findCityServiceDuplicates([kanalFuerth(), kanalErlangen(), abflussFuerth()], [], names)).toEqual([])
    const only = (page: CityServicePage, words: string) => ({
      ...page,
      intro: paragraph(words),
      localServiceInfo: [],
      sections: [],
      faqs: [],
    })
    const a = only(kanalFuerth(), 'eins zwei drei vier')
    const b = only(kanalErlangen(), 'eins zwei drei fünf')
    // shingles {eins zwei drei, zwei drei vier} vs {eins zwei drei, zwei drei fünf}: 1/3
    expect(findCityServiceDuplicates([a, b], [], names, 1 / 3)).toHaveLength(1)
    expect(findCityServiceDuplicates([a, b], [], names, 0.34)).toHaveLength(0)
  })
})

describe('service pages of towns in the build', () => {
  it('generates the page with its town page as parent and lists it in the sitemap', () => {
    const site = build(withServicePages([kanalFuerth()]))
    expect(site.excluded.filter((e) => e.entity.startsWith('cityServicePage'))).toEqual([])
    const entry = site.registry.get('/kanalreinigung-fuerth/')
    expect(entry).toMatchObject({
      kind: 'cityService',
      documentId: 'csp-kanal-fuerth',
      title: 'Kanalreinigung Fürth',
      label: 'Kanalreinigung',
      parentPath: '/rohrreinigung-fuerth/',
      indexable: true,
      lastModified: '2026-12-07T10:00:00Z',
    })
    expect(sitemapEntries(site).map((e) => e.path)).toContain('/kanalreinigung-fuerth/')
    expect(site.cityServicePage('svc-kanal', 'fuerth')?.page.id).toBe('csp-kanal-fuerth')
    expect(site.cityServicePage('svc-kanal', 'erlangen')).toBeUndefined()
    expect(site.cityServicePages.map((e) => e.indexable)).toEqual([true])
  })

  it('has no parent when the town has no page', () => {
    const c = withServicePages([kanalErlangen()], { landingPages: [landingPage('lp-fuerth', 'fuerth', 'Fürth', 'alpha')] })
    expect(build(c).registry.get('/kanalreinigung-erlangen/')?.parentPath).toBeUndefined()
  })

  it('stays out of the index without indexingAllowed, in development and in a closed preview', () => {
    expect(build(withServicePages([{ ...kanalFuerth(), indexingAllowed: false }])).isIndexable('/kanalreinigung-fuerth/')).toBe(false)
    expect(build(withServicePages([kanalFuerth()]), 'development').isIndexable('/kanalreinigung-fuerth/')).toBe(false)
    expect(build(withServicePages([kanalFuerth()]), 'preview').isIndexable('/kanalreinigung-fuerth/')).toBe(false)
    expect(build(withServicePages([kanalFuerth()]), 'preview', true).isIndexable('/kanalreinigung-fuerth/')).toBe(true)
  })

  it('needs approval in production; editors see drafts in preview', () => {
    const draft = withServicePages([{ ...kanalFuerth(), status: 'in_review' }])
    const production = build(draft)
    expect(production.registry.has('/kanalreinigung-fuerth/')).toBe(false)
    expect(production.excluded).toContainEqual({ entity: 'cityServicePage:csp-kanal-fuerth', reason: 'Status „in_review“' })
    expect(build(draft, 'preview').registry.has('/kanalreinigung-fuerth/')).toBe(true)
  })

  it('leaves out a failing page in production and keeps it noindex in preview', () => {
    const failing = withServicePages([{ ...kanalFuerth(), faqs: [] }])
    const production = build(failing)
    expect(production.registry.has('/kanalreinigung-fuerth/')).toBe(false)
    expect(production.excluded).toContainEqual({
      entity: 'cityServicePage:kanalreinigung-fuerth',
      reason: 'Qualitätsprüfung nicht bestanden',
    })
    const preview = build(failing, 'preview', true)
    expect(preview.registry.has('/kanalreinigung-fuerth/')).toBe(true)
    expect(preview.isIndexable('/kanalreinigung-fuerth/')).toBe(false)
  })

  it('needs a published service, a known town, a served town that is not Nürnberg, and no second page', () => {
    const c = withServicePages(
      [
        kanalFuerth(),
        cityServicePage('second', 'svc-kanal', 'fuerth', 'Kanalreinigung Fürth', 'zweit'),
        cityServicePage('nbg', 'svc-kanal', 'nuernberg', 'Kanalreinigung Nürnberg', 'nb'),
        cityServicePage('gone', 'svc-kanal', 'atlantis', 'Kanalreinigung Atlantis', 'at'),
        cityServicePage('draft-svc', 'svc-abfluss', 'fuerth', 'Abflussreinigung Fürth', 'ds'),
        cityServicePage('rohr', 'svc-rohr', 'zirndorf', 'Rohrreinigung Zirndorf', 'rz'),
        cityServicePage('far', 'svc-kanal', 'stein', 'Kanalreinigung Stein', 'st'),
      ],
      {
        cities: [...content().cities.filter((c) => c.id !== 'stein'), city('stein', 'Stein', { coverage: 'not_served' })],
      },
    )
    c.services = c.services.map((s) => (s.id === 'svc-abfluss' ? { ...s, status: 'in_review' } : s))
    const site = build(c)
    expect(site.cityServicePages.map((e) => e.page.id)).toEqual(['csp-kanal-fuerth'])
    const reasons = Object.fromEntries(site.excluded.filter((e) => e.entity.startsWith('cityServicePage')).map((e) => [e.entity, e.reason]))
    expect(reasons).toMatchObject({
      'cityServicePage:kanalreinigung-nuernberg': 'Hauptort wird über die Leistungsseiten abgedeckt',
      'cityServicePage:gone': 'Kein gültiger Ort verknüpft',
      'cityServicePage:draft-svc': 'Leistung ist nicht veröffentlicht',
      'cityServicePage:rohrreinigung-zirndorf': 'Entspricht der Ortsseite',
      'cityServicePage:kanalreinigung-stein': 'Ort wird nicht bedient',
    })
    expect(site.excluded).toContainEqual({
      entity: 'cityServicePage:kanalreinigung-fuerth',
      reason: 'Für Kanalreinigung in Fürth existiert bereits eine Seite',
    })
  })

  it('keeps the town page when a service page copies it', () => {
    const town = landingPage('lp-fuerth', 'fuerth', 'Fürth', 'alpha')
    const copy = { ...kanalFuerth(), intro: town.intro, localServiceInfo: town.localServiceInfo, sections: town.sections, faqs: town.faqs }
    const site = build(withServicePages([copy]))
    expect(site.registry.has('/kanalreinigung-fuerth/')).toBe(false)
    expect(site.registry.get('/rohrreinigung-fuerth/')?.indexable).toBe(true)
    const report = site.reports.find((r) => r.entity === 'cityServicePage:kanalreinigung-fuerth')
    expect(report?.issues.map((i) => i.message).join()).toContain('der Seite Fürth')
  })

  it('names the other service page in the copy message', () => {
    const words = lorem('kopie', 150)
    const copy = (page: CityServicePage): CityServicePage => ({
      ...page,
      intro: paragraph(words),
      sections: [{ key: 'a', heading: 'x', body: paragraph(words) }],
    })
    const site = build(withServicePages([copy(kanalFuerth()), copy(kanalErlangen())]), 'preview')
    const report = site.reports.find((r) => r.entity === 'cityServicePage:kanalreinigung-fuerth')
    expect(report?.issues.map((i) => i.message).join()).toContain('Kanalreinigung Erlangen')
  })

  it('reports a copy only on the pages involved', () => {
    const words = lorem('kopie', 150)
    const copy = (page: CityServicePage): CityServicePage => ({
      ...page,
      intro: paragraph(words),
      sections: [{ key: 'a', heading: 'x', body: paragraph(words) }],
    })
    const site = build(withServicePages([copy(kanalFuerth()), copy(kanalErlangen()), abflussFuerth()]), 'preview')
    const codes = (entity: string) => site.reports.find((r) => r.entity === entity)?.issues.map((i) => i.code)
    expect(codes('cityServicePage:kanalreinigung-erlangen')).toContain('near_duplicate')
    expect(codes('cityServicePage:abflussreinigung-fuerth')).toEqual([])
  })

  it('orders pages by town name, then by service order', () => {
    const site = build(withServicePages([kanalFuerth(), kanalErlangen(), abflussFuerth()]))
    expect(site.cityServicePages.map((e) => e.page.h1)).toEqual([
      'Kanalreinigung Erlangen',
      'Abflussreinigung Fürth',
      'Kanalreinigung Fürth',
    ])
  })
})

describe('links of service pages of towns', () => {
  const site = () => build(withServicePages([kanalFuerth(), kanalErlangen(), abflussFuerth()]))

  it('breadcrumb: Startseite › Einsatzgebiete › town › service', () => {
    expect(breadcrumbs(site(), '/kanalreinigung-fuerth/')).toEqual([
      { label: 'Startseite', href: '/' },
      { label: 'Einsatzgebiete', href: '/einsatzgebiete/' },
      { label: 'Fürth', href: '/rohrreinigung-fuerth/' },
      { label: 'Kanalreinigung' },
    ])
    const withoutTown = build(withServicePages([kanalErlangen()], { landingPages: [] }))
    expect(breadcrumbs(withoutTown, '/kanalreinigung-erlangen/')).toEqual([{ label: 'Startseite', href: '/' }, { label: 'Kanalreinigung' }])
  })

  it('service cards on a town page link to the service page of the town with its H1', () => {
    const fuerth = city('fuerth', 'Fürth')
    expect(serviceCardText(kanal, fuerth, { h1: 'Kanalreinigung Fürth' })).toEqual({
      heading: 'Kanalreinigung Fürth',
      headingIsLink: true,
      linkText: 'Kanalreinigung in Fürth',
    })
    expect(serviceCardText(kanal, fuerth)).toMatchObject({ heading: 'Kanalreinigung in Fürth', headingIsLink: false })
    expect(serviceCardText(kanal, undefined, { h1: 'Kanalreinigung Fürth' })).toMatchObject({
      heading: 'Kanalreinigung',
      headingIsLink: true,
    })
  })

  it('nearby: the same service in nearby places, Nürnberg on its service page', () => {
    const s = site()
    const links = nearbyCityServiceLinks(s, s.cityServicePage('svc-kanal', 'fuerth')!)
    expect(links.map(({ href, label }) => ({ href, label }))).toEqual([
      { href: '/leistungen/kanalreinigung/', label: 'Kanalreinigung Nürnberg' },
      { href: '/kanalreinigung-erlangen/', label: 'Kanalreinigung Erlangen' },
    ])
    expect(links[1]?.distanceKm).toBeGreaterThan(5)
    expect(nearbyCityServiceLinks(s, s.cityServicePage('svc-kanal', 'fuerth')!, 1)).toHaveLength(1)
  })

  it('nearby: the editorial neighbours of the town page come first, else those of the town', () => {
    const zirndorf = cityServicePage('z', 'svc-kanal', 'zirndorf', 'Kanalreinigung Zirndorf', 'kz')
    const pages = [kanalFuerth(), kanalErlangen(), zirndorf]
    const labels = (c: SiteContent) => {
      const s = build(c)
      return nearbyCityServiceLinks(s, s.cityServicePage('svc-kanal', 'fuerth')!).map((l) => l.label)
    }
    const base = withServicePages(pages)
    // the town Fürth lists Nürnberg, Zirndorf, Erlangen as neighbours
    expect(labels(base)).toEqual(['Kanalreinigung Nürnberg', 'Kanalreinigung Zirndorf', 'Kanalreinigung Erlangen'])
    // the town page overrides them
    const override = withServicePages(pages, {
      landingPages: base.landingPages.map((p) => (p.cityId === 'fuerth' ? { ...p, nearbyCityIds: ['erlangen', 'zirndorf'] } : p)),
    })
    expect(labels(override).slice(0, 2)).toEqual(['Kanalreinigung Erlangen', 'Kanalreinigung Zirndorf'])
    // an empty list on the town page keeps the town's neighbours
    const empty = withServicePages(pages, {
      landingPages: base.landingPages.map((p) => (p.cityId === 'fuerth' ? { ...p, nearbyCityIds: [] } : p)),
    })
    expect(labels(empty)).toEqual(labels(base))
    // without a town page: the town's neighbours
    const noTown = withServicePages(pages, { landingPages: base.landingPages.filter((p) => p.cityId !== 'fuerth') })
    expect(labels(noTown)).toEqual(labels(base))
  })

  it('nearby: only places whose page may be linked', () => {
    const c = withServicePages([kanalFuerth(), cityServicePage('z', 'svc-kanal', 'zirndorf', 'Kanalreinigung Zirndorf', 'kz')])
    c.cities = c.cities.map((x) => (x.id === 'zirndorf' ? { ...x, coverage: 'unverified' } : x))
    const preview = build(c, 'preview')
    const labels = (s: typeof preview) => nearbyCityServiceLinks(s, s.cityServicePage('svc-kanal', 'fuerth')!).map((l) => l.label)
    expect(labels(preview)).toContain('Kanalreinigung Zirndorf')
    // production: Zirndorf is not confirmed, its page is not generated and not linked
    expect(labels(build(c))).not.toContain('Kanalreinigung Zirndorf')
    // the emergency service of Nürnberg is linked only when published
    const notdienst = withServicePages([cityServicePage('n', 'svc-notdienst', 'fuerth', 'Rohrreinigung Notdienst Fürth', 'nf')])
    const dev = build(notdienst, 'development')
    expect(nearbyCityServiceLinks(dev, dev.cityServicePage('svc-notdienst', 'fuerth')!).map((l) => l.href)).toEqual(['/notdienst/'])
  })

  it('town links: the town page first, then the other services of the town', () => {
    const s = site()
    expect(townServiceLinks(s, city('fuerth', 'Fürth'), 'svc-kanal').map(({ href, label }) => ({ href, label }))).toEqual([
      { href: '/rohrreinigung-fuerth/', label: 'Rohrreinigung Fürth' },
      { href: '/abflussreinigung-fuerth/', label: 'Abflussreinigung Fürth' },
    ])
    expect(townServiceLinks(s, city('fuerth', 'Fürth')).map((l) => l.label)).toEqual([
      'Rohrreinigung Fürth',
      'Abflussreinigung Fürth',
      'Kanalreinigung Fürth',
    ])
    expect(townServiceLinks(s, city('nuernberg', 'Nürnberg', { isPrimary: true }))).toEqual([])
  })
})
