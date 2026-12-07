import { distanceKm, groupCitiesByRegion, selectNearbyCities } from './geography'
import type { BlogPost, City, CityLandingPage, CityServicePage, Region, Service } from './model'
import { normalizePath, paths } from './routing'
import type { PublishedCityServicePage, SiteModel } from './site'

/**
 * Internal linking. Every function returns only links whose target exists in
 * the route registry of the current build, with descriptive anchor text.
 */

export interface InternalLink {
  href: string
  label: string
  description?: string
}

export interface NearbyCityLink extends InternalLink {
  city: City
  distanceKm?: number
}

/** "Rohrreinigung {Ort}" is the search phrase of the homepage (Nürnberg) and the town pages – and of no other URL. */
const PLACE_KEYWORD = 'Rohrreinigung'

/** Anchor text for a city link: names the service and the place. */
export function cityLinkLabel(city: City): string {
  return `${PLACE_KEYWORD} ${city.name}`
}

/** Anchor text for a service page without a place. */
export function serviceDetailLabel(service: Service): string {
  return `${service.shortTitle} im Detail`
}

/**
 * Anchor text for a service page the way people search for it: "Kanalreinigung Nürnberg".
 * The general page about "Rohrreinigung" never gets a place, otherwise it would compete
 * with the homepage for "Rohrreinigung Nürnberg".
 */
export function serviceKeywordLabel(model: SiteModel, service: Service): string {
  const place = model.primaryCity?.name
  return place && service.shortTitle !== PLACE_KEYWORD ? `${service.shortTitle} ${place}` : serviceDetailLabel(service)
}

export interface ServiceCardText {
  heading: string
  /** true: the heading is the link; false: `linkText` below the text is the link. */
  headingIsLink: boolean
  linkText: string
}

/**
 * Service cards name the place in the heading, but the heading is only a link where it
 * describes the target. On a town page the general service pages are not about that town, so
 * the link says "Kanalreinigung im Detail" and the place phrase stays with the town page. Where
 * the service has its own page for the town (`local`), the heading is that page's H1 and links to it.
 */
export function serviceCardText(service: Service, place?: City, local?: Pick<CityServicePage, 'h1'>): ServiceCardText {
  if (place && local) return { heading: local.h1, headingIsLink: true, linkText: `${service.shortTitle} in ${place.name}` }
  return {
    heading: place ? `${service.shortTitle} in ${place.name}` : service.shortTitle,
    headingIsLink: !place || (place.isPrimary && service.shortTitle !== PLACE_KEYWORD),
    linkText: serviceDetailLabel(service),
  }
}

/** The page of a service for a place: Nürnberg → the general service page, a town → its own page. */
function placeServiceLink(model: SiteModel, service: Service, place: City): InternalLink | undefined {
  if (place.isPrimary) {
    const href = model.serviceHref(service.id)
    return href ? { href, label: serviceKeywordLabel(model, service) } : undefined
  }
  // generated pages only; in production that already means confirmed coverage (quality rule)
  const local = model.cityServicePage(service.id, place.id)
  if (!local) return undefined
  return { href: paths.cityService(service.slug, place.slug), label: local.page.h1 }
}

/**
 * The same service in up to `maxResults` nearby places (editorial neighbours of the town first),
 * each labelled with the H1 of its page: „Kanalreinigung Erlangen“, „Kanalreinigung Nürnberg“.
 */
export function nearbyCityServiceLinks(model: SiteModel, entry: PublishedCityServicePage, maxResults = 6): NearbyCityLink[] {
  const { city, service } = entry
  const townPage = model.cityPages.find((p) => p.city.id === city.id)?.page
  const editorialIds = townPage && townPage.nearbyCityIds.length > 0 ? townPage.nearbyCityIds : city.nearbyCityIds
  return selectNearbyCities({
    city,
    editorialIds,
    allCities: model.content.cities,
    isEligible: (candidate) => Boolean(placeServiceLink(model, service, candidate)),
    maxResults,
  }).map(({ city: target, distanceKm }) => ({ ...(placeServiceLink(model, service, target) as InternalLink), city: target, distanceKm }))
}

/** The town page („Rohrreinigung Fürth“) and the other services of the town, in service order. */
export function townServiceLinks(model: SiteModel, city: City, excludeServiceId?: string): InternalLink[] {
  const town = model.cityHref(city.id)
  const own = town && !city.isPrimary ? [{ href: town, label: cityLinkLabel(city) }] : []
  const services = model.cityServicePages
    .filter((e) => e.city.id === city.id && e.service.id !== excludeServiceId)
    .map((e) => ({ href: paths.cityService(e.service.slug, city.slug), label: e.page.h1, description: e.service.summary }))
  return [...own, ...services]
}

/** Cities that may be linked from a page: generated and (in production) confirmed as served. */
function isLinkableCity(model: SiteModel, city: City): boolean {
  if (!model.cityHref(city.id)) return false
  if (city.isPrimary) return true
  return model.env !== 'production' || city.coverage === 'confirmed'
}

export function nearbyCityLinks(model: SiteModel, page: CityLandingPage, city: City, maxResults = 4): NearbyCityLink[] {
  const editorialIds = page.nearbyCityIds.length > 0 ? page.nearbyCityIds : city.nearbyCityIds
  return selectNearbyCities({
    city,
    editorialIds,
    allCities: model.content.cities,
    isEligible: (candidate) => isLinkableCity(model, candidate),
    maxResults,
  }).map(({ city: target, distanceKm }) => ({
    href: model.cityHref(target.id) as string,
    label: cityLinkLabel(target),
    city: target,
    distanceKm,
  }))
}

/** Largest first by official population; places without a figure follow alphabetically. */
const byPopulation = (a: City, b: City) => (b.population?.count ?? -1) - (a.population?.count ?? -1) || a.name.localeCompare(b.name, 'de')

/** Every surrounding place that may be linked (generated page; in production confirmed coverage), largest first. */
export function linkableSurroundingCities(model: SiteModel): City[] {
  return model.content.cities.filter((city) => !city.isPrimary && isLinkableCity(model, city)).sort(byPopulation)
}

/**
 * Surrounding places previewed on the homepage ("Nürnberg und Umgebung"), largest
 * first: the editorial selection (CMS) sorted by population, otherwise the most
 * populous linkable places. Only places that may be linked (generated page; in
 * production confirmed coverage) are returned. The full list lives on the area directory.
 */
export function featuredCityLinks(model: SiteModel, featuredIds: readonly string[], maxResults = 9): NearbyCityLink[] {
  const origin = model.content.cities.find((city) => city.isPrimary)?.location
  const toLink = (city: City): NearbyCityLink => ({
    href: model.cityHref(city.id) as string,
    label: city.name,
    city,
    distanceKm: origin && city.location ? distanceKm(origin, city.location) : undefined,
  })
  const eligible = (city: City | undefined): city is City => Boolean(city && !city.isPrimary && isLinkableCity(model, city))
  const editorial = [...new Set(featuredIds)].map((id) => model.cityById.get(id)).filter(eligible)
  const pool = editorial.length > 0 ? editorial : model.content.cities.filter(eligible)
  const largestFirst = (a: City, b: City) => (b.population?.count ?? -1) - (a.population?.count ?? -1)
  // Array.prototype.sort is stable: places without population keep their (editorial) order.
  return [...pool].sort(largestFirst).slice(0, maxResults).map(toLink)
}

export function serviceLinks(
  model: SiteModel,
  serviceIds: readonly string[],
  options: { fallbackToAll?: boolean; excludeId?: string; withPlace?: boolean } = {},
): InternalLink[] {
  const resolved = serviceIds
    .filter((id) => id !== options.excludeId)
    .map((id) => model.serviceById.get(id))
    .filter((s) => s !== undefined)
  const list = resolved.length > 0 || !options.fallbackToAll ? resolved : model.services.filter((s) => s.id !== options.excludeId)
  const unique = [...new Map(list.map((s) => [s.id, s])).values()]
  return unique.flatMap((service) => {
    const href = model.serviceHref(service.id)
    const label = options.withPlace ? serviceKeywordLabel(model, service) : service.shortTitle
    return href ? [{ href, label, description: service.summary }] : []
  })
}

/** Prominent link to the emergency page – only after the business confirmed the service, in every environment. */
export function emergencyLink(model: SiteModel): InternalLink | undefined {
  if (!model.content.settings.emergencyServiceConfirmed || !model.emergencyService) return undefined
  return serviceLinks(model, [model.emergencyService.id])[0]
}

export interface RelatedPostsQuery {
  postIds?: readonly string[]
  serviceIds?: readonly string[]
  cityIds?: readonly string[]
  excludeId?: string
  limit?: number
}

/** Editorial choices first, then posts sharing a service or city, then the newest posts. */
export function relatedPosts(model: SiteModel, query: RelatedPostsQuery): BlogPost[] {
  const limit = query.limit ?? 3
  const result: BlogPost[] = []
  const add = (post: BlogPost | undefined) => {
    if (!post || post.id === query.excludeId || result.some((p) => p.id === post.id) || result.length >= limit) return
    result.push(post)
  }
  for (const id of query.postIds ?? []) add(model.postById.get(id))
  const services = new Set(query.serviceIds ?? [])
  const cities = new Set(query.cityIds ?? [])
  for (const post of model.posts) if (post.cityIds.some((id) => cities.has(id)) || post.serviceIds.some((id) => services.has(id))) add(post)
  for (const post of model.posts) add(post)
  return result
}

export type DirectoryEntryState = 'page' | 'covered' | 'planned'

export interface DirectoryEntry {
  city: City
  href?: string
  label: string
  state: DirectoryEntryState
}

export interface DirectoryGroup {
  region?: Region
  heading: string
  entries: DirectoryEntry[]
}

/**
 * Region directory. In production only confirmed service areas are listed;
 * preview builds also show planned locations so editors can see the roadmap.
 */
export function regionDirectory(model: SiteModel): DirectoryGroup[] {
  const production = model.env === 'production'
  const visibleRegions = model.content.regions.filter((r) => r.status !== 'archived' && (!production || r.status === 'approved'))
  const cities = model.content.cities.filter((city) => {
    if (city.coverage === 'not_served') return false
    if (production) return city.isPrimary || city.coverage === 'confirmed'
    return true
  })
  return groupCitiesByRegion(visibleRegions, cities).map((group) => ({
    region: group.region,
    heading: group.region?.name ?? 'Weitere Orte',
    entries: group.cities.map((city) => {
      const href = model.cityHref(city.id)
      const state: DirectoryEntryState = href ? 'page' : city.coverage === 'confirmed' ? 'covered' : 'planned'
      return { city, href, label: href ? cityLinkLabel(city) : city.name, state }
    }),
  }))
}

/**
 * The area directory as one list: the primary city first, then by population (largest first), with the
 * same visibility rules as {@link regionDirectory}: production lists only the
 * primary city and confirmed places; preview also shows planned places.
 */
export function populationDirectory(model: SiteModel): DirectoryGroup[] {
  const entries = regionDirectory(model)
    .flatMap((group) => group.entries)
    // the primary city (served by the homepage) always leads the list
    .sort((a, b) => Number(b.city.isPrimary) - Number(a.city.isPrimary) || byPopulation(a.city, b.city))
  return entries.length > 0 ? [{ heading: 'Nach Einwohnerzahl', entries }] : []
}

export interface Breadcrumb {
  label: string
  href?: string
}

/**
 * Breadcrumbs from the URL hierarchy. Every ancestor must be a generated route;
 * the last crumb is the current page and carries no link.
 */
export function breadcrumbs(model: SiteModel, path: string, currentLabel?: string): Breadcrumb[] {
  const normalized = normalizePath(path)
  if (normalized === paths.home()) return []
  const crumbs: Breadcrumb[] = [{ label: 'Startseite', href: paths.home() }]
  // town pages live at the root (/rohrreinigung-{town}/) but belong to the area directory;
  // a service in a town (/kanalreinigung-fuerth/) belongs to its town page
  const areas = model.registry.get(paths.areas())
  const current = model.registry.get(normalized)
  const parent = current?.parentPath ? model.registry.get(current.parentPath) : undefined
  if ((current?.kind === 'city' || parent?.kind === 'city') && areas) crumbs.push({ label: areas.label ?? areas.title, href: areas.path })
  if (parent) crumbs.push({ label: parent.label ?? parent.title, href: parent.path })
  const segments = normalized.split('/').filter(Boolean)
  for (let i = 0; i < segments.length; i++) {
    const ancestor = `/${segments.slice(0, i + 1).join('/')}/`
    const entry = model.registry.get(ancestor)
    const isLast = i === segments.length - 1
    if (isLast) crumbs.push({ label: currentLabel ?? entry?.label ?? entry?.title ?? segments[i]! })
    else if (entry) crumbs.push({ label: entry.label ?? entry.title, href: entry.path })
  }
  return crumbs
}

/** Primary navigation; each item only appears if its section exists in this build. */
export function primaryNavigation(model: SiteModel): InternalLink[] {
  const candidates: InternalLink[] = [
    { href: paths.services(), label: 'Leistungen' },
    { href: paths.areas(), label: 'Einsatzgebiete' },
    { href: paths.blog(), label: 'Ratgeber' },
    { href: paths.page('ueber-uns'), label: 'Über uns' },
    { href: paths.page('kontakt'), label: 'Kontakt' },
  ]
  return candidates.filter((link) => model.registry.has(link.href))
}
