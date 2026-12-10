/**
 * Weekly GEO report: visibility in Google's organic results, Maps, AI Overviews and AI Mode.
 * Read-only; changes nothing on the site. Routine and reading guide: docs/seo/geo/weekly-geo-report.md.
 *
 *   pnpm --filter @nsp/web report:geo --in <gsc-fetch folder>              (overall/ and generativeAi/)
 *   pnpm --filter @nsp/web report:geo --overall <folder> --ai <folder>     (manual exports of both reports)
 *        [--compare <older folder>] [--checks ai-checks.csv] [--share impression-share.csv]
 *        [--gbp-calls N --gbp-website N --gbp-directions N] [--out report.md]
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import {
  SHARE_BANDS,
  SURFACE_LABEL,
  aiShare,
  latestChecks,
  parseCheckLog,
  parseShareLog,
  scopeData,
  scopeTotals,
  shareTrend,
  summarizeChecks,
  type ScopeData,
  type ShareRow,
} from './gsc/geo-lib.ts'
import { classifyPage, isGermany, parseCsv, townSlugs, type Totals } from './gsc/gsc-lib.ts'

const SITE_HOST = 'kanalreinigung-zentrale.de'
const OUR_NAMES = [/kanalreinigung\s+zentrale/i, /zentral\s+rohr\s*&\s*kanalreinigung/i]

const { values: args } = parseArgs({
  options: {
    in: { type: 'string' },
    overall: { type: 'string' },
    ai: { type: 'string' },
    compare: { type: 'string' },
    checks: { type: 'string' },
    share: { type: 'string' },
    'gbp-calls': { type: 'string' },
    'gbp-website': { type: 'string' },
    'gbp-directions': { type: 'string' },
    sitemap: { type: 'string', default: `https://${SITE_HOST}/sitemap.xml` },
    out: { type: 'string' },
  },
})

function stop(message: string): never {
  console.error(`geo-report: ${message}`)
  process.exit(1)
}

const folders = (base: string | undefined) =>
  base ? { overall: join(base, 'overall'), ai: join(base, 'generativeAi') } : { overall: args.overall, ai: args.ai }
const current = folders(args.in)
if (!current.overall || !current.ai) stop('give --in <folder from gsc-fetch> or both --overall and --ai')

function readFolder(dir: string): ScopeData {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) stop(`not a folder: ${dir}`)
  const files = readdirSync(dir).filter((f) => f.toLowerCase().endsWith('.csv'))
  return scopeData(files.map((name) => ({ name, table: parseCsv(readFileSync(join(dir, name), 'utf8')) })))
}
function readTable(file: string) {
  if (!existsSync(file)) stop(`not found: ${file}`)
  return parseCsv(readFileSync(file, 'utf8'))
}
function whole(name: string): number | undefined {
  const v = args[name as 'gbp-calls']
  if (v === undefined) return undefined
  const n = Number(v)
  if (!Number.isInteger(n) || n < 0) stop(`--${name} must be a whole number`)
  return n
}

const overall = readFolder(current.overall)
const ai = readFolder(current.ai)
const previousFolders = args.compare ? folders(args.compare) : undefined
const previous =
  previousFolders?.overall && previousFolders.ai
    ? { overall: readFolder(previousFolders.overall), ai: readFolder(previousFolders.ai) }
    : undefined
const manifestFile = args.in ? join(args.in, 'manifest.json') : undefined
const manifest =
  manifestFile && existsSync(manifestFile)
    ? (JSON.parse(readFileSync(manifestFile, 'utf8')) as {
        period?: { startDate: string; endDate: string }
        generativeAiStart?: string
        results?: { path: string; status: string; note?: string }[]
      })
    : undefined

async function sitemapPaths(source: string): Promise<string[]> {
  try {
    const xml = existsSync(source) ? readFileSync(source, 'utf8') : await (await fetch(source)).text()
    return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1] ?? '/').pathname)
  } catch {
    return []
  }
}
const towns = townSlugs(await sitemapPaths(args.sitemap!))

const num = (v: number) => v.toLocaleString('en-GB')
const pct = (v: number) => (Number.isFinite(v) ? `${(v * 100).toFixed(1)} %` : '–')
const pos = (v: number) => (Number.isFinite(v) ? v.toFixed(1) : '–')
const change = (before: number, after: number) => (before === after ? '±0' : `${after > before ? '+' : ''}${num(after - before)}`)
const clicks = (n: number) => `${num(n)} ${n === 1 ? 'click' : 'clicks'}`
const metric = (t: Totals) => `${num(t.clicks)} | ${num(t.impressions)} | ${pct(t.ctr)}`
const out: string[] = []
const section = (title: string) => out.push('', `## ${title}`, '')

const days = overall.dates
  .map((r) => r.date ?? '')
  .filter(Boolean)
  .sort()
const period = manifest?.period
  ? `${manifest.period.startDate} to ${manifest.period.endDate}`
  : days.length
    ? `${days[0]} to ${days.at(-1)}`
    : 'period unknown (no dates file)'
out.push(
  `# GEO report – ${period}`,
  '',
  `Created ${new Date().toISOString().slice(0, 10)}. Measures only; nothing on the site was changed.`,
)

section('Basis')
out.push(`- Overall (all web results, AI features included): ${overall.files.join(', ') || 'no files'}`)
out.push(`- Generative AI features (AI Overviews and AI Mode together): ${ai.files.join(', ') || 'no files'}`)
if (manifest?.generativeAiStart && manifest.period && manifest.generativeAiStart !== manifest.period.startDate)
  out.push(`- AI data starts on ${manifest.generativeAiStart} (Google has none before 2026-05-18).`)
for (const r of manifest?.results ?? [])
  if (r.status !== 'ok' || r.note) out.push(`- ${r.path}: ${r.status}${r.note ? ` – ${r.note}` : ''}`)
out.push(
  `- Country: overall ${overall.germany ? 'Germany' : 'not filtered'}, AI ${ai.germany ? 'Germany' : 'not filtered'}.`,
  '- Search Console has no position for AI features and does not split AI Overviews from AI Mode; the manual checks below do.',
  '- Page rows count every page of ours that an answer links, so page sums can be higher than the totals.',
)

const o = scopeTotals(overall)
const g = scopeTotals(ai)
const checkTable = args.checks ? parseCheckLog(readTable(args.checks)) : undefined
const summary = checkTable ? summarizeChecks(checkTable.checks, SITE_HOST, OUR_NAMES) : undefined
const surface = (name: 'ai-overview' | 'ai-mode' | 'maps' | 'organic') => summary?.surfaces.find((s) => s.surface === name)

section('Four channels')
out.push('| Channel | Source | This period | Previous |', '|---|---|---|---|')
const before = previous ? { o: scopeTotals(previous.overall).totals, g: scopeTotals(previous.ai).totals } : undefined
out.push(
  `| Organic search (all web results) | Search Console, overall | ${clicks(o.totals.clicks)}, ${num(o.totals.impressions)} impressions, CTR ${pct(o.totals.ctr)}, position ${pos(o.totals.position)} | ${before ? `${clicks(before.o.clicks)}, ${num(before.o.impressions)} impressions` : '–'} |`,
  `| AI Overviews + AI Mode | Search Console, generativeAi | ${clicks(g.totals.clicks)}, ${num(g.totals.impressions)} impressions, CTR ${pct(g.totals.ctr)}; ${pct(o.totals.impressions ? g.totals.impressions / o.totals.impressions : Number.NaN)} of all impressions | ${before ? `${clicks(before.g.clicks)}, ${num(before.g.impressions)} impressions` : '–'} |`,
)
const gbp = { calls: whole('gbp-calls'), website: whole('gbp-website'), directions: whole('gbp-directions') }
const maps = surface('maps')
out.push(
  `| Google Maps / Business Profile | Business Profile performance (owner) and manual checks | ${
    gbp.calls === undefined && gbp.website === undefined && gbp.directions === undefined
      ? 'no Business Profile figures given'
      : `${gbp.calls ?? '–'} calls, ${gbp.website ?? '–'} website clicks, ${gbp.directions ?? '–'} route requests`
  }${maps?.checked ? `; in the local pack for ${maps.ours} of ${maps.checked} checked searches` : ''} | – |`,
)
for (const name of ['ai-overview', 'ai-mode'] as const) {
  const s = surface(name)
  out.push(
    `| ${SURFACE_LABEL[name]} (manual check) | ai-checks.csv | ${s?.checked ? `answer for ${s.shown} of ${s.checked} searches; our site linked in ${s.ours}` : 'not checked'} | – |`,
  )
}

const pageType = (r: { page?: string }) => classifyPage(r.page ?? '', towns).type
const pageTown = (r: { page?: string }) => classifyPage(r.page ?? '', towns).town
const path = (r: { page?: string }) => (r.page ?? '').replace(/^https?:\/\/[^/]+/, '') || '/'
const shareTable = (rows: ShareRow[], label = '', limit = 30) =>
  rows.length === 0
    ? ['No data.']
    : [
        `| ${label} | AI clicks | AI impressions | AI CTR | All impressions | AI share |`,
        '|---|---|---|---|---|---|',
        ...rows
          .slice(0, limit)
          .map(
            (r) =>
              `| ${r.key} | ${num(r.ai.clicks)} | ${num(r.ai.impressions)} | ${pct(r.ai.ctr)} | ${num(r.overall.impressions)} | ${pct(r.share)} |`,
          ),
      ]

section('By page type')
out.push(...shareTable(aiShare(overall.pages, ai.pages, pageType), 'Page type'))
section('By town')
out.push(...shareTable(aiShare(overall.pages, ai.pages, pageTown), 'Town'))
section('Pages linked in AI answers')
out.push(
  ...shareTable(
    aiShare(overall.pages, ai.pages, path).filter((r) => r.ai.impressions > 0),
    'Page',
    25,
  ),
)
section('Seen in search, not yet in AI answers')
out.push('Pages with at least 20 overall impressions and no AI impression. A reason to look at the page, not an order to change it.', '')
out.push(
  ...shareTable(
    aiShare(overall.pages, ai.pages, path)
      .filter((r) => r.overall.impressions >= 20 && r.ai.impressions === 0)
      .sort((a, b) => b.overall.impressions - a.overall.impressions),
    'Page',
    20,
  ),
)
section('Devices')
out.push(
  ...shareTable(
    aiShare(overall.devices, ai.devices, (r) => r.device?.toLowerCase()),
    'Device',
  ),
)
section('Countries')
const deShare = aiShare(overall.countries, ai.countries, (r) => (isGermany(r.country) ? 'Germany' : 'other countries'))
out.push(...shareTable(deShare, 'Country'))
section('AI queries')
out.push(
  ai.queries.length
    ? 'Search queries that showed our site in an AI feature (Google leaves out rare queries).'
    : 'No query data for AI features (Google did not return it, or the export has no queries file).',
)
if (ai.queries.length)
  out.push(
    '',
    '| Query | AI clicks | AI impressions |',
    '|---|---|---|',
    ...[...ai.queries]
      .sort((a, b) => b.impressions - a.impressions)
      .slice(0, 25)
      .map((r) => `| ${r.query} | ${num(r.clicks)} | ${num(r.impressions)} |`),
  )

section('Manual checks of AI answers, Maps and organic results')
if (!checkTable) out.push('No check log given (--checks). Protocol: docs/seo/geo/ai-search-checks.md.')
else {
  for (const p of checkTable.problems) out.push(`- Problem: ${p}`)
  if (checkTable.problems.length) out.push('')
  const { latest } = latestChecks(checkTable.checks)
  out.push(
    'Newest check per search, surface and place.',
    '',
    '| Query | Place | Surface | Shown | Ours | Position | Date |',
    '|---|---|---|---|---|---|---|',
  )
  const mark = (v: boolean | undefined) => (v === undefined ? '–' : v ? 'yes' : 'no')
  for (const c of latest)
    out.push(
      `| ${c.query} | ${c.place || '–'} | ${SURFACE_LABEL[c.surface]} | ${mark(c.shown)} | ${mark(c.ours)} | ${c.position ?? '–'} | ${c.date} |`,
    )
  out.push('', '**Changes since the check before**', '')
  out.push(
    ...(summary!.changes.length
      ? summary!.changes.map((c) => `- ${c.query} (${SURFACE_LABEL[c.surface]}${c.place ? `, ${c.place}` : ''}): ${c.change}`)
      : ['None.']),
  )
  out.push('', '**Businesses the answers named** (internal: never named, quoted or linked on the site)', '')
  out.push(
    ...(summary!.businesses.length
      ? summary!.businesses.slice(0, 15).map((b) => `- ${b.name}: ${b.count}${b.isUs ? ' (us)' : ''}`)
      : ['None noted.']),
  )
  out.push('', '**Sources the answers cited**', '')
  out.push(
    ...(summary!.sources.length
      ? summary!.sources.slice(0, 15).map((s) => `- ${s.host}: ${s.count}${s.isUs ? ' (our site)' : ''}`)
      : ['None noted.']),
  )
}

section('Impression share (Search Console › Insights)')
if (!args.share) out.push('Not given (--share). Copy the bands from the card „Generative AI features“ when it is shown for the property.')
else {
  const { entries, problems } = parseShareLog(readTable(args.share))
  for (const p of problems) out.push(`- Problem: ${p}`)
  out.push('| Query group | Band | Before | Date |', '|---|---|---|---|')
  for (const t of shareTrend(entries))
    out.push(
      `| ${t.group} | ${SHARE_BANDS[t.band]} | ${t.previous === undefined ? '–' : `${SHARE_BANDS[t.previous]}${t.previous < t.band ? ' ↑' : t.previous > t.band ? ' ↓' : ''}`} | ${t.date} |`,
    )
}

if (previous) {
  section('Against the previous export')
  const p = { o: scopeTotals(previous.overall).totals, g: scopeTotals(previous.ai).totals }
  out.push('| | Clicks | Impressions | CTR |', '|---|---|---|---|')
  out.push(
    `| Overall before | ${metric(p.o)} |`,
    `| Overall now | ${metric(o.totals)} |`,
    `| AI before | ${metric(p.g)} |`,
    `| AI now | ${metric(g.totals)} |`,
  )
  out.push('', `AI impressions ${change(p.g.impressions, g.totals.impressions)}, AI clicks ${change(p.g.clicks, g.totals.clicks)}.`)
}

section('How to read this')
out.push(
  "- One week says little. A finding counts after three weeks in a row (same rule as the weekly SEO report); a site change needs the owner's approval and a push request.",
  '- No llms.txt, no special AI markup, no texts written only for AI, no chopped-up „AI blocks“, no keyword variations, no bought mentions. Google ignores the first two, says the next two are not needed, counts mass variations as scaled content abuse and calls inauthentic mentions less helpful than they seem (docs/seo/geo/strategy.md).',
  '- Manual checks depend on place, device and account; compare like with like.',
)

const report = `${out.join('\n')}\n`
if (args.out) writeFileSync(args.out, report)
console.log(report)
