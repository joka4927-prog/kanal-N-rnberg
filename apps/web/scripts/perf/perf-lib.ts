/**
 * Lab performance check (scripts/perf-check.ts): page types, budgets, tolerances and the comparison
 * with a stored baseline. Lab values from a throttled browser – not the field data (CrUX, Cloudflare
 * Web Analytics) that Google uses for Core Web Vitals. TBT stands in for INP, which needs real input.
 */

export type Profile = 'mobile' | 'desktop'
export const PROFILES: readonly Profile[] = ['mobile', 'desktop']

export const METRICS = [
  'lcp',
  'fcp',
  'ttfb',
  'tbt',
  'cls',
  'jsBytes',
  'cssBytes',
  'imageBytes',
  'fontBytes',
  'totalBytes',
  'domNodes',
  'requests',
] as const
export type Metric = (typeof METRICS)[number]
export type Sample = Record<Metric, number>

/** One representative URL per page type (owner 2026-12-10). Paths exist in the live site and in the fixture build. */
export const PAGE_TYPES = [
  { type: 'home', label: 'Startseite', path: '/' },
  { type: 'town', label: 'Ortsseite', path: '/rohrreinigung-fuerth/' },
  { type: 'service', label: 'Leistungsseite', path: '/leistungen/rohrreinigung/' },
  { type: 'serviceTown', label: 'Leistung × Ort', path: '/kanalreinigung-fuerth/' },
  { type: 'article', label: 'Ratgeber-Artikel', path: '/ratgeber/toilette-verstopft-was-tun/' },
  { type: 'contact', label: 'Kontakt', path: '/kontakt/' },
  { type: 'areas', label: 'Einsatzgebiete', path: '/einsatzgebiete/' },
] as const
export type PageType = (typeof PAGE_TYPES)[number]['type']

/**
 * A change counts as a regression only when it exceeds the baseline by BOTH the relative and the
 * absolute margin: single slow runs on a shared network must not raise false alarms.
 */
export const TOLERANCE: Record<Metric, { relative: number; absolute: number }> = {
  lcp: { relative: 0.2, absolute: 300 },
  fcp: { relative: 0.2, absolute: 250 },
  ttfb: { relative: 0.5, absolute: 200 },
  tbt: { relative: 0.5, absolute: 100 },
  cls: { relative: 0.5, absolute: 0.02 },
  jsBytes: { relative: 0.1, absolute: 5_000 },
  cssBytes: { relative: 0.1, absolute: 5_000 },
  imageBytes: { relative: 0.2, absolute: 100_000 },
  fontBytes: { relative: 0.1, absolute: 10_000 },
  totalBytes: { relative: 0.15, absolute: 150_000 },
  domNodes: { relative: 0.15, absolute: 200 },
  requests: { relative: 0.2, absolute: 4 },
}

/**
 * Absolute lab budgets per profile: the "good" Core Web Vitals thresholds for mobile (LCP 2.5 s,
 * CLS 0.1, TTFB 0.8 s) and stricter desktop values close to a Lighthouse score of 100.
 */
export const BUDGETS: Record<Profile, Partial<Record<Metric, number>>> = {
  mobile: { lcp: 2500, fcp: 1800, cls: 0.1, tbt: 200, ttfb: 800 },
  desktop: { lcp: 1200, fcp: 900, cls: 0.1, tbt: 100, ttfb: 800 },
}

export function median(values: readonly number[]): number {
  if (values.length === 0) return Number.NaN
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? (sorted[mid] as number) : ((sorted[mid - 1] as number) + (sorted[mid] as number)) / 2
}

/** Median of every metric over repeated runs. */
export function medianSample(samples: readonly Sample[]): Sample {
  return Object.fromEntries(METRICS.map((m) => [m, median(samples.map((s) => s[m]))])) as Sample
}

/**
 * Total Blocking Time from long tasks as Lighthouse computes it: each task is clipped to start at the
 * first contentful paint, and the part beyond 50 ms counts (Lighthouse stops at Time to Interactive;
 * the runner stops when the page is quiet).
 */
export function totalBlockingTime(longTasks: readonly (readonly [start: number, duration: number])[], fcp: number): number {
  let total = 0
  for (const [start, duration] of longTasks) {
    const clipped = start + duration - Math.max(start, fcp)
    if (clipped > 50) total += clipped - 50
  }
  return Math.round(total)
}

/** Cumulative Layout Shift as Chrome reports it: the largest session window (gap < 1 s, window < 5 s). */
export function cumulativeLayoutShift(shifts: readonly (readonly [start: number, value: number])[]): number {
  let max = 0
  let current = 0
  let first = 0
  let last = 0
  for (const [start, value] of shifts) {
    if (current > 0 && start - last < 1000 && start - first < 5000) current += value
    else {
      current = value
      first = start
    }
    last = start
    max = Math.max(max, current)
  }
  return Math.round(max * 10_000) / 10_000
}

export interface Finding {
  page: string
  profile: Profile
  metric: Metric
  value: number
  /** The baseline (regression) or the budget (budget breach). */
  reference: number
  kind: 'regression' | 'budget'
}

export type Results = Partial<Record<string, Partial<Record<Profile, Sample>>>>

/** Budget breaches and regressions against the baseline (when there is one for the page and profile). */
export function compare(current: Results, baseline?: Results): Finding[] {
  const findings: Finding[] = []
  for (const [page, profiles] of Object.entries(current)) {
    for (const profile of PROFILES) {
      const sample = profiles?.[profile]
      if (!sample) continue
      for (const [metric, budget] of Object.entries(BUDGETS[profile]) as [Metric, number][])
        if (sample[metric] > budget) findings.push({ page, profile, metric, value: sample[metric], reference: budget, kind: 'budget' })
      const before = baseline?.[page]?.[profile]
      if (!before) continue
      for (const metric of METRICS) {
        const { relative, absolute } = TOLERANCE[metric]
        const value = sample[metric]
        const reference = before[metric]
        if (!Number.isFinite(value) || !Number.isFinite(reference)) continue
        if (value > reference * (1 + relative) && value - reference > absolute)
          findings.push({ page, profile, metric, value, reference, kind: 'regression' })
      }
    }
  }
  return findings
}

const UNITS: Record<Metric, (v: number) => string> = {
  lcp: ms,
  fcp: ms,
  ttfb: ms,
  tbt: ms,
  cls: (v) => v.toFixed(3),
  jsBytes: kb,
  cssBytes: kb,
  imageBytes: kb,
  fontBytes: kb,
  totalBytes: kb,
  domNodes: (v) => String(Math.round(v)),
  requests: (v) => String(Math.round(v)),
}
function ms(v: number): string {
  return `${Math.round(v)} ms`
}
function kb(v: number): string {
  return `${(v / 1024).toFixed(1)} KB`
}

export function formatMetric(metric: Metric, value: number): string {
  return Number.isFinite(value) ? UNITS[metric](value) : '–'
}

/** Markdown report: one table per profile, then every finding. */
export function markdownReport(current: Results, findings: readonly Finding[], meta: { base: string; runs: number; date: string }): string {
  const lines = [
    `# Performance check (lab) – ${meta.date}`,
    '',
    `Target ${meta.base}, median of ${meta.runs} run(s) per page and profile. Lab values with throttling, not field data.`,
    '',
  ]
  for (const profile of PROFILES) {
    const rows = Object.entries(current).filter(([, p]) => p?.[profile])
    if (rows.length === 0) continue
    lines.push(
      `## ${profile}`,
      '',
      '| Page | LCP | FCP | TTFB | TBT | CLS | JS | CSS | Images | Total | DOM | Requests |',
      '|---|---|---|---|---|---|---|---|---|---|---|---|',
    )
    for (const [page, p] of rows) {
      const s = p![profile]!
      const cells = (
        ['lcp', 'fcp', 'ttfb', 'tbt', 'cls', 'jsBytes', 'cssBytes', 'imageBytes', 'totalBytes', 'domNodes', 'requests'] as Metric[]
      ).map((m) => formatMetric(m, s[m]))
      lines.push(`| ${page} | ${cells.join(' | ')} |`)
    }
    lines.push('')
  }
  lines.push('## Findings', '')
  if (findings.length === 0) lines.push('None: every page is within its budgets and within the tolerance of the baseline.')
  for (const f of findings)
    lines.push(
      `- **${f.kind === 'budget' ? 'Budget' : 'Regression'}** ${f.page} (${f.profile}) ${f.metric}: ${formatMetric(f.metric, f.value)} ` +
        `(${f.kind === 'budget' ? 'budget' : 'baseline'} ${formatMetric(f.metric, f.reference)})`,
    )
  return `${lines.join('\n')}\n`
}
