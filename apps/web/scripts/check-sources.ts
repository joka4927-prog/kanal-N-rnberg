/**
 * Recurring check of the external sources cited on the site (owner's Phase 3 brief §10, 2026-12-10). Read-only.
 *
 *   node scripts/check-sources.ts [--base https://kanalreinigung-zentrale.de] [--dist dist] [--out .reports]
 *
 * --base  live site: pages come from its sitemap (default)
 * --dist  a local build instead: every index.html in the folder
 * Each external URL is requested once (GET, honest generic user agent, one request at a time per host,
 * one retry for 429/5xx/network). 403/429 count as „blocked“ – check those in a browser, never delete a
 * source for that status alone. Writes sources-<date>.md/.json and compares with the previous run.
 * Exit code 1 only with --assert and a source that is gone (404/410) or unreachable after the retry.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { parseArgs } from 'node:util'
import { sitemapPaths } from './live/verify-lib.ts'
import { classify, externalLinks, sourcesMarkdown, type Probe, type SourceRecord } from './sources/sources-lib.ts'

const { values: args } = parseArgs({
  options: {
    base: { type: 'string', default: 'https://kanalreinigung-zentrale.de' },
    dist: { type: 'string' },
    out: { type: 'string', default: '.reports' },
    assert: { type: 'boolean', default: false },
  },
})
const USER_AGENT = 'source-link-check/1.0 (read-only)'
const base = (args.base as string).replace(/\/+$/, '')
const ownHost = new URL(base).hostname

async function get(url: string, redirect: RequestRedirect): Promise<Response> {
  return fetch(url, {
    redirect,
    headers: { 'user-agent': USER_AGENT, accept: 'text/html,application/pdf,*/*' },
    signal: AbortSignal.timeout(20_000),
  })
}

async function pages(): Promise<Map<string, string>> {
  const html = new Map<string, string>()
  if (args.dist) {
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const full = join(dir, name)
        if (statSync(full).isDirectory()) walk(full)
        else if (name === 'index.html')
          html.set(
            `/${relative(args.dist as string, dir)
              .split(sep)
              .join('/')}/`.replace(/\/+/g, '/'),
            readFileSync(full, 'utf8'),
          )
      }
    }
    walk(args.dist)
    return html
  }
  const { paths } = sitemapPaths(await (await get(`${base}/sitemap.xml`, 'follow')).text(), base)
  const queue = [...paths]
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      for (let path = queue.shift(); path; path = queue.shift()) html.set(path, await (await get(`${base}${path}`, 'follow')).text())
    }),
  )
  return html
}

async function probe(url: string): Promise<Probe> {
  try {
    const first = await get(url, 'manual')
    await first.body?.cancel()
    if (first.status >= 300 && first.status < 400 && first.headers.get('location')) {
      const final = await get(url, 'follow')
      await final.body?.cancel()
      return { url, status: final.status, finalUrl: final.url, firstStatus: first.status, headers: Object.fromEntries(final.headers) }
    }
    return { url, status: first.status, headers: Object.fromEntries(first.headers) }
  } catch (error) {
    return { url, error: error instanceof Error ? (error.cause instanceof Error ? error.cause.message : error.message) : String(error) }
  }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const html = await pages()
const citing = new Map<string, Set<string>>()
for (const [path, page] of html)
  for (const url of externalLinks(page, ownHost)) (citing.get(url) ?? citing.set(url, new Set()).get(url))?.add(path)

// One request at a time per host, hosts in parallel.
const byHost = new Map<string, string[]>()
for (const url of citing.keys()) {
  const host = new URL(url).hostname
  byHost.set(host, [...(byHost.get(host) ?? []), url])
}
const records: SourceRecord[] = []
await Promise.all(
  [...byHost.values()].map(async (urls) => {
    for (const url of urls) {
      let verdict = classify(await probe(url))
      if (verdict.state === 'network' || verdict.state === 'server-error' || verdict.detail.startsWith('HTTP 429')) {
        await sleep(5_000)
        verdict = classify(await probe(url))
      }
      records.push({ ...verdict, pages: [...(citing.get(url) ?? [])].sort() })
      await sleep(300)
    }
  }),
)
records.sort((a, b) => a.url.localeCompare(b.url))

const outDir = args.out as string
mkdirSync(outDir, { recursive: true })
const date = new Date().toISOString().slice(0, 10)
const previousFile = readdirSync(outDir)
  .filter((name) => /^sources-\d{4}-\d{2}-\d{2}\.json$/.test(name) && name !== `sources-${date}.json`)
  .sort()
  .pop()
const previous = previousFile ? (JSON.parse(readFileSync(join(outDir, previousFile), 'utf8')) as SourceRecord[]) : undefined
const markdown = sourcesMarkdown({ base: args.dist ? `${args.dist} (lokaler Build)` : base, date, pages: html.size }, records, previous)
writeFileSync(join(outDir, `sources-${date}.json`), JSON.stringify(records, null, 2))
writeFileSync(join(outDir, `sources-${date}.md`), markdown)
if (process.env.GITHUB_STEP_SUMMARY && existsSync(process.env.GITHUB_STEP_SUMMARY))
  writeFileSync(process.env.GITHUB_STEP_SUMMARY, markdown, { flag: 'a' })
console.log(markdown)
const broken = records.filter((r) => r.state === 'gone' || r.state === 'network')
if (args.assert && broken.length > 0) process.exit(1)
