import type { Redirect } from './model'
import { isReservedRootSlug, isValidSlug } from './slug'

/** URL prefix of town landing pages; root page slugs may not start with it. */
export const CITY_PATH_PREFIX = 'rohrreinigung-'

/**
 * URL word of a service on its town pages where people search for another word than the service
 * slug: „Rohrsanierung Fürth“ is searched, „Abwasserrohre erneuern Fürth“ is not.
 */
const CITY_SERVICE_PATH_WORD: Readonly<Record<string, string>> = { 'abwasserrohre-erneuern': 'rohrsanierung' }

/** First part of the URL of a service in a town: /{word}-{town}/. */
export function cityServicePathWord(serviceSlug: string): string {
  return CITY_SERVICE_PATH_WORD[serviceSlug] ?? serviceSlug
}

/** The only place where public URLs are built. All paths end with a slash. */
export const paths = {
  home: () => '/',
  services: () => '/leistungen/',
  service: (slug: string) => `/leistungen/${slug}/`,
  emergency: () => '/notdienst/',
  areas: () => '/einsatzgebiete/',
  /** Town landing pages live at the root: /rohrreinigung-{town}/ (one domain, one page per town). */
  city: (slug: string) => `/${CITY_PATH_PREFIX}${slug}/`,
  /** One service in one town at the root: /kanalreinigung-fuerth/ (owner, 2026-12-07). */
  cityService: (serviceSlug: string, citySlug: string) => `/${cityServicePathWord(serviceSlug)}-${citySlug}/`,
  blog: () => '/ratgeber/',
  post: (slug: string) => `/ratgeber/${slug}/`,
  page: (slug: string) => `/${slug}/`,
} as const

export type RouteKind = 'home' | 'services' | 'service' | 'emergency' | 'areas' | 'city' | 'cityService' | 'blog' | 'post' | 'page'

export interface RouteEntry {
  path: string
  kind: RouteKind
  /** CMS document id, if the route is backed by a document. */
  documentId?: string
  /** Page this one belongs to when the URL does not show it (a service in a town → the town page). */
  parentPath?: string
  title: string
  /** Short label for breadcrumbs and navigation; defaults to title. */
  label?: string
  indexable: boolean
  lastModified?: string
}

export class RouteConflictError extends Error {
  constructor(
    readonly path: string,
    readonly existing: RouteEntry,
    readonly incoming: RouteEntry,
  ) {
    super(
      `URL-Konflikt: ${path} wird von ${existing.kind}${existing.documentId ? ` (${existing.documentId})` : ''} und ${incoming.kind}${incoming.documentId ? ` (${incoming.documentId})` : ''} beansprucht.`,
    )
    this.name = 'RouteConflictError'
  }
}

/** Normalizes an internal path: leading slash, trailing slash, lowercase, no query or hash. */
export function normalizePath(path: string): string {
  let clean = path.trim().split(/[?#]/)[0] ?? ''
  if (!clean.startsWith('/')) clean = `/${clean}`
  clean = clean.replace(/\/{2,}/g, '/').toLowerCase()
  const lastSegment = clean.split('/').pop() ?? ''
  if (!clean.endsWith('/') && !lastSegment.includes('.')) clean = `${clean}/`
  return clean
}

/**
 * Registry of every page that exists in the current build. Internal links,
 * the sitemap and redirect validation all read from it, so a link can only
 * point to a page that is actually generated.
 */
export class RouteRegistry {
  private readonly entries = new Map<string, RouteEntry>()

  register(entry: RouteEntry): void {
    const path = normalizePath(entry.path)
    const existing = this.entries.get(path)
    if (existing) throw new RouteConflictError(path, existing, entry)
    this.entries.set(path, { ...entry, path })
  }

  has(path: string): boolean {
    return this.entries.has(normalizePath(path))
  }

  get(path: string): RouteEntry | undefined {
    return this.entries.get(normalizePath(path))
  }

  byDocumentId(documentId: string): RouteEntry | undefined {
    for (const entry of this.entries.values()) if (entry.documentId === documentId) return entry
    return undefined
  }

  all(): RouteEntry[] {
    return [...this.entries.values()].sort((a, b) => a.path.localeCompare(b.path))
  }

  indexable(): RouteEntry[] {
    return this.all().filter((e) => e.indexable)
  }
}

/** Validates a slug for a root-level static page such as /impressum/. */
export function validateRootPageSlug(slug: string): string | undefined {
  if (!isValidSlug(slug)) return `„${slug}“ ist kein gültiger URL-Teil.`
  if (isReservedRootSlug(slug)) return `„${slug}“ ist für einen Website-Bereich reserviert.`
  return undefined
}

export interface RedirectRule {
  from: string
  to: string
  statusCode: Redirect['statusCode']
}

export interface RedirectValidation {
  valid: RedirectRule[]
  rejected: { redirect: Redirect; reason: string }[]
}

function isExternal(target: string): boolean {
  return /^https?:\/\//i.test(target)
}

/**
 * Validates CMS redirects against the generated routes:
 * - the source must not shadow an existing page,
 * - an internal target must exist (or itself be a valid redirect source is NOT allowed: no chains),
 * - duplicates and self-redirects are rejected.
 */
export function validateRedirects(redirects: readonly Redirect[], registry: RouteRegistry): RedirectValidation {
  const valid: RedirectRule[] = []
  const rejected: RedirectValidation['rejected'] = []
  const sources = new Set<string>()
  // Sources that would actually redirect (a source shadowing a page is rejected below).
  const allSources = new Set(redirects.map((r) => normalizePath(r.from)).filter((from) => !registry.has(from)))

  for (const redirect of redirects) {
    const from = normalizePath(redirect.from)
    // trim first: a pasted ' https://…' must still count as external
    const target = redirect.to.trim()
    const to = isExternal(target) ? target : normalizePath(target)
    if (from === '/') rejected.push({ redirect, reason: 'Die Startseite kann nicht umgeleitet werden.' })
    else if (from === to) rejected.push({ redirect, reason: 'Quelle und Ziel sind identisch.' })
    else if (sources.has(from)) rejected.push({ redirect, reason: 'Für diese Quelle existiert bereits eine Weiterleitung.' })
    else if (registry.has(from))
      rejected.push({ redirect, reason: 'Unter der Quell-URL existiert eine Seite; die Weiterleitung würde sie verdecken.' })
    else if (!isExternal(to) && allSources.has(to))
      rejected.push({ redirect, reason: 'Weiterleitungsketten sind nicht erlaubt; bitte direkt auf das Endziel verweisen.' })
    else if (!isExternal(to) && !registry.has(to)) rejected.push({ redirect, reason: 'Das Ziel existiert in diesem Build nicht.' })
    else {
      sources.add(from)
      valid.push({ from, to, statusCode: redirect.statusCode })
    }
  }
  return { valid, rejected }
}

/** Renders rules in Cloudflare `_redirects` format. Paths are also redirected without trailing slash. */
/** Permanent redirects from earlier URL schemes (town pages used to live under /einsatzgebiete/{town}/). */
export const LEGACY_REDIRECTS: readonly RedirectRule[] = [
  { from: '/einsatzgebiete/:slug/', to: `/${CITY_PATH_PREFIX}:slug/`, statusCode: 301 },
]

export function toCloudflareRedirects(rules: readonly RedirectRule[]): string {
  const lines: string[] = []
  for (const rule of rules) {
    lines.push(`${rule.from} ${rule.to} ${rule.statusCode}`)
    if (rule.from.endsWith('/') && rule.from !== '/') lines.push(`${rule.from.slice(0, -1)} ${rule.to} ${rule.statusCode}`)
  }
  return lines.length > 0 ? `${lines.join('\n')}\n` : ''
}
