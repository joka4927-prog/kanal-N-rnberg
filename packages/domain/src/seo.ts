import type { BlogPost, City, Service, SiteSettings } from './model'
import { normalizePath } from './routing'
import type { Breadcrumb } from './linking'
import { SERP_LIMITS, titleWidthPx } from './serp'
import { truncate } from './text'

export const TITLE_MAX_LENGTH = 65
export const DESCRIPTION_MAX_LENGTH = 160

/**
 * "Page | Brand" when it fits into Google's title width (pixel estimate, see
 * serp.ts); otherwise the page title alone. Never repeats the brand.
 */
export function buildPageTitle(title: string, brand: string): string {
  const clean = title.trim()
  if (!brand || clean.toLowerCase().includes(brand.toLowerCase())) return clean
  const combined = `${clean} | ${brand}`
  return titleWidthPx(combined) <= SERP_LIMITS.titlePx ? combined : clean
}

export function buildMetaDescription(...candidates: (string | undefined)[]): string {
  const first = candidates.find((c) => c && c.trim().length > 0) ?? ''
  return truncate(first, DESCRIPTION_MAX_LENGTH)
}

/** Absolute, self-referencing canonical URL. */
export function canonicalUrl(siteUrl: string, path: string): string {
  return `${siteUrl.replace(/\/+$/, '')}${normalizePath(path)}`
}

export function robotsDirective(indexable: boolean): string {
  return indexable ? 'index, follow, max-image-preview:large' : 'noindex, nofollow'
}

// ---------------------------------------------------------------------------
// JSON-LD. Only verified data is used; unconfirmed details are omitted.
// ---------------------------------------------------------------------------

type JsonLd = Record<string, unknown>

export function organizationId(siteUrl: string): string {
  return `${siteUrl.replace(/\/+$/, '')}/#organization`
}

/**
 * Organization data. Returns null unless the identity is complete, so demo
 * builds never publish structured data about a business that does not exist.
 * A postal address is only included when it has been verified; with it the business is a
 * LocalBusiness (HomeAndConstructionBusiness – owner 2026-12-09 asked for LocalBusiness data;
 * "Plumber" would claim the Installateur trade). Without a confirmed address it stays an
 * Organization, because a LocalBusiness needs one.
 */
export function organizationJsonLd(settings: SiteSettings, siteUrl: string, identityVerified: boolean, logoUrl?: string): JsonLd | null {
  if (!identityVerified) return null
  const local = Boolean(settings.address && settings.addressVerified)
  const data: JsonLd = {
    '@context': 'https://schema.org',
    '@type': local ? 'HomeAndConstructionBusiness' : 'Organization',
    '@id': organizationId(siteUrl),
    name: settings.brandName,
    legalName: settings.legalName,
    url: `${siteUrl.replace(/\/+$/, '')}/`,
    telephone: settings.phoneE164,
    email: settings.email,
  }
  if (logoUrl) data.logo = logoUrl
  if (settings.address && settings.addressVerified)
    data.address = {
      '@type': 'PostalAddress',
      streetAddress: settings.address.street,
      postalCode: settings.address.postalCode,
      addressLocality: settings.address.city,
      addressCountry: 'DE',
    }
  const sameAs = settings.socialLinks.map((l) => l.url).filter(Boolean)
  if (sameAs.length > 0) data.sameAs = sameAs
  return data
}

export function websiteJsonLd(siteUrl: string, name: string): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name,
    url: `${siteUrl.replace(/\/+$/, '')}/`,
    inLanguage: 'de-DE',
  }
}

export function breadcrumbJsonLd(items: readonly Breadcrumb[], siteUrl: string, currentPath: string): JsonLd | null {
  if (items.length < 2) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: canonicalUrl(siteUrl, item.href ?? currentPath),
    })),
  }
}

/** The contact page; like the other types it names the business only once its identity is verified. */
export function contactPageJsonLd(input: {
  siteUrl: string
  path: string
  name: string
  description?: string
  identityVerified: boolean
}): JsonLd {
  const data: JsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: input.name,
    url: canonicalUrl(input.siteUrl, input.path),
    inLanguage: 'de-DE',
  }
  if (input.description) data.description = input.description
  if (input.identityVerified) data.about = { '@id': organizationId(input.siteUrl) }
  return data
}

/** Service offered in confirmed areas only. */
export function serviceJsonLd(input: {
  service: Service
  siteUrl: string
  path: string
  areaServed: readonly City[]
  identityVerified: boolean
}): JsonLd {
  const data: JsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: input.service.title,
    serviceType: input.service.shortTitle,
    description: input.service.summary,
    url: canonicalUrl(input.siteUrl, input.path),
  }
  if (input.identityVerified) data.provider = { '@id': organizationId(input.siteUrl) }
  const confirmed = input.areaServed.filter((c) => c.coverage === 'confirmed')
  if (confirmed.length > 0) data.areaServed = confirmed.map((c) => ({ '@type': 'City', name: c.name }))
  return data
}

export function blogPostingJsonLd(input: {
  post: BlogPost
  siteUrl: string
  path: string
  authorName: string
  authorIsOrganization: boolean
  imageUrl?: string
  identityVerified: boolean
}): JsonLd {
  const data: JsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: input.post.title,
    description: input.post.excerpt,
    mainEntityOfPage: canonicalUrl(input.siteUrl, input.path),
    datePublished: input.post.publishedAt,
    dateModified: input.post.updatedAt,
    inLanguage: 'de-DE',
    author: { '@type': input.authorIsOrganization ? 'Organization' : 'Person', name: input.authorName },
  }
  if (input.imageUrl) data.image = input.imageUrl
  if (input.identityVerified) data.publisher = { '@id': organizationId(input.siteUrl) }
  return data
}

/** Serializes JSON-LD safely for inline <script> tags. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')
}

// ---------------------------------------------------------------------------
// Sitemap and robots.txt
// ---------------------------------------------------------------------------

export function sitemapXml(entries: readonly { path: string; lastModified?: string }[], siteUrl: string): string {
  const urls = entries
    .map((e) => {
      const lastmod = e.lastModified ? `<lastmod>${e.lastModified.slice(0, 10)}</lastmod>` : ''
      return `  <url><loc>${escapeXml(canonicalUrl(siteUrl, e.path))}</loc>${lastmod}</url>`
    })
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

export function robotsTxt(allowIndexing: boolean, siteUrl: string): string {
  if (!allowIndexing) return 'User-agent: *\nDisallow: /\n'
  return `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl.replace(/\/+$/, '')}/sitemap.xml\n`
}

/**
 * Preview on the real domain (owner, 2026-12-04): only Google may read, so that Search Console can
 * fetch the pages and the sitemap. Every page still says `noindex`, which Google only sees when it
 * may open the page. All other crawlers stay out.
 */
export function previewRobotsTxt(siteUrl: string): string {
  return `User-agent: Googlebot\nAllow: /\n\nUser-agent: *\nDisallow: /\n\nSitemap: ${siteUrl.replace(/\/+$/, '')}/sitemap.xml\n`
}

function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
}
