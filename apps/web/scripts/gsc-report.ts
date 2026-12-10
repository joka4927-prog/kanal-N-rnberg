/**
 * Search Console report from exported CSV files (owner 2026-12-10). Read-only; changes nothing.
 *
 *   node scripts/gsc-report.ts --in <export folder> [--compare <older export folder>]
 *        [--sitemap https://kanalreinigung-zentrale.de/sitemap.xml] [--out report.md]
 *
 * Export folder: the unzipped "Export → CSV" of Performance → Search results (Queries.csv, Pages.csv,
 * Countries.csv, Devices.csv, Dates.csv, Filters.csv; German file names work too), optionally the
 * Page indexing chart and reasons exports, and any CSV with several dimensions (query, page, country,
 * device, date – e.g. from the Search Console API). How to export: docs/seo/search-console.md.
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { parseArgs } from 'node:util'
import {
  cannibalization,
  classifyPage,
  compareGroups,
  detectKind,
  germanyFilter,
  groupBy,
  isGermany,
  lowCtr,
  parseCsv,
  parseIndexing,
  parseIndexingReasons,
  parsePerformance,
  periodSplit,
  positionBand,
  queryService,
  queryTown,
  totals,
  townSlugs,
  type ExportKind,
  type Row,
  type Totals,
} from './gsc/gsc-lib.ts'

const { values: args } = parseArgs({
  options: {
    in: { type: 'string' },
    compare: { type: 'string' },
    sitemap: { type: 'string', default: 'https://kanalreinigung-zentrale.de/sitemap.xml' },
    out: { type: 'string' },
  },
})
if (!args.in) {
  console.error('Usage: node scripts/gsc-report.ts --in <export folder> [--compare <folder>] [--out report.md]')
  process.exit(2)
}

interface Export {
  files: { name: string; kind: ExportKind; rows: number }[]
  byKind: Partial<Record<ExportKind, Row[]>>
  germanyOnly: boolean
  indexing: ReturnType<typeof parseIndexing>
  reasons: ReturnType<typeof parseIndexingReasons>
}

function load(dir: string): Export {
  const files = statSync(dir).isDirectory()
    ? readdirSync(dir)
        .filter((f) => f.toLowerCase().endsWith('.csv'))
        .map((f) => join(dir, f))
    : [dir]
  const result: Export = { files: [], byKind: {}, germanyOnly: false, indexing: [], reasons: [] }
  for (const file of files) {
    const table = parseCsv(readFileSync(file, 'utf8'))
    const kind = detectKind(table[0] ?? [])
    result.files.push({ name: basename(file), kind, rows: Math.max(0, table.length - 1) })
    if (kind === 'filters') result.germanyOnly ||= germanyFilter(table)
    else if (kind === 'indexing') result.indexing = parseIndexing(table)
    else if (kind === 'indexingReasons') result.reasons = parseIndexingReasons(table)
    else if (kind !== 'unknown') result.byKind[kind] = [...(result.byKind[kind] ?? []), ...parsePerformance(table)]
  }
  return result
}

async function sitemapPaths(source: string): Promise<string[]> {
  try {
    const xml = existsSync(source) ? readFileSync(source, 'utf8') : await (await fetch(source)).text()
    return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1] ?? '/').pathname)
  } catch {
    return []
  }
}

const data = load(args.in)
const previous = args.compare ? load(args.compare) : undefined
const towns = townSlugs(await sitemapPaths(args.sitemap!))

const pct = (v: number) => `${(v * 100).toFixed(1).replace('.', ',')} %`
const num = (v: number) => v.toLocaleString('de-DE')
const pos = (v: number | undefined) => (v === undefined || !Number.isFinite(v) ? '–' : v.toFixed(1).replace('.', ','))
const row = (label: string, t: Totals) => `| ${label} | ${num(t.clicks)} | ${num(t.impressions)} | ${pct(t.ctr)} | ${pos(t.position)} |`
const HEAD = ['| | Klicks | Impressionen | CTR | Ø Position |', '|---|---|---|---|---|']
const out: string[] = []
const section = (title: string) => out.push('', `## ${title}`, '')

// rows with several dimensions are the richest source; Germany only where the rows know the country
const multi = data.byKind.rows ?? []
const multiDe = multi.some((r) => r.country) ? multi.filter((r) => isGermany(r.country)) : multi
const pages = multiDe.some((r) => r.page) ? multiDe.filter((r) => r.page) : (data.byKind.pages ?? [])
const queries = multiDe.some((r) => r.query) ? multiDe.filter((r) => r.query) : (data.byKind.queries ?? [])
const germanyNote = multi.some((r) => r.country)
  ? 'Nur Deutschland (Zeilen mit Land).'
  : data.germanyOnly
    ? 'Nur Deutschland (Filter im Export).'
    : '**Nicht auf Deutschland gefiltert** – für die nächste Ausfuhr Filter „Land: Deutschland“ setzen.'

out.push(`# Search Console – Bericht ${new Date().toISOString().slice(0, 10)}`, '', 'Grundlage:')
for (const f of data.files) out.push(`- ${f.name}: ${f.kind} (${f.rows} Zeilen)`)
out.push('', germanyNote, `Orte erkannt aus der Sitemap: ${towns.length + 1} (mit Nürnberg).`)

section('Gesamt')
out.push(...HEAD, row('Seiten (Summe)', totals(pages)), row('Suchanfragen (Summe)', totals(queries)))
out.push('', 'Hinweis: Search Console lässt seltene Suchanfragen weg, deshalb ist die Summe der Suchanfragen kleiner als die der Seiten.')
if (data.byKind.countries?.length) {
  const all = totals(data.byKind.countries)
  const de = totals(data.byKind.countries.filter((r) => isGermany(r.country)))
  out.push(
    '',
    `Anteil Deutschland: ${pct(all.impressions ? de.impressions / all.impressions : 0)} der Impressionen, ${pct(all.clicks ? de.clicks / all.clicks : 0)} der Klicks.`,
  )
}
if (data.byKind.devices?.length) {
  section('Geräte')
  out.push(...HEAD, ...groupBy(data.byKind.devices, (r) => r.device).map((g) => row(g.key, g.totals)))
}

const pageClass = (r: Row) => classifyPage(r.page ?? '', towns)
section('Nach Seitentyp')
out.push(...HEAD, ...groupBy(pages, (r) => pageClass(r).type).map((g) => row(g.key, g.totals)))
section('Nach Ort (Seiten)')
out.push(...HEAD, ...groupBy(pages, (r) => pageClass(r).town).map((g) => row(g.key, g.totals)))
section('Nach Leistung (Seiten)')
out.push(...HEAD, ...groupBy(pages, (r) => pageClass(r).service).map((g) => row(g.key, g.totals)))
section('Suchanfragen nach Ort und Leistung')
out.push('Ort aus den Wörtern der Suchanfrage, Leistung aus ihren Stichwörtern (ohne Ort/ohne Leistung nicht gezählt).', '')
out.push(...HEAD, ...groupBy(queries, (r) => queryTown(r.query ?? '', towns)).map((g) => row(`Ort: ${g.key}`, g.totals)))
out.push(...groupBy(queries, (r) => queryService(r.query ?? '')).map((g) => row(`Leistung: ${g.key}`, g.totals)))

const list = (rows: Row[], label: (r: Row) => string, limit = 25) =>
  rows.length === 0
    ? ['Keine.']
    : [
        '| | Klicks | Impressionen | CTR | Ø Position |',
        '|---|---|---|---|---|',
        ...rows.slice(0, limit).map((r) =>
          row(label(r), {
            clicks: r.clicks,
            impressions: r.impressions,
            ctr: r.impressions ? r.clicks / r.impressions : 0,
            position: r.position ?? Number.NaN,
          }),
        ),
      ]
section('Viele Impressionen, wenig Klicks (≥ 100 Impressionen, CTR < 2 %)')
out.push('Erst Titel und Beschreibung prüfen, dann den Inhalt; nur mit genug Daten ändern.', '')
out.push(
  '**Seiten**',
  '',
  ...list(lowCtr(pages), (r) => r.page ?? ''),
  '',
  '**Suchanfragen**',
  '',
  ...list(lowCtr(queries), (r) => r.query ?? ''),
)
section('Suchanfragen auf Position 4–10')
out.push(...list(positionBand(queries, 4, 10), (r) => r.query ?? ''))
section('Suchanfragen auf Position 11–30')
out.push(...list(positionBand(queries, 11, 30), (r) => r.query ?? ''))

section('Mögliche Kannibalisierung')
const cannibal = cannibalization(multiDe)
if (!multiDe.some((r) => r.query && r.page))
  out.push('Nicht auswertbar: braucht Zeilen mit Suchanfrage **und** Seite (API oder Looker Studio, siehe docs/seo/search-console.md).')
else if (cannibal.length === 0) out.push('Keine Suchanfrage, bei der zwei Seiten je ≥ 10 % der Impressionen haben.')
else
  for (const c of cannibal.slice(0, 20))
    out.push(
      `- **${c.query}** (${num(c.impressions)} Impressionen): ${c.pages.map((p) => `${p.page} ${pct(p.share)}, Pos. ${pos(p.position)}`).join(' · ')}`,
    )
out.push(
  '',
  'Zwei URLs für eine Suchanfrage sind nur dann ein Problem, wenn sie sich gegenseitig verdrängen (Positionen wechseln, keine rankt gut). Erst beobachten, dann entscheiden.',
)

section('Indexierung')
if (data.indexing.length) {
  const first = data.indexing[0]!
  const last = data.indexing.at(-1)!
  out.push(
    `${first.date}: ${num(first.indexed)} indexiert, ${num(first.notIndexed)} nicht indexiert → ${last.date}: ${num(last.indexed)} indexiert, ${num(last.notIndexed)} nicht indexiert.`,
  )
} else out.push('Keine Indexierungs-Ausfuhr gefunden (Indexierung → Seiten → Exportieren).')
if (data.reasons.length) out.push('', ...data.reasons.map((r) => `- ${r.reason}: ${num(r.pages)} Seiten`))

section('Vergleich')
const dated = multiDe.some((r) => r.date) ? multiDe : (data.byKind.dates ?? [])
for (const days of [7, 28]) {
  const split = periodSplit(dated, days)
  if (!split.complete) {
    out.push(`- ${days} Tage gegen die ${days} Tage davor: zu wenige Tage in der Ausfuhr.`)
    continue
  }
  const a = totals(split.before)
  const b = totals(split.after)
  out.push(
    `- Letzte ${days} Tage gegen davor: Klicks ${num(a.clicks)} → ${num(b.clicks)}, Impressionen ${num(a.impressions)} → ${num(b.impressions)}, Position ${pos(a.position)} → ${pos(b.position)}.`,
  )
}
if (previous) {
  const prevPages = (previous.byKind.rows ?? []).some((r) => r.page)
    ? (previous.byKind.rows ?? []).filter((r) => r.page && (!r.country || isGermany(r.country)))
    : (previous.byKind.pages ?? [])
  out.push(
    '',
    `Gegen die Ausfuhr in ${args.compare}:`,
    '',
    '| Seitentyp | Impressionen vorher → jetzt | Klicks vorher → jetzt |',
    '|---|---|---|',
  )
  for (const d of compareGroups(prevPages, pages, (r) => pageClass(r).type))
    out.push(`| ${d.key} | ${num(d.before.impressions)} → ${num(d.after.impressions)} | ${num(d.before.clicks)} → ${num(d.after.clicks)} |`)
  out.push('', '| Ort | Impressionen vorher → jetzt | Klicks vorher → jetzt |', '|---|---|---|')
  for (const d of compareGroups(prevPages, pages, (r) => pageClass(r).town))
    out.push(`| ${d.key} | ${num(d.before.impressions)} → ${num(d.after.impressions)} | ${num(d.before.clicks)} → ${num(d.after.clicks)} |`)
}

section('Entscheidungsregeln')
out.push(
  '- Inhaltliche SEO-Entscheidungen nur mit genug Daten (mindestens 28 Tage, Deutschland, mehrere hundert Impressionen pro betroffener Seite).',
  '- Seiten ohne Impressionen nach sechs Monaten werden nicht automatisch zusammengelegt: erst Nachfrage, Indexierung, Nutzen für Besucher und strategische Bedeutung prüfen.',
  '- Die Keyword-Karte (docs/seo/keyword-map.md) wird wöchentlich mit diesem Bericht abgeglichen, sobald Daten vorliegen.',
)

const report = `${out.join('\n')}\n`
if (args.out) writeFileSync(args.out, report)
console.log(report)
