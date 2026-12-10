/**
 * Read-only post-deployment verification of the live site (owner 2026-12-10). It only sends GET requests.
 *
 *   node scripts/verify-live.ts --base https://kanalreinigung-zentrale.de --dist dist [--mobile]
 *        [--expect-www-redirect] [--expect-permanent-slash] [--out .reports]
 *
 * Checks: robots.txt and sitemap as served (and equal to the build), every page in the sitemap plus
 * every internally linked page (status, X-Robots-Tag, content type), the build's page checks on the
 * live HTML (canonical, robots, titles, descriptions, H1, JSON-LD, broken links, link texts, tel: and
 * mailto: against the central contact data, phone numbers of others), redirects (old town URLs, http,
 * www, trailing slash, 404 page), unexpected content changes (live page ≠ deployed build), and with
 * --mobile the layout of each page type on a phone (no horizontal scrolling, call bar with the right number).
 * Performance is checked by scripts/perf-check.ts. Exit code 1 on any problem; the report goes to
 * .reports/verify-live.md (and the GitHub job summary), so a failed run is the notification.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import { parseArgs } from 'node:util'
import { checkOutput, type ContactConfig, type PageFile } from './output-checks.ts'
import { PAGE_TYPES } from './perf/perf-lib.ts'
import {
  contactFromJsonLd,
  fingerprint,
  fingerprintChanges,
  headerIssues,
  internalPaths,
  liveReport,
  normalizeLiveHtml,
  redirectIssue,
  robotsIssues,
  sitemapPaths,
  type Fingerprint,
  type HttpResult,
  type Issue,
} from './live/verify-lib.ts'

const root = join(import.meta.dirname, '..')
const { values: args } = parseArgs({
  options: {
    base: { type: 'string', default: 'https://kanalreinigung-zentrale.de' },
    dist: { type: 'string' },
    mobile: { type: 'boolean', default: false },
    'expect-www-redirect': { type: 'boolean', default: false },
    'expect-permanent-slash': { type: 'boolean', default: false },
    out: { type: 'string', default: join(root, '.reports') },
    concurrency: { type: 'string', default: '6' },
    channel: { type: 'string', default: process.env.PW_CHANNEL },
  },
})
const origin = new URL(args.base!).origin
const host = new URL(origin).host
const issues: Issue[] = []
const notes: string[] = []
const fail = (check: string, path: string, message: string) => issues.push({ check, path, message })
const USER_AGENT = 'kanal2-post-deploy-check/1.0 (read-only)'

async function get(url: string): Promise<HttpResult & { body: string }> {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { redirect: 'manual', headers: { 'user-agent': USER_AGENT, accept: 'text/html,*/*' } })
      const headers = Object.fromEntries([...response.headers.entries()].map(([k, v]) => [k.toLowerCase(), v]))
      const body = response.status === 200 ? await response.text() : ''
      return { status: response.status, location: headers.location, headers, body }
    } catch (error) {
      if (attempt >= 3) return { status: 0, headers: {}, body: '', location: String(error) }
      await new Promise((r) => setTimeout(r, 1000 * attempt))
    }
  }
}

/** The deployed build: its pages, sitemap, redirect rules and build report (contact data, indexing). */
function readDist(dir: string) {
  const out = resolve(root, dir)
  const pages = new Map<string, string>()
  const walk = (d: string): string[] =>
    readdirSync(d).flatMap((n) => (n.startsWith('.') ? [] : statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]))
  for (const file of walk(out)) {
    const url = `/${relative(out, file).split(sep).join('/')}`
    if (url.endsWith('/index.html')) pages.set(url.slice(0, -'index.html'.length), readFileSync(file, 'utf8'))
  }
  const redirects = existsSync(join(out, '_redirects'))
    ? readFileSync(join(out, '_redirects'), 'utf8')
        .split('\n')
        .map((l) => l.trim().split(/\s+/))
        .filter((parts) => parts[0]?.startsWith('/') && parts[1])
        .map(([source = '', target = '', status = '301']) => ({ source, target, status: Number(status) }))
    : []
  const sitemap = existsSync(join(out, 'sitemap.xml')) ? sitemapPaths(readFileSync(join(out, 'sitemap.xml'), 'utf8'), origin).paths : []
  const robots = existsSync(join(out, 'robots.txt')) ? readFileSync(join(out, 'robots.txt'), 'utf8') : undefined
  let report: { indexing?: boolean; contact?: ContactConfig } | undefined
  const reportsDir = join(root, '.reports')
  if (existsSync(reportsDir))
    for (const name of readdirSync(reportsDir).filter((n) => /^build-report.*\.json$/.test(n))) {
      const data = JSON.parse(readFileSync(join(reportsDir, name), 'utf8')) as {
        outDir?: string
        indexing?: boolean
        contact?: ContactConfig
      }
      if (data.outDir && resolve(data.outDir) === out) report = data
    }
  return { pages, redirects, sitemap, robots, report }
}

const dist = args.dist ? readDist(args.dist) : undefined
if (dist && dist.pages.size === 0) {
  console.error(`No pages in ${args.dist}.`)
  process.exit(2)
}

// robots.txt and sitemap
const robots = await get(`${origin}/robots.txt`)
if (robots.status !== 200) fail('robots.txt', '/robots.txt', `answered ${robots.status}`)
const indexing = dist?.report?.indexing ?? true
for (const message of robotsIssues(robots.body, origin, indexing)) fail('robots.txt', '/robots.txt', message)
if (dist?.robots !== undefined && robots.body.trim() !== dist.robots.trim())
  fail('robots.txt', '/robots.txt', 'differs from the deployed build')

const sitemapResponse = await get(`${origin}/sitemap.xml`)
if (sitemapResponse.status !== 200) fail('Sitemap', '/sitemap.xml', `answered ${sitemapResponse.status}`)
const sitemap = sitemapPaths(sitemapResponse.body, origin)
for (const url of sitemap.foreign) fail('Sitemap', '/sitemap.xml', `lists ${url} (other origin)`)
if (sitemap.paths.length === 0) fail('Sitemap', '/sitemap.xml', 'lists no page')
if (dist) {
  const built = new Set(dist.sitemap)
  for (const path of sitemap.paths) if (!built.has(path)) fail('Sitemap', path, 'listed live, not in the deployed build')
  for (const path of built) if (!sitemap.paths.includes(path)) fail('Sitemap', path, 'in the deployed build, missing live')
}

// every page in the sitemap or the build, and everything they link
const fetched = new Map<string, HttpResult & { body: string }>()
const queue = [...new Set(['/', ...sitemap.paths, ...(dist ? dist.pages.keys() : [])])]
const assets = new Set<string>()
const seen = new Set(queue)
async function worker() {
  for (let path = queue.shift(); path !== undefined; path = queue.shift()) {
    const result = await get(`${origin}${path}`)
    fetched.set(path, result)
    if (result.status !== 200 || !/text\/html/i.test(result.headers['content-type'] ?? '')) continue
    for (const link of internalPaths(result.body)) {
      if (seen.has(link)) continue
      seen.add(link)
      queue.push(link)
    }
  }
}
await Promise.all(Array.from({ length: Math.max(1, Number(args.concurrency)) }, worker))

const pages: PageFile[] = []
for (const [path, result] of fetched) {
  const isHtml = /text\/html/i.test(result.headers['content-type'] ?? '')
  if (result.status === 200 && !isHtml) {
    assets.add(path)
    continue
  }
  if (result.status === 200) {
    const indexable = sitemap.paths.includes(path)
    for (const message of headerIssues(result, indexable)) fail('HTTP', path, message)
    pages.push({ path, html: normalizeLiveHtml(result.body) })
  } else if (result.status >= 300 && result.status < 400)
    fail('Internal links', path, `linked or listed, but redirects (${result.status}) to ${result.location}`)
  else fail('HTTP', path, `answered ${result.status || 'nothing'}${result.status === 0 ? ` (${result.location})` : ''}`)
}

// the build's page checks on the live HTML, with the central contact data
const home = fetched.get('/')
const contact: ContactConfig = dist?.report?.contact ?? contactFromJsonLd(home?.body ?? '')
if (!dist?.report?.contact) notes.push('Contact data taken from the live JSON-LD (no build report given).')
for (const issue of checkOutput({
  pages,
  sitemap: sitemap.paths,
  redirectSources: dist?.redirects.map((r) => r.source) ?? [],
  assets,
  siteUrl: origin,
  contact,
}))
  fail('Page checks', issue.path, issue.message)

// redirects
const redirects = dist?.redirects.length
  ? dist.redirects
  : sitemap.paths
      .filter((p) => /^\/rohrreinigung-[a-z0-9-]+\/$/.test(p))
      .map((target) => ({ source: `/einsatzgebiete/${target.slice('/rohrreinigung-'.length)}`, target, status: 301 }))
for (const rule of redirects) {
  const result = await get(`${origin}${rule.source}`)
  const message = redirectIssue(`${origin}${rule.source}`, result, { statuses: [rule.status], target: `${origin}${rule.target}` })
  if (message) fail('Redirects', rule.source, message)
}
const sample = sitemap.paths.find((p) => p !== '/') ?? '/'
const checks: { request: string; statuses: number[]; target: string; check: string; required: boolean }[] = [
  {
    check: 'HTTPS',
    request: `http://${host}${sample}?check=1`,
    statuses: [301, 308],
    target: `${origin}${sample}?check=1`,
    required: true,
  },
  {
    check: 'www',
    request: `https://www.${host}${sample}?check=1`,
    statuses: [301, 308],
    target: `${origin}${sample}?check=1`,
    required: Boolean(args['expect-www-redirect']),
  },
  {
    check: 'Trailing slash',
    request: `${origin}${sample.replace(/\/$/, '')}?check=1`,
    statuses: args['expect-permanent-slash'] ? [301, 308] : [301, 307, 308],
    target: `${origin}${sample}?check=1`,
    required: true,
  },
]
for (const check of checks) {
  const result = await get(check.request)
  const message = redirectIssue(check.request, result, check)
  if (message && check.required) fail('Redirects', check.request, message)
  else
    notes.push(`${check.check}: ${check.request} → ${result.status} ${result.location ?? ''}${message ? ' (not required yet)' : ''}`.trim())
}
const missing = await get(`${origin}/diese-seite-gibt-es-nicht-${Date.now()}/`)
if (missing.status !== 404) fail('404 page', '/diese-seite-gibt-es-nicht-…/', `answered ${missing.status}, expected 404`)

// unexpected content changes: the live page must be the page of the deployed build
const fingerprints: Record<string, Fingerprint> = {}
for (const page of pages) fingerprints[page.path] = fingerprint(page.html)
if (dist) {
  for (const page of pages) {
    const built = dist.pages.get(page.path)
    if (!built) fail('Content', page.path, 'live page that the deployed build does not have')
    else for (const change of fingerprintChanges(fingerprints[page.path]!, fingerprint(built))) fail('Content', page.path, change)
  }
} else {
  const previousFile = join(args.out!, 'live-fingerprints.json')
  if (existsSync(previousFile)) {
    const previous = JSON.parse(readFileSync(previousFile, 'utf8')) as Record<string, Fingerprint>
    const changed = Object.keys(fingerprints).filter((p) => previous[p] && fingerprintChanges(fingerprints[p]!, previous[p]!).length > 0)
    const added = Object.keys(fingerprints).filter((p) => !previous[p])
    const removed = Object.keys(previous).filter((p) => !fingerprints[p])
    notes.push(
      `Since the last run: ${changed.length} page(s) changed, ${added.length} new, ${removed.length} gone (${[...changed, ...added, ...removed].slice(0, 10).join(', ')}).`,
    )
  }
}

// mobile layout of each page type
if (args.mobile) {
  const { chromium, devices } = await import('@playwright/test')
  const browser = await chromium.launch({ channel: args.channel || undefined })
  try {
    const context = await browser.newContext({ ...devices['Pixel 7'], locale: 'de-DE' })
    const page = await context.newPage()
    for (const type of PAGE_TYPES.filter((t) => fetched.get(t.path)?.status === 200)) {
      await page.goto(`${origin}${type.path}`, { waitUntil: 'load' })
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      if (overflow > 0) fail('Mobile layout', type.path, `scrolls sideways by ${overflow} px`)
      if (!(await page.locator('h1').first().isVisible())) fail('Mobile layout', type.path, 'H1 not visible')
      const bar = page.locator('[data-mobile-call-bar]')
      const call = bar.locator('a[href^="tel:"]').first()
      if (!(await bar.isVisible())) fail('Mobile layout', type.path, 'call bar not visible')
      else if (contact.phoneE164 && (await call.getAttribute('href')) !== `tel:${contact.phoneE164}`)
        fail('Mobile layout', type.path, `call bar dials ${await call.getAttribute('href')}, expected tel:${contact.phoneE164}`)
    }
  } finally {
    await browser.close()
  }
}

const date = new Date().toISOString()
const report = liveReport({ base: origin, date: date.slice(0, 16).replace('T', ' '), pages: pages.length, notes }, issues)
mkdirSync(args.out!, { recursive: true })
writeFileSync(join(args.out!, 'verify-live.md'), report)
writeFileSync(join(args.out!, 'verify-live.json'), JSON.stringify({ origin, date, pages: pages.length, notes, issues }, null, 2))
writeFileSync(join(args.out!, 'live-fingerprints.json'), JSON.stringify(fingerprints, null, 2))
if (process.env.GITHUB_STEP_SUMMARY) writeFileSync(process.env.GITHUB_STEP_SUMMARY, report, { flag: 'a' })
if (process.env.GITHUB_ACTIONS)
  for (const issue of issues.slice(0, 20)) console.log(`::error title=${issue.check}::${issue.path} ${issue.message}`)
console.log(report)
process.exit(issues.length > 0 ? 1 : 0)
