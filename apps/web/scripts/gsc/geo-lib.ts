/**
 * Weekly GEO report (generative engine visibility on Google): Search Console data of generative AI
 * features against overall performance, the manual checks of AI Overviews, AI Mode, Maps and organic
 * results, and the impression-share bands of the Insights report. Measures only; changes nothing.
 *
 * Limits that every report repeats: AI Overviews and AI Mode are one number in Search Console; it has
 * no position for them; page rows count every linked page of an answer, so page sums can exceed the
 * total; impression share exists only in the Search Console interface (in bands of 20 %).
 */
import { detectKind, germanyFilter, parsePerformance, totals, type Row, type Totals } from './gsc-lib.ts'

export interface ScopeData {
  dates: Row[]
  pages: Row[]
  queries: Row[]
  devices: Row[]
  countries: Row[]
  germany: boolean
  files: string[]
}

/** The files of one export folder (manual export of a performance report, or one scope of gsc-fetch). */
export function scopeData(tables: readonly { name: string; table: string[][] }[]): ScopeData {
  const data: ScopeData = { dates: [], pages: [], queries: [], devices: [], countries: [], germany: false, files: [] }
  for (const { name, table } of tables) {
    const kind = detectKind(table[0] ?? [])
    data.files.push(`${name} (${kind})`)
    if (kind === 'filters') data.germany ||= germanyFilter(table)
    else if (kind === 'dates' || kind === 'pages' || kind === 'queries' || kind === 'devices' || kind === 'countries')
      data[kind].push(...parsePerformance(table))
  }
  return data
}

/** Totals of a scope: from the dates file (aggregated by property), else the sum of the pages. */
export function scopeTotals(data: ScopeData): { totals: Totals; basis: 'dates' | 'pages' | 'none' } {
  if (data.dates.length) return { totals: totals(data.dates), basis: 'dates' }
  if (data.pages.length) return { totals: totals(data.pages), basis: 'pages' }
  return { totals: totals([]), basis: 'none' }
}

export interface ShareRow {
  key: string
  overall: Totals
  ai: Totals
  /** AI impressions ÷ overall impressions (overall includes AI features); NaN without overall impressions. */
  share: number
}

/** Overall and AI figures side by side per key (page, page type, town, device, country). */
export function aiShare(overall: readonly Row[], ai: readonly Row[], key: (row: Row) => string | undefined): ShareRow[] {
  const sum = (rows: readonly Row[]) => {
    const groups = new Map<string, Row[]>()
    for (const r of rows) {
      const k = key(r)
      if (k !== undefined) groups.set(k, [...(groups.get(k) ?? []), r])
    }
    return new Map([...groups].map(([k, list]) => [k, totals(list)]))
  }
  const a = sum(overall)
  const b = sum(ai)
  const empty = totals([])
  return [...new Set([...a.keys(), ...b.keys()])]
    .map((k) => {
      const o = a.get(k) ?? empty
      const g = b.get(k) ?? empty
      return { key: k, overall: o, ai: g, share: o.impressions ? g.impressions / o.impressions : Number.NaN }
    })
    .sort((x, y) => y.ai.impressions - x.ai.impressions || y.overall.impressions - x.overall.impressions || x.key.localeCompare(y.key))
}

// ---------------------------------------------------------------------------------------------------
// Manual checks (docs/seo/geo/ai-search-checks.md, template ai-checks-template.csv)

export type Surface = 'ai-overview' | 'ai-mode' | 'maps' | 'organic'
export const SURFACES: readonly Surface[] = ['ai-overview', 'ai-mode', 'maps', 'organic']
export const SURFACE_LABEL: Record<Surface, string> = {
  'ai-overview': 'AI Overview',
  'ai-mode': 'AI Mode',
  maps: 'Maps (local pack)',
  organic: 'Organic results',
}

export interface AiCheck {
  date: string
  place: string
  device: string
  signedIn?: boolean
  surface: Surface
  query: string
  /** The feature appeared (an AI Overview, an AI Mode answer, a local pack, a result page). */
  shown?: boolean
  /** Our site is linked or cited (AI), our listing is in the pack (Maps), our site is on page 1 (organic). */
  ours?: boolean
  position?: number
  ourUrl: string
  businesses: string[]
  sources: string[]
  notes: string
  checkedBy: string
}

const SURFACE_ALIASES: Record<string, Surface> = {
  'ai overview': 'ai-overview',
  'ai overviews': 'ai-overview',
  'ai-overview': 'ai-overview',
  aio: 'ai-overview',
  'ki-übersicht': 'ai-overview',
  'übersicht mit ki': 'ai-overview',
  'ai mode': 'ai-mode',
  'ai-mode': 'ai-mode',
  'ki-modus': 'ai-mode',
  maps: 'maps',
  'google maps': 'maps',
  'local pack': 'maps',
  'map pack': 'maps',
  kartenpaket: 'maps',
  organic: 'organic',
  organisch: 'organic',
}

/** yes/no in English or German; blank = not noted. */
export function yesNo(value: string | undefined): boolean | undefined | 'invalid' {
  const v = (value ?? '').trim().toLowerCase()
  if (v === '') return undefined
  if (['yes', 'y', 'ja', 'j', 'x', '1', 'true'].includes(v)) return true
  if (['no', 'n', 'nein', '0', 'false', '-'].includes(v)) return false
  return 'invalid'
}

const list = (value: string | undefined) =>
  (value ?? '')
    .split(/[;\n]/)
    .map((s) => s.trim())
    .filter(Boolean)

export function parseCheckLog(table: string[][]): { checks: AiCheck[]; problems: string[] } {
  const [header = [], ...body] = table
  const col = new Map(header.map((h, i) => [h.trim().toLowerCase(), i]))
  const problems: string[] = []
  for (const required of ['date', 'surface', 'query'])
    if (!col.has(required)) problems.push(`column „${required}“ missing (template: docs/seo/geo/ai-checks-template.csv)`)
  if (problems.length) return { checks: [], problems }
  const checks: AiCheck[] = []
  body.forEach((cells, index) => {
    const line = index + 2
    const get = (name: string) => cells[col.get(name) ?? -1]?.trim() ?? ''
    const date = get('date')
    const surface = SURFACE_ALIASES[get('surface').toLowerCase()]
    const query = get('query')
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)))
      return void problems.push(`line ${line}: date „${date}“ is not YYYY-MM-DD`)
    if (!surface) return void problems.push(`line ${line}: surface „${get('surface')}“ unknown (${SURFACES.join(', ')})`)
    if (!query) return void problems.push(`line ${line}: query missing`)
    const flags = { signedIn: yesNo(get('signed_in')), shown: yesNo(get('answer_shown')), ours: yesNo(get('our_site_linked')) }
    for (const [name, value] of Object.entries(flags))
      if (value === 'invalid') problems.push(`line ${line}: ${name} is not yes/no – read as blank`)
    const clean = (v: boolean | undefined | 'invalid') => (v === 'invalid' ? undefined : v)
    const positionText = get('our_position')
    const position = positionText ? Number(positionText) : undefined
    if (position !== undefined && (!Number.isInteger(position) || position < 1))
      problems.push(`line ${line}: our_position „${positionText}“ is not a whole number ≥ 1 – ignored`)
    checks.push({
      date,
      place: get('place'),
      device: get('device'),
      signedIn: clean(flags.signedIn),
      surface,
      query,
      shown: clean(flags.shown),
      ours: clean(flags.ours),
      position: position !== undefined && Number.isInteger(position) && position >= 1 ? position : undefined,
      ourUrl: get('our_url'),
      businesses: list(get('businesses_named')),
      sources: list(get('sources_cited')),
      notes: get('notes'),
      checkedBy: get('checked_by'),
    })
  })
  return { checks, problems }
}

/** "https://www.example.de/a" or "example.de" → "example.de". */
export function hostOf(source: string): string {
  const s = source.trim().toLowerCase()
  if (!s) return ''
  try {
    return new URL(/^[a-z]+:\/\//.test(s) ? s : `https://${s}`).hostname.replace(/^www\./, '')
  } catch {
    return s
  }
}

const checkKey = (c: AiCheck) => `${c.surface}|${c.query.toLowerCase()}|${c.place.toLowerCase()}`

/** The newest check per query, surface and place, and the one before it (for changes). */
export function latestChecks(checks: readonly AiCheck[]): { latest: AiCheck[]; previous: Map<string, AiCheck> } {
  const byKey = new Map<string, AiCheck[]>()
  for (const c of checks) byKey.set(checkKey(c), [...(byKey.get(checkKey(c)) ?? []), c])
  const latest: AiCheck[] = []
  const previous = new Map<string, AiCheck>()
  for (const [key, list] of byKey) {
    // stable for equal dates: the later line in the log wins
    const sorted = list.map((c, i) => ({ c, i })).sort((a, b) => a.c.date.localeCompare(b.c.date) || a.i - b.i)
    latest.push(sorted.at(-1)!.c)
    if (sorted.length > 1) previous.set(key, sorted.at(-2)!.c)
  }
  return {
    latest: latest.sort((a, b) => a.query.localeCompare(b.query) || SURFACES.indexOf(a.surface) - SURFACES.indexOf(b.surface)),
    previous,
  }
}

export interface SurfaceSummary {
  surface: Surface
  checked: number
  shown: number
  ours: number
}

export interface CheckSummary {
  surfaces: SurfaceSummary[]
  /** Businesses that answers named, most often first (internal; never shown on the site). */
  businesses: { name: string; count: number; isUs: boolean }[]
  /** Domains cited as sources, most often first. */
  sources: { host: string; count: number; isUs: boolean }[]
  changes: {
    query: string
    surface: Surface
    place: string
    change: 'now linked' | 'no longer linked' | 'answer appeared' | 'answer gone'
  }[]
}

/** Counts over the newest check of each query, surface and place. */
export function summarizeChecks(checks: readonly AiCheck[], ourHost: string, ourNames: readonly RegExp[]): CheckSummary {
  const { latest, previous } = latestChecks(checks)
  const surfaces = SURFACES.map((surface) => {
    const mine = latest.filter((c) => c.surface === surface)
    return {
      surface,
      checked: mine.length,
      shown: mine.filter((c) => c.shown === true).length,
      ours: mine.filter((c) => c.ours === true).length,
    }
  })
  const count = <T extends string>(items: T[]) => {
    const map = new Map<string, { label: T; count: number }>()
    for (const item of items) {
      const k = item.toLowerCase()
      map.set(k, { label: map.get(k)?.label ?? item, count: (map.get(k)?.count ?? 0) + 1 })
    }
    return [...map.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
  }
  const our = hostOf(ourHost)
  const businesses = count(latest.flatMap((c) => c.businesses)).map((b) => ({
    name: b.label,
    count: b.count,
    isUs: ourNames.some((re) => re.test(b.label)),
  }))
  const sources = count(latest.flatMap((c) => [...new Set(c.sources.map(hostOf).filter(Boolean))])).map((s) => ({
    host: s.label,
    count: s.count,
    isUs: s.label === our,
  }))
  const changes: CheckSummary['changes'] = []
  for (const c of latest) {
    const before = previous.get(checkKey(c))
    if (!before) continue
    const push = (change: CheckSummary['changes'][number]['change']) =>
      changes.push({ query: c.query, surface: c.surface, place: c.place, change })
    if (before.ours !== true && c.ours === true) push('now linked')
    else if (before.ours === true && c.ours === false) push('no longer linked')
    if (before.shown === false && c.shown === true) push('answer appeared')
    else if (before.shown === true && c.shown === false) push('answer gone')
  }
  return { surfaces, businesses, sources, changes }
}

// ---------------------------------------------------------------------------------------------------
// Impression share (Search Console › Insights › generative AI card; shown in bands, copied by hand)

export const SHARE_BANDS = ['0–20 %', '20–40 %', '40–60 %', '60–80 %', '80–100 %'] as const

/** "20–40 %", "20-40%", "20 - 40" → 1; anything else → undefined. */
export function shareBand(text: string): number | undefined {
  const m = /^\s*(\d{1,3})\s*[–-]\s*(\d{1,3})\s*%?\s*$/.exec(text)
  if (!m) return undefined
  const index = SHARE_BANDS.findIndex((band) => band.startsWith(`${m[1]}–${m[2]} `))
  return index === -1 ? undefined : index
}

export interface ShareEntry {
  date: string
  group: string
  band: number
}

export function parseShareLog(table: string[][]): { entries: ShareEntry[]; problems: string[] } {
  const [header = [], ...body] = table
  const col = new Map(header.map((h, i) => [h.trim().toLowerCase(), i]))
  if (!col.has('date') || !col.has('query_group') || !col.has('band'))
    return { entries: [], problems: ['columns date, query_group and band are needed'] }
  const entries: ShareEntry[] = []
  const problems: string[] = []
  body.forEach((cells, i) => {
    const get = (name: string) => cells[col.get(name)!]?.trim() ?? ''
    const band = shareBand(get('band'))
    if (!/^\d{4}-\d{2}-\d{2}$/.test(get('date')) || !get('query_group') || band === undefined)
      problems.push(`line ${i + 2}: needs a date (YYYY-MM-DD), a query group and a band like „20–40 %“`)
    else entries.push({ date: get('date'), group: get('query_group'), band })
  })
  return { entries, problems }
}

/** Newest band per query group and its change against the entry before. */
export function shareTrend(entries: readonly ShareEntry[]): { group: string; date: string; band: number; previous?: number }[] {
  const byGroup = new Map<string, ShareEntry[]>()
  for (const e of entries) byGroup.set(e.group, [...(byGroup.get(e.group) ?? []), e])
  return [...byGroup.entries()]
    .map(([group, list]) => {
      const sorted = [...list].sort((a, b) => a.date.localeCompare(b.date))
      const last = sorted.at(-1)!
      return { group, date: last.date, band: last.band, previous: sorted.at(-2)?.band }
    })
    .sort((a, b) => b.band - a.band || a.group.localeCompare(b.group))
}
