/**
 * What scripts/gsc-fetch.ts asks the Search Console API for, and how the answers become files.
 * One folder per scope with the files of a manual export (Dates, Pages, Queries, Devices, Countries,
 * Filters), so reports/seo-weekly/weekly-report.mts and scripts/gsc-report.ts read them unchanged,
 * plus query × page rows in a separate folder (they leave out anonymised queries and would distort
 * the page totals of a report that reads them together with Pages.csv).
 */
import { GscApiError, queryAll, rowsToCsv, type Dimension, type QueryOptions, type Scope, type SearchType } from './gsc-api.ts'

export interface Dataset {
  scope: Scope
  /** Folder below the output folder. */
  folder: string
  file: string
  dimensions: Dimension[]
  /** Ask for Germany only (country = "deu"). */
  germany: boolean
}

export function plan(scopes: readonly Scope[], germany: boolean): Dataset[] {
  const sets: Omit<Dataset, 'scope' | 'folder'>[] = [
    { file: 'Dates.csv', dimensions: ['date'], germany },
    { file: 'Pages.csv', dimensions: ['page'], germany },
    { file: 'Queries.csv', dimensions: ['query'], germany },
    { file: 'Devices.csv', dimensions: ['device'], germany },
    // the share of Germany needs every country
    { file: 'Countries.csv', dimensions: ['country'], germany: false },
  ]
  return scopes.flatMap((scope) => [
    ...sets.map((s) => ({ ...s, scope, folder: scope })),
    { scope, folder: `${scope}-detail`, file: 'QueryPage.csv', dimensions: ['query', 'page'] as Dimension[], germany },
  ])
}

export interface DatasetResult {
  scope: Scope
  path: string
  dimensions: Dimension[]
  status: 'ok' | 'unsupported'
  /** Germany filter applied (false when asked for all countries or when Google refused the filter). */
  filtered: boolean
  rows: number
  aggregation?: string
  note?: string
}

export interface FetchOutcome {
  files: Record<string, string>
  results: DatasetResult[]
}

/**
 * Runs the plan. A 400 is Google's answer that a combination is not offered (the documentation names
 * no restrictions for scope "generativeAi"): first try again without the country filter, then record
 * the file as not supported and go on. Access errors (401/403) and exhausted retries stop the run.
 */
export async function fetchAll(
  siteUrl: string,
  period: { startDate: string; endDate: string },
  datasets: readonly Dataset[],
  token: string,
  options: QueryOptions & { type?: SearchType },
): Promise<FetchOutcome> {
  const files: Record<string, string> = {}
  const results: DatasetResult[] = []
  for (const set of datasets) {
    const path = `${set.folder}/${set.file}`
    const attempts = set.germany ? [true, false] : [false]
    let done = false
    let lastError: GscApiError | undefined
    for (const filtered of attempts) {
      try {
        const result = await queryAll(
          siteUrl,
          {
            ...period,
            dimensions: set.dimensions,
            scope: set.scope,
            type: options.type,
            filters: filtered ? [{ dimension: 'country', expression: 'deu' }] : undefined,
          },
          token,
          options,
        )
        files[path] = rowsToCsv(result.rows, set.dimensions)
        results.push({
          scope: set.scope,
          path,
          dimensions: set.dimensions,
          status: 'ok',
          filtered,
          rows: result.rows.length,
          aggregation: result.aggregation,
          note: set.germany && !filtered ? `Google refused the country filter (${lastError?.message}); all countries` : undefined,
        })
        done = true
        break
      } catch (error) {
        if (!(error instanceof GscApiError) || error.status !== 400) throw error
        lastError = error
      }
    }
    if (!done)
      results.push({
        scope: set.scope,
        path,
        dimensions: set.dimensions,
        status: 'unsupported',
        filtered: false,
        rows: 0,
        note: lastError?.message,
      })
  }
  for (const scope of new Set(datasets.map((d) => d.scope))) {
    const mine = results.filter((r) => r.scope === scope && r.path.startsWith(`${scope}/`) && r.status === 'ok')
    // Countries.csv is never filtered; the other files decide what the filter line says
    const filterable = mine.filter((r) => !r.dimensions.includes('country'))
    const germany = filterable.length > 0 && filterable.every((r) => r.filtered)
    files[`${scope}/Filters.csv`] = filtersCsv([
      ['Country', germany ? 'Germany' : filterable.some((r) => r.filtered) ? 'mixed – see manifest.json' : 'all countries'],
      ['Search type', options.type ?? 'web'],
      ['Scope', scope],
      ['Period', `${period.startDate}..${period.endDate}`],
      ['Source', 'Search Console API'],
    ])
  }
  return { files, results }
}

function filtersCsv(rows: [string, string][]): string {
  return `${['Filter,Value', ...rows.map(([k, v]) => `${k},${/[",]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v}`)].join('\n')}\n`
}

/**
 * The last complete report week (Wednesday to Tuesday, reports/seo-weekly/README.md): its Tuesday must
 * be at least `lagDays` days old, because Search Console finishes a day after two to three days.
 */
export function lastCompleteWeek(today: string, lagDays = 2): { startDate: string; endDate: string } {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(today) || Number.isNaN(Date.parse(today))) throw new RangeError(`Expected dates as YYYY-MM-DD: ${today}`)
  const latest = Date.parse(`${today}T00:00:00Z`) - lagDays * 864e5
  const weekday = new Date(latest).getUTCDay() // 0 Sunday … 2 Tuesday
  const tuesday = latest - ((weekday - 2 + 7) % 7) * 864e5
  const iso = (t: number) => new Date(t).toISOString().slice(0, 10)
  return { startDate: iso(tuesday - 6 * 864e5), endDate: iso(tuesday) }
}
