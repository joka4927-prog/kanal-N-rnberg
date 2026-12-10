/**
 * Read-only checks of the deployed site (scripts/verify-live.ts, owner 2026-12-10). The page checks of
 * the build (output-checks.ts) run again on the live HTML; this module adds what only the live site has:
 * HTTP status and headers, redirects, robots.txt and the sitemap as served, and the comparison of every
 * live page with the build that was deployed (unexpected content changes).
 */
import { createHash } from 'node:crypto'
import { decodeEntities, extractFacts } from '../output-checks.ts'

export interface HttpResult {
  status: number
  location?: string
  headers: Record<string, string>
}

/** `<loc>` entries of a sitemap as URL paths, in order; other origins are reported separately. */
export function sitemapPaths(xml: string, origin: string): { paths: string[]; foreign: string[] } {
  const paths: string[] = []
  const foreign: string[] = []
  for (const [, loc = ''] of xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)) {
    const url = decodeEntities(loc)
    if (url.startsWith(`${origin}/`)) paths.push(url.slice(origin.length))
    else foreign.push(url)
  }
  return { paths, foreign }
}

/** robots.txt must name the sitemap of this origin and, while the site may be indexed, block nothing. */
export function robotsIssues(robots: string, origin: string, indexing: boolean): string[] {
  const issues: string[] = []
  const lines = robots.split(/\r?\n/).map((l) => l.trim())
  if (!lines.some((l) => l.toLowerCase() === `sitemap: ${origin}/sitemap.xml`.toLowerCase()))
    issues.push(`robots.txt does not name ${origin}/sitemap.xml`)
  const blocksAll = lines.some((l) => /^disallow:\s*\/\s*$/i.test(l))
  if (indexing && blocksAll) issues.push('robots.txt blocks the whole site although it may be indexed')
  return issues
}

/**
 * A redirect is right when it has an expected status and its target (absolute or relative to the
 * request) is the expected URL, query string included.
 */
export function redirectIssue(request: string, result: HttpResult, expected: { statuses: number[]; target: string }): string | undefined {
  if (!expected.statuses.includes(result.status))
    return `${request} answered ${result.status}, expected ${expected.statuses.join(' or ')} to ${expected.target}`
  const target = result.location ? new URL(result.location, request).href : ''
  if (target !== new URL(expected.target).href) return `${request} redirects to ${target || 'nowhere'}, expected ${expected.target}`
  return undefined
}

/** Headers that must not keep an indexable page out of Google. */
export function headerIssues(result: HttpResult, indexable: boolean): string[] {
  const issues: string[] = []
  const robots = result.headers['x-robots-tag']
  if (indexable && robots && /noindex|none/i.test(robots)) issues.push(`X-Robots-Tag "${robots}" on an indexable page`)
  const type = result.headers['content-type'] ?? ''
  if (!/text\/html/i.test(type)) issues.push(`content type "${type}" instead of text/html`)
  return issues
}

/** Live HTML without what Cloudflare adds on the way (Web Analytics beacon, e-mail decoder). */
export function normalizeLiveHtml(html: string): string {
  return html
    .replace(/<script\b[^>]*(?:cloudflareinsights\.com|data-cf-beacon|cdn-cgi\/scripts)[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<!--\s*Cloudflare Pages Analytics\s*-->/gi, '')
}

export interface Fingerprint {
  title?: string
  description?: string
  canonical?: string
  robots?: string
  h1?: string
  /** Hash of the visible text of <body>: changes whenever a reader would see different text. */
  text: string
}

export function fingerprint(rawHtml: string): Fingerprint {
  const html = normalizeLiveHtml(rawHtml)
  const facts = extractFacts(html)
  const h1 = /<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(html)?.[1]
  const body = html.slice(Math.max(0, html.search(/<body\b/i)))
  const text = decodeEntities(
    body
      .replace(/<(script|style|svg|template|noscript)\b[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim(),
  )
  return {
    title: facts.title,
    description: facts.description && decodeEntities(facts.description),
    canonical: facts.canonical,
    robots: facts.robots,
    h1:
      h1 &&
      decodeEntities(
        h1
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim(),
      ),
    text: createHash('sha256').update(text).digest('hex').slice(0, 16),
  }
}

/** What differs between the live page and the page of the deployed build. */
export function fingerprintChanges(live: Fingerprint, built: Fingerprint): string[] {
  const changes: string[] = []
  for (const key of ['title', 'description', 'canonical', 'robots', 'h1'] as const)
    if (live[key] !== built[key]) changes.push(`${key}: live "${live[key] ?? ''}", build "${built[key] ?? ''}"`)
  if (live.text !== built.text) changes.push('visible text differs from the build')
  return changes
}

/** The phone and e-mail the site announces in its JSON-LD (fallback when no build report is at hand). */
export function contactFromJsonLd(html: string): { phoneE164?: string; email?: string } {
  for (const json of extractFacts(html).jsonLd) {
    try {
      const data = JSON.parse(json) as { telephone?: unknown; email?: unknown }
      if (typeof data.telephone === 'string' || typeof data.email === 'string')
        return {
          phoneE164: typeof data.telephone === 'string' ? data.telephone : undefined,
          email: typeof data.email === 'string' ? data.email : undefined,
        }
    } catch {
      // invalid JSON-LD is reported by the page checks
    }
  }
  return {}
}

/** Internal links of a page (paths without query or fragment), for crawling everything that is linked. */
export function internalPaths(html: string): string[] {
  const found = new Set<string>()
  for (const href of extractFacts(html).links) {
    const value = decodeEntities(href)
    if (!value.startsWith('/') || value.startsWith('//')) continue
    const path = value.split(/[?#]/)[0]
    if (path) found.add(path)
  }
  return [...found]
}

export interface Issue {
  check: string
  path: string
  message: string
}

/** Markdown summary for the job summary and the report file. */
export function liveReport(meta: { base: string; date: string; pages: number; notes: string[] }, issues: readonly Issue[]): string {
  const lines = [`# Post-deployment check – ${meta.date}`, '', `Site ${meta.base}: ${meta.pages} pages fetched. Read-only.`, '']
  if (meta.notes.length) lines.push(...meta.notes.map((n) => `- ${n}`), '')
  if (issues.length === 0) lines.push('**All checks passed.**')
  else {
    lines.push(`**${issues.length} problem(s):**`, '')
    const byCheck = new Map<string, Issue[]>()
    for (const issue of issues) byCheck.set(issue.check, [...(byCheck.get(issue.check) ?? []), issue])
    for (const [check, list] of byCheck) {
      lines.push(`## ${check} (${list.length})`, '')
      for (const issue of list.slice(0, 50)) lines.push(`- \`${issue.path}\` ${issue.message}`)
      if (list.length > 50) lines.push(`- … and ${list.length - 50} more`)
      lines.push('')
    }
  }
  return `${lines.join('\n')}\n`
}
