/**
 * Uniqueness of the local pages (24 town pages, 192 service pages of towns): editorial text from the
 * CMS and the rendered pages of the live site. Read-only; changes nothing in Sanity or on the site.
 * Method: scripts/content/uniqueness.ts; reading guide: docs/seo/geo/uniqueness.md.
 *
 *   pnpm --filter @nsp/web report:uniqueness [--snapshot fixtures/content.snapshot.json]
 *        [--site https://kanalreinigung-zentrale.de] [--out <folder>] [--offline]
 *
 * Without --snapshot the published content is read from Sanity (public dataset, no token). The HTML
 * is cached in <out>/html/; --offline uses only the cache.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { SITE_CONTENT_QUERY } from '../src/infrastructure/sanity/queries.ts'
import {
  FAIL_AT,
  blockStats,
  decodeEntities,
  editorialText,
  mainBlocks,
  nearestNeighbours,
  nearCopyScope,
  patternGroups,
  neutralize,
  quantile,
  sharedShare,
  shingleSet,
  uniqueShare,
  type LocalText,
} from './content/uniqueness.ts'
import { classifyPage, townSlugs } from './gsc/gsc-lib.ts'

const today = new Date().toISOString().slice(0, 10)
const { values: args } = parseArgs({
  options: {
    snapshot: { type: 'string' },
    site: { type: 'string', default: 'https://kanalreinigung-zentrale.de' },
    out: { type: 'string', default: join(import.meta.dirname, '..', '..', '..', 'reports', 'geo', `uniqueness-${today}`) },
    offline: { type: 'boolean', default: false },
  },
})
const out = resolve(args.out!)
const htmlDir = join(out, 'html')
mkdirSync(htmlDir, { recursive: true })

type Page = LocalText & { id: string; h1: string; cityId?: string; serviceId?: string }
interface Content {
  cities: { id: string; name: string; slug: string }[]
  services: { id: string; shortTitle: string; slug: string }[]
  landingPages: Page[]
  cityServicePages: Page[]
}

async function loadContent(): Promise<{ content: Content; source: string }> {
  if (args.snapshot) return { content: JSON.parse(readFileSync(args.snapshot, 'utf8')) as Content, source: `snapshot ${args.snapshot}` }
  const response = await fetch('https://ooyooxhm.api.sanity.io/v2025-02-19/data/query/production?perspective=published', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ query: SITE_CONTENT_QUERY }),
  })
  if (!response.ok) throw new Error(`Sanity answered ${response.status}`)
  const { result } = (await response.json()) as { result: Content }
  return { content: result, source: `Sanity, published content, read ${new Date().toISOString()}` }
}

const { content, source } = await loadContent()
const cityNames = content.cities.map((c) => c.name)
const allNames = [...cityNames, ...content.services.map((s) => s.shortTitle)]

// ---- 1. editorial text, as the build checks it
const townPrints = content.landingPages.map((p) => ({ id: p.h1, shingles: shingleSet(neutralize(editorialText(p), cityNames)) }))
const townNeighbours = nearestNeighbours(townPrints)
const isService = new Set(content.cityServicePages.map((p) => p.h1))
const servicePrints = [...content.cityServicePages, ...content.landingPages].map((p) => ({
  id: p.h1,
  shingles: shingleSet(neutralize(editorialText(p), allNames)),
}))
// a service page is compared with every other service page and every town page (findCityServiceDuplicates)
const serviceNeighbours = nearestNeighbours(servicePrints, (a) => isService.has(a)).filter((n) => isService.has(n.id))
const editorial = new Map([...townNeighbours, ...serviceNeighbours].map((n) => [n.id, n]))

// ---- 2. rendered pages of the live site
async function sitemapPaths(): Promise<string[]> {
  const cached = join(out, 'sitemap.txt')
  if (args.offline) return readFileSync(cached, 'utf8').split('\n').filter(Boolean)
  const locs = async (url: string): Promise<string[]> => {
    const xml = await (await fetch(url, { headers: { 'user-agent': 'site-audit/1.0' } })).text()
    const found = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!)
    return xml.includes('<sitemapindex') ? (await Promise.all(found.map(locs))).flat() : found
  }
  const paths = (await locs(`${args.site}/sitemap.xml`)).map((u) => new URL(u).pathname)
  writeFileSync(cached, paths.join('\n'))
  return paths
}

const paths = await sitemapPaths()
const towns = townSlugs(paths)
const wanted = paths.filter((p) => ['home', 'town', 'serviceTown', 'service'].includes(classifyPage(p, towns).type))
const cacheFile = (path: string) => join(htmlDir, `${path.replace(/^\/|\/$/g, '').replace(/[^a-z0-9-]+/gi, '_') || 'index'}.html`)

async function html(path: string): Promise<string> {
  const file = cacheFile(path)
  if (existsSync(file)) return readFileSync(file, 'utf8')
  if (args.offline) throw new Error(`not cached: ${path}`)
  const response = await fetch(`${args.site}${path}`, { headers: { 'user-agent': 'site-audit/1.0' } })
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`)
  const text = await response.text()
  writeFileSync(file, text)
  return text
}

const rendered: { path: string; type: string; town?: string; h1: string; blocks: string[] }[] = []
for (let i = 0; i < wanted.length; i += 4) {
  const batch = await Promise.all(
    wanted.slice(i, i + 4).map(async (path) => {
      const page = await html(path)
      const h1 = decodeEntities(/<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(page)?.[1]?.replace(/<[^>]+>/g, ' ') ?? '')
        .replace(/\s+/g, ' ')
        .trim()
      const c = classifyPage(path, towns)
      return { path, type: c.type, town: c.town, h1, blocks: mainBlocks(page) }
    }),
  )
  rendered.push(...batch)
}
const stats = new Map(
  blockStats(
    rendered.map((r) => ({ id: r.path, blocks: r.blocks, group: r.type })),
    allNames,
  ).map((s) => [s.id, s]),
)

// ---- report
const local = rendered.filter((r) => r.type === 'town' || r.type === 'serviceTown')
const pct = (v: number) => (Number.isFinite(v) ? `${Math.round(v * 100)} %` : '–')
const sim = (v: number) => (Number.isFinite(v) ? v.toFixed(2) : '–')
const md: string[] = [
  `# Uniqueness of the local pages – ${today}`,
  '',
  'Read-only analysis; nothing was changed. Method and limits: docs/seo/geo/uniqueness.md.',
  '',
  `- Editorial text: ${source}. ${content.landingPages.length} town pages, ${content.cityServicePages.length} service pages of towns.`,
  `- Rendered pages: ${rendered.length} pages of ${args.site} (homepage, services, town pages, service pages of towns), text of <main> without data-nosnippet parts.`,
  `- Town and service names hidden in both measures. Build limit for the editorial text: ${FAIL_AT}.`,
]

const editorialOf = (r: { h1: string }) => editorial.get(r.h1)
const groups: [string, typeof local][] = [
  ['Town pages', local.filter((r) => r.type === 'town')],
  ['Service pages of towns', local.filter((r) => r.type === 'serviceTown')],
]
md.push(
  '',
  '## Summary',
  '',
  '| | Pages | Editorial: nearest neighbour median / 90 % / max | ≥ 0.30 | ≥ 0.45 | Rendered words (median) | Unique words: median share / lowest | Pattern words: median share / highest | Shared by half the pages of its type: median / highest |',
  '|---|---|---|---|---|---|---|---|---|',
)
const patternShare = (s: { words: number; patternWords: number }) => (s.words ? s.patternWords / s.words : 0)
for (const [label, list] of groups) {
  const e = list.map((r) => editorialOf(r)?.similarity ?? Number.NaN).filter(Number.isFinite)
  const s = list.map((r) => stats.get(r.path)!)
  md.push(
    `| ${label} | ${list.length} | ${sim(quantile(e, 0.5))} / ${sim(quantile(e, 0.9))} / ${sim(Math.max(...e))} | ${e.filter((v) => v >= 0.3).length} | ${e.filter((v) => v >= FAIL_AT).length} | ${quantile(
      s.map((x) => x.words),
      0.5,
    )} | ${pct(quantile(s.map(uniqueShare), 0.5))} / ${pct(Math.min(...s.map(uniqueShare)))} | ${pct(quantile(s.map(patternShare), 0.5))} / ${pct(Math.max(...s.map(patternShare)))} | ${pct(quantile(s.map(sharedShare), 0.5))} / ${pct(Math.max(...s.map(sharedShare)))} |`,
  )
}
md.push(
  '',
  'Unique words: in blocks no other page has, not even nearly. Pattern words: in blocks that exist on another page in nearly the same form (≥ 50 % equal 3-word sequences after hiding names), e.g. one sentence with other district names. Shared: layout text that at least half of the pages of the same type carry.',
)
const unmatched = local.filter((r) => !editorialOf(r))
if (unmatched.length) md.push('', `Not matched to CMS text by their H1 (${unmatched.length}): ${unmatched.map((r) => r.path).join(', ')}`)

md.push('', '## Closest pairs (editorial text)', '', '| Page | Nearest page | Similarity |', '|---|---|---|')
for (const n of [...editorial.values()].sort((a, b) => b.similarity - a.similarity).slice(0, 15))
  md.push(`| ${n.id} | ${n.nearest ?? '–'} | ${sim(n.similarity)} |`)

md.push(
  '',
  '## Lowest share of unique words (rendered pages)',
  '',
  '| Page | Words | Unique words | Unique share | Pattern share | Shared by half the pages of its type |',
  '|---|---|---|---|---|---|',
)
for (const r of [...local].sort((a, b) => uniqueShare(stats.get(a.path)!) - uniqueShare(stats.get(b.path)!)).slice(0, 15)) {
  const s = stats.get(r.path)!
  md.push(`| ${r.path} | ${s.words} | ${s.uniqueWords} | ${pct(uniqueShare(s))} | ${pct(patternShare(s))} | ${pct(sharedShare(s))} |`)
}

const scope = nearCopyScope(
  local.map((r) => ({ id: r.path, blocks: r.blocks, group: r.town })),
  allNames,
)
md.push(
  '',
  '## Where near copies come from',
  '',
  `Paragraphs of at least 8 words that exist on one page only: ${scope.blocks}. With a near copy (≥ 50 % equal 3-word sequences) on another page of the **same town** only: ${scope.sameTown} (a local fact told again in nearly the same words on the town page and a service page, or on two service pages). On pages of **other towns** only: ${scope.otherTowns} (sentence patterns). Both: ${scope.both}.`,
)

md.push(
  '',
  '## Sentence patterns on several pages',
  '',
  'Blocks that are on one page only but have a near copy on another page, grouped by their first words (town names hidden as „ortsname“). Questions and openings that start alike are not copies when the answers differ; editors may still vary them.',
  '',
  '| Opening | Pages | Example |',
  '|---|---|---|',
  ...patternGroups(
    local.map((r) => ({ id: r.path, blocks: r.blocks })),
    allNames,
  )
    .slice(0, 20)
    .map((g) => `| ${g.opening} … | ${g.pages} | ${g.example.slice(0, 120).replace(/\|/g, '/')}${g.example.length > 120 ? ' …' : ''} |`),
)

md.push(
  '',
  '## By town (town page and its service pages)',
  '',
  '| Town | Pages | Unique words (sum) | Median unique share | Highest editorial similarity |',
  '|---|---|---|---|---|',
)
const byTown = new Map<string, typeof local>()
for (const r of local) if (r.town) byTown.set(r.town, [...(byTown.get(r.town) ?? []), r])
for (const [town, list] of [...byTown].sort(
  (a, b) =>
    quantile(
      a[1].map((r) => uniqueShare(stats.get(r.path)!)),
      0.5,
    ) -
    quantile(
      b[1].map((r) => uniqueShare(stats.get(r.path)!)),
      0.5,
    ),
)) {
  const s = list.map((r) => stats.get(r.path)!)
  const e = list.map((r) => editorialOf(r)?.similarity ?? 0)
  md.push(
    `| ${town} | ${list.length} | ${s.reduce((n, x) => n + x.uniqueWords, 0)} | ${pct(quantile(s.map(uniqueShare), 0.5))} | ${sim(Math.max(...e))} |`,
  )
}

md.push('', '## Reference pages', '', '| Page | Words | Unique share | Shared by half the pages of its type |', '|---|---|---|---|')
for (const r of rendered.filter((x) => x.type === 'home' || x.type === 'service')) {
  const s = stats.get(r.path)!
  md.push(`| ${r.path} | ${s.words} | ${pct(uniqueShare(s))} | ${pct(sharedShare(s))} |`)
}

const csv = [
  'path,type,town,h1,words,unique_words,unique_share,pattern_words,shared_by_half_share,editorial_nearest,editorial_similarity',
  ...rendered.map((r) => {
    const s = stats.get(r.path)!
    const e = editorialOf(r)
    return [
      r.path,
      r.type,
      r.town ?? '',
      r.h1,
      s.words,
      s.uniqueWords,
      uniqueShare(s).toFixed(3),
      s.patternWords,
      sharedShare(s).toFixed(3),
      e?.nearest ?? '',
      e ? e.similarity.toFixed(3) : '',
    ]
      .map((v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v)))
      .join(',')
  }),
].join('\n')

writeFileSync(join(out, 'report.md'), `${md.join('\n')}\n`)
writeFileSync(join(out, 'pages.csv'), `${csv}\n`)
console.log(md.join('\n'))
console.log(`\nWritten: ${join(out, 'report.md')}, ${join(out, 'pages.csv')}`)
