import type { BlogPost, City, Review, CityLandingPage, Service, SiteContent, SiteEnvironment, StaticPage } from './model'
import { ProductionReadinessError, environmentAllowsIndexing, isStatusVisible } from './publication'
import { isReviewPublishable } from './reviews'
import {
  type QualityReport,
  findNearDuplicates,
  validateBlogPost,
  validateBusinessIdentity,
  validateCityLandingPage,
  validateService,
  validateStaticPage,
} from './quality'
import { type RouteEntry, RouteRegistry, type RedirectValidation, paths, validateRedirects, validateRootPageSlug } from './routing'
import { previewRobotsTxt, robotsTxt } from './seo'

export const BRAND_PLACEHOLDER = '[COMPANY_NAME]'

/** Static pages the site cannot go live without (German Impressum + privacy policy). */
export const REQUIRED_LEGAL_SLUGS = ['impressum', 'datenschutz'] as const

export interface BuildOptions {
  env: SiteEnvironment
  /** Absolute origin without trailing slash, e.g. https://www.example.de */
  siteUrl: string
  now?: Date
}

export interface PublishedCityPage {
  page: CityLandingPage
  city: City
  quality: QualityReport
  indexable: boolean
}

export interface ExcludedEntity {
  entity: string
  reason: string
}

export interface SiteModel {
  env: SiteEnvironment
  siteUrl: string
  content: SiteContent
  /** Display brand; the placeholder token when the brand is not confirmed. */
  brand: string
  identity: QualityReport
  registry: RouteRegistry
  /** Published non-emergency services in display order. */
  services: Service[]
  emergencyService?: Service
  cityPages: PublishedCityPage[]
  posts: BlogPost[]
  pages: StaticPage[]
  /** Real, consented reviews (verified + approved in production), newest first. */
  reviews: Review[]
  primaryCity?: City
  reports: QualityReport[]
  excluded: ExcludedEntity[]
  redirects: RedirectValidation
  cityById: ReadonlyMap<string, City>
  serviceById: ReadonlyMap<string, Service>
  postById: ReadonlyMap<string, BlogPost>
  /** URL of a city: "/" for the primary city, its landing page, or undefined. */
  cityHref(cityId: string): string | undefined
  serviceHref(serviceId: string): string | undefined
  postHref(postId: string): string | undefined
  pageHref(slug: string): string | undefined
  isIndexable(path: string): boolean
}

function byOrder<T extends { order: number; title: string }>(a: T, b: T): number {
  return a.order - b.order || a.title.localeCompare(b.title, 'de')
}

function postDate(post: BlogPost): string {
  return post.publishedAt ?? post.updatedAt
}

/** Production: open to everyone. Preview: only Google may read (noindex). Development: closed. */
export function siteRobotsTxt(site: Pick<SiteModel, 'env' | 'siteUrl'>): string {
  return site.env === 'preview' ? previewRobotsTxt(site.siteUrl) : robotsTxt(environmentAllowsIndexing(site.env), site.siteUrl)
}

/**
 * Pages for sitemap.xml. The preview has no indexable page; it lists all of them so that Search
 * Console can read the sitemap before go-live. Listing a page does not make it indexable.
 */
export function sitemapEntries(site: Pick<SiteModel, 'env' | 'registry'>): RouteEntry[] {
  return site.env === 'preview' ? site.registry.all() : site.registry.indexable()
}

/** „© Jahr Name“: the named copyright holder, otherwise the operator, otherwise the brand. */
export function copyrightName(site: Pick<SiteModel, 'brand' | 'content'>): string {
  const { copyrightHolder, legalName } = site.content.settings
  return copyrightHolder || legalName || site.brand
}

/**
 * Turns validated CMS content into the set of pages that exist in this build.
 * All publication, quality and linking decisions are made here, once, so that
 * page templates only render what the model allows.
 */
export function buildSite(content: SiteContent, options: BuildOptions): SiteModel {
  const { env } = options
  const production = env === 'production'
  const now = options.now ?? new Date()
  const reports: QualityReport[] = []
  const excluded: ExcludedEntity[] = []
  const readiness: string[] = []

  const identity = validateBusinessIdentity(content.settings)
  reports.push(identity)
  if (production && !identity.passes) readiness.push(...identity.issues.filter((i) => i.severity === 'error').map((i) => i.message))

  const brand = identity.issues.some((i) => i.code === 'brand_missing') ? BRAND_PLACEHOLDER : content.settings.brandName.trim()

  const cityById = new Map(content.cities.map((c) => [c.id, c]))
  const primaryCity = content.cities.find((c) => c.isPrimary)

  // --- Services -----------------------------------------------------------
  const services: Service[] = []
  let emergencyService: Service | undefined
  for (const service of [...content.services].sort(byOrder)) {
    const quality = validateService(service)
    reports.push(quality)
    if (!isStatusVisible(service.status, env)) {
      excluded.push({ entity: quality.entity, reason: `Status „${service.status}“` })
      continue
    }
    if (production && !quality.passes) {
      excluded.push({ entity: quality.entity, reason: 'Qualitätsprüfung nicht bestanden' })
      continue
    }
    if (service.isEmergency) {
      if (production && !content.settings.emergencyServiceConfirmed) {
        excluded.push({ entity: quality.entity, reason: 'Notdienst vom Betrieb nicht bestätigt' })
        continue
      }
      emergencyService ??= service
    } else services.push(service)
  }
  const publishedServiceIds = new Set([...services, ...(emergencyService ? [emergencyService] : [])].map((s) => s.id))
  const serviceById = new Map([...services, ...(emergencyService ? [emergencyService] : [])].map((s) => [s.id, s]))

  // --- City landing pages ---------------------------------------------------
  const candidatePages = content.landingPages.filter((p) => isStatusVisible(p.status, env))
  for (const p of content.landingPages)
    if (!isStatusVisible(p.status, env)) excluded.push({ entity: `cityLandingPage:${p.id}`, reason: `Status „${p.status}“` })

  const duplicates = findNearDuplicates(candidatePages, content.cities)
  const describePage = (pageId: string) => {
    const page = content.landingPages.find((p) => p.id === pageId)
    const city = page ? cityById.get(page.cityId) : undefined
    return city ? `der Seite ${city.name}` : pageId
  }

  const cityPages: PublishedCityPage[] = []
  const cityPageByCityId = new Map<string, PublishedCityPage>()
  for (const page of candidatePages) {
    const city = cityById.get(page.cityId)
    const quality = validateCityLandingPage(page, {
      city,
      publishedServiceIds,
      duplicates: duplicates.filter((d) => d.pageId === page.id || d.otherPageId === page.id),
      describePage,
    })
    reports.push(quality)
    if (!city) {
      excluded.push({ entity: quality.entity, reason: 'Kein gültiger Ort verknüpft' })
      continue
    }
    if (city.isPrimary) {
      excluded.push({ entity: quality.entity, reason: 'Hauptort wird über die Startseite abgedeckt' })
      continue
    }
    if (city.coverage === 'not_served') {
      excluded.push({ entity: quality.entity, reason: 'Ort wird nicht bedient' })
      continue
    }
    if (cityPageByCityId.has(city.id)) {
      excluded.push({ entity: quality.entity, reason: `Für ${city.name} existiert bereits eine Ortsseite` })
      continue
    }
    if (production && !quality.passes) {
      excluded.push({ entity: quality.entity, reason: 'Qualitätsprüfung nicht bestanden' })
      continue
    }
    const entry: PublishedCityPage = { page, city, quality, indexable: production && page.indexingAllowed }
    cityPages.push(entry)
    cityPageByCityId.set(city.id, entry)
  }
  cityPages.sort((a, b) => a.city.rolloutPhase - b.city.rolloutPhase || a.city.name.localeCompare(b.city.name, 'de'))

  // --- Blog posts -----------------------------------------------------------
  const posts: BlogPost[] = []
  for (const post of content.posts) {
    const quality = validateBlogPost(post)
    reports.push(quality)
    if (!isStatusVisible(post.status, env)) {
      excluded.push({ entity: quality.entity, reason: `Status „${post.status}“` })
      continue
    }
    if (production && (!post.publishedAt || new Date(post.publishedAt) > now)) {
      excluded.push({ entity: quality.entity, reason: 'Veröffentlichungsdatum fehlt oder liegt in der Zukunft' })
      continue
    }
    if (production && !quality.passes) {
      excluded.push({ entity: quality.entity, reason: 'Qualitätsprüfung nicht bestanden' })
      continue
    }
    posts.push(post)
  }
  posts.sort((a, b) => postDate(b).localeCompare(postDate(a)))
  const postById = new Map(posts.map((p) => [p.id, p]))

  // --- Static pages ---------------------------------------------------------
  const pages: StaticPage[] = []
  for (const page of content.pages) {
    const quality = validateStaticPage(page)
    reports.push(quality)
    const slugProblem = validateRootPageSlug(page.slug)
    if (slugProblem) {
      excluded.push({ entity: quality.entity, reason: slugProblem })
      continue
    }
    if (!isStatusVisible(page.status, env)) {
      excluded.push({ entity: quality.entity, reason: `Status „${page.status}“` })
      continue
    }
    if (production && !quality.passes) {
      excluded.push({ entity: quality.entity, reason: 'Qualitätsprüfung nicht bestanden' })
      continue
    }
    pages.push(page)
  }
  if (production)
    for (const slug of REQUIRED_LEGAL_SLUGS)
      if (!pages.some((p) => p.slug === slug))
        readiness.push(`Pflichtseite /${slug}/ fehlt, ist nicht freigegeben oder besteht die Prüfung nicht.`)

  if (production && content.home.status !== 'approved')
    readiness.push('Die Startseite ist nicht freigegeben (Texte enthalten Zusagen, die der Betrieb bestätigen muss).')

  if (readiness.length > 0) throw new ProductionReadinessError(readiness)

  // --- Route registry -------------------------------------------------------
  const registry = new RouteRegistry()
  const latest = (dates: (string | undefined)[]) => dates.filter(Boolean).sort().pop()
  registry.register({ path: paths.home(), kind: 'home', title: brand, label: 'Startseite', indexable: production })
  if (services.length > 0)
    registry.register({
      path: paths.services(),
      kind: 'services',
      title: 'Leistungen',
      indexable: production,
      lastModified: latest(services.map((s) => s.updatedAt)),
    })
  for (const service of services)
    registry.register({
      path: paths.service(service.slug),
      kind: 'service',
      documentId: service.id,
      title: service.title,
      label: service.shortTitle,
      indexable: production,
      lastModified: service.updatedAt,
    })
  if (emergencyService)
    registry.register({
      path: paths.emergency(),
      kind: 'emergency',
      documentId: emergencyService.id,
      title: emergencyService.title,
      label: emergencyService.shortTitle,
      indexable: production,
      lastModified: emergencyService.updatedAt,
    })
  registry.register({ path: paths.areas(), kind: 'areas', title: 'Einsatzgebiete', indexable: production })
  for (const { page, city, indexable } of cityPages)
    registry.register({
      path: paths.city(city.slug),
      kind: 'city',
      documentId: page.id,
      title: page.h1,
      label: city.name,
      indexable,
      lastModified: page.updatedAt,
    })
  if (posts.length > 0)
    registry.register({
      path: paths.blog(),
      kind: 'blog',
      title: 'Ratgeber',
      indexable: production,
      lastModified: latest(posts.map(postDate)),
    })
  for (const post of posts)
    registry.register({
      path: paths.post(post.slug),
      kind: 'post',
      documentId: post.id,
      title: post.title,
      indexable: production,
      lastModified: post.updatedAt,
    })
  for (const page of pages)
    registry.register({
      path: paths.page(page.slug),
      kind: 'page',
      documentId: page.id,
      title: page.title,
      indexable: production,
      lastModified: page.updatedAt,
    })

  const redirects = validateRedirects(content.redirects, registry)

  const reviews = content.reviews.filter((r) => isReviewPublishable(r, env)).sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))

  const pageSlugs = new Set(pages.map((p) => p.slug))
  return {
    env,
    siteUrl: options.siteUrl.replace(/\/+$/, ''),
    content,
    brand,
    identity,
    registry,
    services,
    emergencyService,
    cityPages,
    posts,
    pages,
    reviews,
    primaryCity,
    reports,
    excluded,
    redirects,
    cityById,
    serviceById,
    postById,
    cityHref: (cityId) => {
      const city = cityById.get(cityId)
      if (!city) return undefined
      if (city.isPrimary) return paths.home()
      return cityPageByCityId.has(cityId) ? paths.city(city.slug) : undefined
    },
    serviceHref: (serviceId) => {
      const service = serviceById.get(serviceId)
      if (!service) return undefined
      return service.isEmergency ? paths.emergency() : paths.service(service.slug)
    },
    postHref: (postId) => {
      const post = postById.get(postId)
      return post ? paths.post(post.slug) : undefined
    },
    pageHref: (slug) => (pageSlugs.has(slug) ? paths.page(slug) : undefined),
    isIndexable: (path) => registry.get(path)?.indexable ?? false,
  }
}
