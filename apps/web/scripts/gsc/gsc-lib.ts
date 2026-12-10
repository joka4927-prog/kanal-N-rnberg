/**
 * Search Console data: import of the CSV exports (German or English interface, or rows from the API with
 * several dimensions) and the reports of scripts/gsc-report.ts (owner 2026-12-10). Decisions need enough
 * data: every report states its basis, and nothing here changes the site.
 */

export interface Row {
  query?: string
  page?: string
  country?: string
  device?: string
  date?: string
  clicks: number
  impressions: number
  /** Average position (1 = top). */
  position?: number
}

export type ExportKind =
  'queries' | 'pages' | 'countries' | 'devices' | 'dates' | 'rows' | 'indexing' | 'indexingReasons' | 'filters' | 'unknown'

/** CSV as Search Console writes it: BOM, comma or semicolon, quoted fields with doubled quotes. */
export function parseCsv(text: string): string[][] {
  const input = text.replace(/^\uFEFF/, '')
  const firstLine = input.split(/\r?\n/, 1)[0] ?? ''
  const delimiter = (firstLine.match(/;/g) ?? []).length > (firstLine.match(/,/g) ?? []).length ? ';' : ','
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let quoted = false
  for (let i = 0; i < input.length; i++) {
    const c = input[i]
    if (quoted) {
      if (c === '"' && input[i + 1] === '"') {
        field += '"'
        i++
      } else if (c === '"') quoted = false
      else field += c
    } else if (c === '"') quoted = true
    else if (c === delimiter) {
      row.push(field)
      field = ''
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && input[i + 1] === '\n') i++
      row.push(field)
      if (row.some((f) => f !== '')) rows.push(row)
      row = []
      field = ''
    } else field += c
  }
  row.push(field)
  if (row.some((f) => f !== '')) rows.push(row)
  return rows
}

/** "1.234", "1,234", "3,5 %", "8,4" → numbers (German and English formats). */
export function parseNumber(value: string | undefined): number {
  if (value === undefined) return Number.NaN
  let v = value.replace(/[%\s\u00A0]/g, '')
  if (v === '') return Number.NaN
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(v)) v = v.replace(/\./g, '').replace(',', '.')
  else if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(v)) v = v.replace(/,/g, '')
  else v = v.replace(',', '.')
  return Number(v)
}

const HEADER: Record<string, keyof Row | 'ctr' | 'indexed' | 'notIndexed' | 'reason' | 'pages' | 'filter' | 'value'> = {
  'häufigste suchanfragen': 'query',
  'top queries': 'query',
  suchanfrage: 'query',
  query: 'query',
  'top-seiten': 'page',
  'top pages': 'page',
  seite: 'page',
  page: 'page',
  land: 'country',
  country: 'country',
  länder: 'country',
  gerät: 'device',
  device: 'device',
  datum: 'date',
  date: 'date',
  klicks: 'clicks',
  clicks: 'clicks',
  impressionen: 'impressions',
  impressions: 'impressions',
  ctr: 'ctr',
  klickrate: 'ctr',
  position: 'position',
  indexiert: 'indexed',
  indexed: 'indexed',
  'nicht indexiert': 'notIndexed',
  'not indexed': 'notIndexed',
  grund: 'reason',
  reason: 'reason',
  seiten: 'pages',
  pages: 'pages',
  filter: 'filter',
  wert: 'value',
  value: 'value',
}

function columns(header: string[]) {
  return header.map((h) => HEADER[h.trim().toLowerCase()])
}

/** What a CSV file contains, judged by its header. */
export function detectKind(header: string[]): ExportKind {
  const cols = columns(header)
  const has = (c: string) => cols.includes(c as never)
  if (has('filter')) return 'filters'
  if (has('indexed') || has('notIndexed')) return 'indexing'
  if (has('reason')) return 'indexingReasons'
  if (!has('impressions')) return 'unknown'
  const dims = ['query', 'page', 'country', 'device', 'date'].filter(has)
  if (dims.length !== 1) return 'rows'
  return ({ query: 'queries', page: 'pages', country: 'countries', device: 'devices', date: 'dates' } as const)[dims[0] as 'query']
}

/** Performance rows of one export file (any combination of dimensions). */
export function parsePerformance(table: string[][]): Row[] {
  const [header = [], ...body] = table
  const cols = columns(header)
  return body.map((cells) => {
    const row: Row = { clicks: 0, impressions: 0 }
    cols.forEach((col, i) => {
      const cell = cells[i]?.trim() ?? ''
      if (col === 'query' || col === 'page' || col === 'country' || col === 'device' || col === 'date') row[col] = cell
      else if (col === 'clicks' || col === 'impressions') row[col] = parseNumber(cell) || 0
      else if (col === 'position') row.position = parseNumber(cell)
    })
    return row
  })
}

export interface IndexingPoint {
  date: string
  indexed: number
  notIndexed: number
}

export function parseIndexing(table: string[][]): IndexingPoint[] {
  const [header = [], ...body] = table
  const cols = columns(header)
  const at = (c: string) => cols.indexOf(c as never)
  return body
    .map((cells) => ({
      date: cells[at('date')]?.trim() ?? '',
      indexed: parseNumber(cells[at('indexed')]) || 0,
      notIndexed: parseNumber(cells[at('notIndexed')]) || 0,
    }))
    .filter((p) => p.date)
    .sort((a, b) => a.date.localeCompare(b.date))
}

export function parseIndexingReasons(table: string[][]): { reason: string; pages: number }[] {
  const [header = [], ...body] = table
  const cols = columns(header)
  return body.map((cells) => ({
    reason: cells[cols.indexOf('reason')]?.trim() ?? '',
    pages: parseNumber(cells[cols.indexOf('pages')]) || 0,
  }))
}

/** Filters.csv of a UI export: was the export limited to Germany? */
export function germanyFilter(table: string[][]): boolean {
  return table.some(
    (cells) => cells.some((c) => /^(land|country)$/i.test(c.trim())) && cells.some((c) => /deutschland|germany|^deu$/i.test(c.trim())),
  )
}

export function isGermany(country: string | undefined): boolean {
  return /^(deu|de|deutschland|germany)$/i.test(country?.trim() ?? '')
}

// ---------------------------------------------------------------------------------------------------
// Classification of URLs and queries

export type PageType =
  'home' | 'town' | 'serviceTown' | 'service' | 'article' | 'articles' | 'areas' | 'contact' | 'about' | 'legal' | 'other'

export interface PageClass {
  type: PageType
  town?: string
  service?: string
}

/** Town slugs are the pages /rohrreinigung-{town}/ (routing.ts); Nürnberg is the homepage. */
export function townSlugs(paths: Iterable<string>): string[] {
  const towns = new Set<string>()
  for (const path of paths) {
    const m = /^\/rohrreinigung-([a-z0-9-]+)\/$/.exec(path)
    if (m?.[1]) towns.add(m[1])
  }
  return [...towns].sort((a, b) => b.length - a.length)
}

/** Page type, town and service of a URL (full URL or path). */
export function classifyPage(url: string, towns: readonly string[]): PageClass {
  const path = url.replace(/^https?:\/\/[^/]+/, '').split(/[?#]/)[0] || '/'
  if (path === '/') return { type: 'home', town: 'nuernberg' }
  const town = /^\/rohrreinigung-([a-z0-9-]+)\/$/.exec(path)?.[1]
  if (town) return { type: 'town', town, service: 'rohrreinigung' }
  const service = /^\/leistungen\/([a-z0-9-]+)\/$/.exec(path)?.[1]
  if (service) return { type: 'service', town: 'nuernberg', service }
  if (path === '/leistungen/') return { type: 'other' }
  if (path === '/ratgeber/') return { type: 'articles' }
  if (path.startsWith('/ratgeber/')) return { type: 'article' }
  if (path.startsWith('/einsatzgebiete/')) return { type: 'areas' }
  if (path === '/kontakt/') return { type: 'contact' }
  if (path === '/ueber-uns/') return { type: 'about' }
  if (/^\/(impressum|datenschutz|agb)\/$/.test(path)) return { type: 'legal' }
  for (const t of towns) {
    const m = new RegExp(`^/([a-z0-9-]+)-${t}/$`).exec(path)
    if (m?.[1]) return { type: 'serviceTown', town: t, service: m[1] }
  }
  return { type: 'other' }
}

/** "Fürth", "fuerth", "Röthenbach an der Pegnitz" → comparable form. */
export function fold(text: string): string {
  return text
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/** Town named in a query: the longest town slug whose words all appear (Nürnberg included). */
export function queryTown(query: string, towns: readonly string[]): string | undefined {
  const words = new Set(fold(query).split(' '))
  const candidates = [...towns, 'nuernberg'].sort((a, b) => b.length - a.length)
  return candidates.find((t) => {
    const parts = t.split('-').filter((p) => !['an', 'der', 'bei', 'in', 'am', 'im'].includes(p))
    return parts.length > 0 && parts.every((p) => words.has(p))
  })
}

/** Service intent of a query by its words (search phrases of docs/seo/keyword-map.md). */
export function queryService(query: string): string | undefined {
  const q = fold(query)
  const rules: [string, RegExp][] = [
    ['notdienst', /notdienst|notfall|24 ?h|24 stunden|wochenende|nachts/],
    ['kanalinspektion', /inspektion|kamera|tv untersuchung|kanal tv|befahrung/],
    ['rohrsanierung', /sanierung|erneuer|inliner|liner|ohne aufgraben/],
    ['hochdruckspuelung', /hochdruck/],
    ['rohrwartung', /wartung/],
    ['kanalreinigung', /kanalreinigung|kanal reinigen|kanal verstopft|grundleitung/],
    ['wc-verstopfung', /\bwc\b|toilette|klo/],
    ['abflussreinigung', /abfluss|spuele|dusche|waschbecken|badewanne/],
    ['rohrreinigung', /rohrreinigung|rohr verstopft|rohrreiniger|rohr frei/],
  ]
  return rules.find(([, re]) => re.test(q))?.[0]
}

// ---------------------------------------------------------------------------------------------------
// Aggregation and findings

export interface Totals {
  clicks: number
  impressions: number
  ctr: number
  /** Impression-weighted average position. */
  position: number
}

export function totals(rows: readonly Row[]): Totals {
  let clicks = 0
  let impressions = 0
  let weighted = 0
  let weight = 0
  for (const r of rows) {
    clicks += r.clicks
    impressions += r.impressions
    if (r.position !== undefined && Number.isFinite(r.position)) {
      weighted += r.position * r.impressions
      weight += r.impressions
    }
  }
  return { clicks, impressions, ctr: impressions ? clicks / impressions : 0, position: weight ? weighted / weight : Number.NaN }
}

export function groupBy(rows: readonly Row[], key: (row: Row) => string | undefined): { key: string; totals: Totals; rows: Row[] }[] {
  const groups = new Map<string, Row[]>()
  for (const row of rows) {
    const k = key(row)
    if (k === undefined) continue
    groups.set(k, [...(groups.get(k) ?? []), row])
  }
  return [...groups.entries()]
    .map(([k, list]) => ({ key: k, totals: totals(list), rows: list }))
    .sort((a, b) => b.totals.impressions - a.totals.impressions)
}

/** Pages that are seen often but rarely clicked: enough impressions, CTR below the limit. */
export function lowCtr(rows: readonly Row[], minImpressions = 100, maxCtr = 0.02): Row[] {
  return rows
    .filter((r) => r.impressions >= minImpressions && r.clicks / r.impressions < maxCtr)
    .sort((a, b) => b.impressions - a.impressions)
}

/** Rows whose average position lies in [from, to] (4–10: first page, not top 3; 11–30: pages 2–3). */
export function positionBand(rows: readonly Row[], from: number, to: number, minImpressions = 10): Row[] {
  return rows
    .filter((r) => r.position !== undefined && r.position >= from && r.position <= to && r.impressions >= minImpressions)
    .sort((a, b) => b.impressions - a.impressions)
}

export interface Cannibalization {
  query: string
  impressions: number
  pages: { page: string; impressions: number; clicks: number; position?: number; share: number }[]
}

/**
 * Queries for which two or more URLs each get a real share of the impressions. A hint, not a verdict:
 * two URLs for one query can be right (e.g. a service page and an article for different intents).
 * Needs rows with both query and page (API or a query×page export).
 */
export function cannibalization(rows: readonly Row[], minShare = 0.1, minImpressions = 20): Cannibalization[] {
  const byQuery = new Map<string, Row[]>()
  for (const r of rows) if (r.query && r.page) byQuery.set(r.query, [...(byQuery.get(r.query) ?? []), r])
  const result: Cannibalization[] = []
  for (const [query, list] of byQuery) {
    const byPage = groupBy(list, (r) => r.page)
    const impressions = byPage.reduce((n, g) => n + g.totals.impressions, 0)
    if (impressions < minImpressions) continue
    const pages = byPage
      .map((g) => ({
        page: g.key,
        impressions: g.totals.impressions,
        clicks: g.totals.clicks,
        position: g.totals.position,
        share: g.totals.impressions / impressions,
      }))
      .filter((p) => p.share >= minShare)
    if (pages.length >= 2) result.push({ query, impressions, pages })
  }
  return result.sort((a, b) => b.impressions - a.impressions)
}

export interface Delta {
  key: string
  before: Totals
  after: Totals
}

/** Change per group between two periods (two imports, or two date ranges of one Dates export). */
export function compareGroups(before: readonly Row[], after: readonly Row[], key: (row: Row) => string | undefined): Delta[] {
  const a = new Map(groupBy(before, key).map((g) => [g.key, g.totals]))
  const b = new Map(groupBy(after, key).map((g) => [g.key, g.totals]))
  const empty: Totals = { clicks: 0, impressions: 0, ctr: 0, position: Number.NaN }
  return [...new Set([...a.keys(), ...b.keys()])]
    .map((k) => ({ key: k, before: a.get(k) ?? empty, after: b.get(k) ?? empty }))
    .sort((x, y) => y.after.impressions - x.after.impressions)
}

/** Last n days against the n days before, from rows with a date. */
export function periodSplit(rows: readonly Row[], days: number): { before: Row[]; after: Row[]; complete: boolean } {
  const dates = [...new Set(rows.map((r) => r.date).filter((d): d is string => Boolean(d)))].sort()
  const after = new Set(dates.slice(-days))
  const before = new Set(dates.slice(-2 * days, -days))
  return {
    after: rows.filter((r) => r.date && after.has(r.date)),
    before: rows.filter((r) => r.date && before.has(r.date)),
    complete: dates.length >= 2 * days,
  }
}
