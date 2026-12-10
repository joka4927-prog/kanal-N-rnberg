/**
 * Aggregation of the phone-click counter (apps/lead-api, GET /v1/events/call-click/report). Pure functions,
 * unit tested in tests/call-report.test.ts. A click on a phone link is not a call, an enquiry or an order:
 * the report says so and never adds the numbers up into „Anfragen“.
 */
import { classifyPage, townSlugs, type PageType } from '../gsc/gsc-lib.ts'

export interface ClickRow {
  day: string
  path: string
  placement: string
  clicks: number
}

export interface ClickReportInput {
  from: string
  to: string
  rows: ClickRow[]
}

export interface Group {
  key: string
  clicks: number
}

const DAY = /^\d{4}-\d{2}-\d{2}$/

/** Accepts the endpoint's JSON ({ok, from, to, total, rows}) and rejects anything else. */
export function parseClickReport(value: unknown): ClickReportInput {
  const data = value as Partial<ClickReportInput> | null
  if (!data || typeof data !== 'object' || !Array.isArray(data.rows)) throw new Error('Keine Klick-Zeilen gefunden (rows fehlt).')
  if (typeof data.from !== 'string' || typeof data.to !== 'string' || !DAY.test(data.from) || !DAY.test(data.to))
    throw new Error('Zeitraum fehlt (from/to im Format JJJJ-MM-TT).')
  const rows = data.rows.map((row, index) => {
    const r = row as Partial<ClickRow>
    if (typeof r.day !== 'string' || !DAY.test(r.day) || typeof r.path !== 'string' || typeof r.placement !== 'string')
      throw new Error(`Zeile ${index + 1} ist unvollständig.`)
    const clicks = Number(r.clicks)
    if (!Number.isInteger(clicks) || clicks < 0) throw new Error(`Zeile ${index + 1}: Klickzahl ungültig.`)
    return { day: r.day, path: r.path, placement: r.placement, clicks }
  })
  return { from: data.from, to: data.to, rows }
}

export function total(rows: readonly ClickRow[]): number {
  return rows.reduce((sum, row) => sum + row.clicks, 0)
}

/** Groups and sorts by clicks (descending), then key. Rows without a key are left out. */
export function groupClicks(rows: readonly ClickRow[], key: (row: ClickRow) => string | undefined): Group[] {
  const sums = new Map<string, number>()
  for (const row of rows) {
    const k = key(row)
    if (k) sums.set(k, (sums.get(k) ?? 0) + row.clicks)
  }
  return [...sums].map(([k, clicks]) => ({ key: k, clicks })).sort((a, b) => b.clicks - a.clicks || a.key.localeCompare(b.key, 'de'))
}

const PAGE_TYPE_LABEL: Record<PageType, string> = {
  home: 'Startseite (Nürnberg)',
  town: 'Ortsseite',
  serviceTown: 'Leistung im Ort',
  service: 'Leistung (Nürnberg)',
  article: 'Ratgeber-Artikel',
  articles: 'Ratgeber-Übersicht',
  areas: 'Einsatzgebiete',
  contact: 'Kontakt',
  about: 'Über uns',
  legal: 'Rechtliches',
  other: 'Sonstige',
}

const PLACEMENT_LABEL: Record<string, string> = {
  header: 'Kopfzeile',
  'call-bar': 'Anrufleiste (Handy)',
  'contact-card': 'Kontaktkarte',
  main: 'Seiteninhalt',
  footer: 'Fußzeile',
}

/** Monday of the ISO week of a day (YYYY-MM-DD). */
export function weekOf(day: string): string {
  const date = new Date(`${day}T00:00:00Z`)
  const offset = (date.getUTCDay() + 6) % 7
  return new Date(date.getTime() - offset * 86_400_000).toISOString().slice(0, 10)
}

function table(title: string, groups: readonly Group[], sum: number, label: (key: string) => string = (k) => k): string[] {
  if (groups.length === 0) return [`## ${title}`, '', 'Keine Klicks.', '']
  return [
    `## ${title}`,
    '',
    '| | Klicks | Anteil |',
    '|---|---:|---:|',
    ...groups.map((g) => `| ${label(g.key)} | ${g.clicks} | ${sum ? Math.round((g.clicks / sum) * 100) : 0} % |`),
    '',
  ]
}

/** German Markdown report: by date, landing page, page type, town, service and placement. */
export function clickReportMarkdown(input: ClickReportInput, knownPaths: Iterable<string> = []): string {
  const towns = townSlugs([...knownPaths, ...input.rows.map((r) => r.path)])
  const classes = new Map(input.rows.map((r) => [r.path, classifyPage(r.path, towns)]))
  const cls = (row: ClickRow) => classes.get(row.path) ?? { type: 'other' as PageType }
  const sum = total(input.rows)
  return [
    `# Klicks auf Telefonnummern ${input.from} bis ${input.to}`,
    '',
    `**${sum} Klicks** auf tel:-Links. Ein Klick ist kein Anruf: ob das Gespräch zustande kam, eine Anfrage oder ein Auftrag daraus wurde, misst dieser Zähler nicht. Gezählt wird nur, wer unter „Datenschutz-Einstellungen“ der Statistik zugestimmt hat – die Zahlen sind also eine Untergrenze und nicht mit Seitenaufrufen vergleichbar.`,
    '',
    ...table(
      'Nach Woche (Montag)',
      groupClicks(input.rows, (r) => weekOf(r.day)).sort((a, b) => a.key.localeCompare(b.key)),
      sum,
    ),
    ...table(
      'Nach Tag',
      groupClicks(input.rows, (r) => r.day).sort((a, b) => a.key.localeCompare(b.key)),
      sum,
    ),
    ...table(
      'Nach Seite (Einstieg des Klicks)',
      groupClicks(input.rows, (r) => r.path),
      sum,
    ),
    ...table(
      'Nach Seitentyp',
      groupClicks(input.rows, (r) => cls(r).type),
      sum,
      (k) => PAGE_TYPE_LABEL[k as PageType] ?? k,
    ),
    ...table(
      'Nach Ort',
      groupClicks(input.rows, (r) => cls(r).town),
      sum,
    ),
    ...table(
      'Nach Leistung',
      groupClicks(input.rows, (r) => cls(r).service),
      sum,
    ),
    ...table(
      'Nach Stelle auf der Seite',
      groupClicks(input.rows, (r) => r.placement),
      sum,
      (k) => PLACEMENT_LABEL[k] ?? k,
    ),
    '## Lesehilfe',
    '',
    '- Ort und Leistung werden aus der URL abgeleitet; Seiten ohne Ort (Ratgeber, Kontakt) fehlen in diesen beiden Tabellen.',
    '- Wenige Klicks auf einer Seite sind kein Grund, sie zu löschen oder zusammenzulegen: Seiten werden nach Suchnachfrage, Nutzen und Search-Console-Daten beurteilt.',
    '- Anrufe, Anfragen und Aufträge zählt der Betrieb selbst (Telefonanlage, Auftragsbuch); nur dort ist der Vergleich Klick → Anruf → Auftrag möglich.',
    '',
  ].join('\n')
}
