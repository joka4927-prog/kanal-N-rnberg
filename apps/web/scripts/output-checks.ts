/**
 * Production output checks on generated HTML (no dependencies, regex-based on
 * Astro's predictable output). Used by scripts/check-output.ts and unit tests.
 */

export interface PageFile {
  /** URL path, e.g. /rohrreinigung-fuerth/ */
  path: string
  html: string
}

export interface OutputIssue {
  path: string
  message: string
}

const PLACEHOLDER = /\[(?:COMPANY_NAME|TELEFONNUMMER|E-MAIL|FIRMENNAME|ANSCHRIFT|PLACEHOLDER|RECHTLICHER FIRMENNAME)[^\]]*\]/

function attr(tag: string, name: string): string | undefined {
  const match = new RegExp(`${name}\\s*=\\s*"([^"]*)"`, 'i').exec(tag)
  return match?.[1]
}

function metaContent(html: string, key: 'name' | 'property', value: string): string | undefined {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) if (attr(tag, key) === value) return attr(tag, 'content')
  return undefined
}

export function decodeEntities(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
}

export interface PageFacts {
  title?: string
  description?: string
  canonical?: string
  robots?: string
  h1Count: number
  links: string[]
  jsonLd: string[]
  imagesWithoutAlt: number
}

export function extractFacts(html: string): PageFacts {
  const title = /<title>([^<]*)<\/title>/i.exec(html)?.[1]
  const canonicalTag = (html.match(/<link\b[^>]*>/gi) ?? []).find((t) => attr(t, 'rel') === 'canonical')
  const links = (html.match(/<a\b[^>]*>/gi) ?? []).map((t) => attr(t, 'href')).filter((h): h is string => Boolean(h))
  const jsonLd = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)].map((m) => m[1] ?? '')
  const images = html.match(/<img\b[^>]*>/gi) ?? []
  return {
    title: title ? decodeEntities(title) : undefined,
    description: metaContent(html, 'name', 'description'),
    canonical: canonicalTag ? attr(canonicalTag, 'href') : undefined,
    robots: metaContent(html, 'name', 'robots'),
    h1Count: (html.match(/<h1\b/gi) ?? []).length,
    links,
    jsonLd,
    imagesWithoutAlt: images.filter((t) => !/\balt\s*=/.test(t)).length,
  }
}

export interface CheckInput {
  pages: PageFile[]
  /** Paths listed in sitemap.xml (pathname only). */
  sitemap: string[]
  /** Source paths of _redirects rules. */
  redirectSources: string[]
  /** Static files that exist besides pages (e.g. /favicon.svg). */
  assets: Set<string>
  siteUrl: string
}

/** Runs all checks and returns every problem found. */
export function checkOutput(input: CheckInput): OutputIssue[] {
  const issues: OutputIssue[] = []
  const pagePaths = new Set(input.pages.map((p) => p.path))
  const sitemap = new Set(input.sitemap)
  const titles = new Map<string, string>()
  const descriptions = new Map<string, string>()
  const origin = input.siteUrl.replace(/\/+$/, '')

  for (const page of input.pages) {
    const add = (message: string) => issues.push({ path: page.path, message })
    const facts = extractFacts(page.html)
    const isErrorPage = page.path === '/404.html'

    if (facts.h1Count !== 1) add(`expected exactly one <h1>, found ${facts.h1Count}`)
    if (!facts.title?.trim()) add('missing <title>')
    if (!facts.description?.trim()) add('missing meta description')
    if (!facts.robots) add('missing meta robots')
    if (facts.imagesWithoutAlt > 0) add(`${facts.imagesWithoutAlt} <img> without alt attribute`)
    for (const json of facts.jsonLd) {
      try {
        JSON.parse(json)
      } catch {
        add('invalid JSON-LD')
      }
    }

    const indexable = Boolean(facts.robots && !facts.robots.includes('noindex'))
    if (!isErrorPage) {
      if (facts.canonical !== `${origin}${page.path}`) add(`canonical "${facts.canonical}" does not match ${origin}${page.path}`)
      if (indexable && !sitemap.has(page.path)) add('indexable page missing from sitemap.xml')
      if (!indexable && sitemap.has(page.path)) add('noindex page listed in sitemap.xml')
    } else if (indexable) add('404 page must be noindex')

    if (indexable) {
      const placeholder = PLACEHOLDER.exec(page.html)
      if (placeholder) add(`placeholder "${placeholder[0]}" on an indexable page`)
      if (facts.title) {
        const other = titles.get(facts.title)
        if (other) add(`duplicate title (also on ${other})`)
        else titles.set(facts.title, page.path)
      }
      if (facts.description) {
        const other = descriptions.get(facts.description)
        if (other) add(`duplicate meta description (also on ${other})`)
        else descriptions.set(facts.description, page.path)
      }
    }

    for (const raw of facts.links) {
      const href = decodeEntities(raw)
      if (!href.startsWith('/') || href.startsWith('//')) continue
      const target = href.split(/[?#]/)[0] ?? ''
      if (!target) continue
      const resolves = pagePaths.has(target) || input.assets.has(target) || input.redirectSources.includes(target)
      if (!resolves) add(`broken internal link: ${href}`)
    }
  }

  for (const path of sitemap) if (!pagePaths.has(path)) issues.push({ path, message: 'sitemap lists a page that does not exist' })
  return issues
}
