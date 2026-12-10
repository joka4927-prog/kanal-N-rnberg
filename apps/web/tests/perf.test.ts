import { describe, expect, it } from 'vitest'
import {
  BUDGETS,
  METRICS,
  PAGE_TYPES,
  compare,
  cumulativeLayoutShift,
  formatMetric,
  markdownReport,
  median,
  medianSample,
  totalBlockingTime,
  type Sample,
} from '../scripts/perf/perf-lib'

const sample = (over: Partial<Sample> = {}): Sample => ({
  lcp: 1000,
  fcp: 800,
  ttfb: 100,
  tbt: 0,
  cls: 0,
  jsBytes: 10_000,
  cssBytes: 15_000,
  imageBytes: 200_000,
  fontBytes: 30_000,
  totalBytes: 300_000,
  domNodes: 1000,
  requests: 10,
  ...over,
})

describe('performance check: statistics', () => {
  it('takes the median of odd and even runs and ignores order', () => {
    expect(median([3, 1, 2])).toBe(2)
    expect(median([4, 1, 3, 2])).toBe(2.5)
    expect(median([7])).toBe(7)
    expect(median([])).toBeNaN()
  })

  it('reduces repeated runs metric by metric, so one slow run does not count', () => {
    const result = medianSample([sample({ lcp: 900 }), sample({ lcp: 5000, cls: 0.3 }), sample({ lcp: 1100 })])
    expect(result.lcp).toBe(1100)
    expect(result.cls).toBe(0)
    expect(Object.keys(result).sort()).toEqual([...METRICS].sort())
  })

  it('computes Total Blocking Time like Lighthouse: tasks clipped at FCP, the part beyond 50 ms', () => {
    // before FCP: ignored; across FCP: only the 120 ms after it count (70); after FCP: 30 + 0
    expect(
      totalBlockingTime(
        [
          [0, 200],
          [880, 240],
          [2000, 80],
          [3000, 50],
        ],
        1000,
      ),
    ).toBe(70 + 30)
    expect(totalBlockingTime([], 500)).toBe(0)
    expect(totalBlockingTime([[600, 49.6]], 0)).toBe(0)
  })

  it('computes CLS as the largest session window (gap under 1 s, window under 5 s)', () => {
    // one window: 0.05 + 0.03; a gap of 1 s starts a new one
    expect(
      cumulativeLayoutShift([
        [100, 0.05],
        [600, 0.03],
        [1700, 0.01],
      ]),
    ).toBe(0.08)
    // a window ends after 5 s even without a gap
    expect(
      cumulativeLayoutShift([
        [0, 0.04],
        [900, 0.04],
        [1800, 0.04],
        [2700, 0.04],
        [3600, 0.04],
        [4500, 0.04],
        [5100, 0.04],
      ]),
    ).toBe(0.24)
    expect(cumulativeLayoutShift([])).toBe(0)
  })
})

describe('performance check: budgets and regressions', () => {
  it('passes a page within budget and within the tolerance of its baseline', () => {
    const base = { home: { mobile: sample(), desktop: sample({ lcp: 800 }) } }
    const now = { home: { mobile: sample({ lcp: 1250, jsBytes: 14_000 }), desktop: sample({ lcp: 1000 }) } }
    expect(compare(now, base)).toEqual([])
  })

  it('reports a breach of an absolute budget even without a baseline', () => {
    expect(compare({ home: { mobile: sample({ lcp: 2600 }) } })).toEqual([
      { page: 'home', profile: 'mobile', metric: 'lcp', value: 2600, reference: BUDGETS.mobile.lcp, kind: 'budget' },
    ])
    // the budget itself still passes
    expect(compare({ home: { mobile: sample({ lcp: 2500, cls: 0.1 }) } })).toEqual([])
  })

  it('needs both the relative and the absolute margin for a regression', () => {
    const base = { a: { desktop: sample({ lcp: 500, jsBytes: 100_000, domNodes: 1000 }) } }
    // +40 % but only +200 ms: noise
    expect(compare({ a: { desktop: sample({ lcp: 700, jsBytes: 100_000 }) } }, base)).toEqual([])
    // +5 KB on 100 KB: below 10 %
    expect(compare({ a: { desktop: sample({ lcp: 500, jsBytes: 106_000 }) } }, base)).toEqual([])
    const findings = compare({ a: { desktop: sample({ lcp: 500, jsBytes: 120_000, domNodes: 1300 }) } }, base)
    expect(findings).toEqual([
      { page: 'a', profile: 'desktop', metric: 'jsBytes', value: 120_000, reference: 100_000, kind: 'regression' },
      { page: 'a', profile: 'desktop', metric: 'domNodes', value: 1300, reference: 1000, kind: 'regression' },
    ])
  })

  it('compares only pages and profiles that have a baseline, and skips missing values', () => {
    const base = { a: { mobile: sample() } }
    expect(compare({ b: { mobile: sample({ jsBytes: 90_000 }) }, a: { desktop: sample({ jsBytes: 90_000 }) } }, base)).toEqual([])
    expect(compare({ a: { mobile: sample({ jsBytes: Number.NaN }) } }, base)).toEqual([])
  })
})

describe('performance check: report', () => {
  it('covers every page type the owner named once', () => {
    expect(PAGE_TYPES.map((p) => p.type)).toEqual(['home', 'town', 'service', 'serviceTown', 'article', 'contact', 'areas'])
    expect(new Set(PAGE_TYPES.map((p) => p.path)).size).toBe(PAGE_TYPES.length)
    for (const page of PAGE_TYPES) expect(page.path).toMatch(/^\/([a-z0-9-]+\/)*$/)
  })

  it('formats values with units and lists every finding', () => {
    expect(formatMetric('lcp', 1234.4)).toBe('1234 ms')
    expect(formatMetric('cls', 0.05)).toBe('0.050')
    expect(formatMetric('jsBytes', 2048)).toBe('2.0 KB')
    expect(formatMetric('requests', 7.5)).toBe('8')
    expect(formatMetric('lcp', Number.NaN)).toBe('–')
    const report = markdownReport(
      { home: { mobile: sample() } },
      [{ page: 'home', profile: 'mobile', metric: 'lcp', value: 2600, reference: 2500, kind: 'budget' }],
      { base: 'https://x.de', runs: 3, date: '2026-12-10 10:00' },
    )
    expect(report).toContain('## mobile')
    expect(report).not.toContain('## desktop')
    expect(report).toContain('| home | 1000 ms |')
    expect(report).toContain('**Budget** home (mobile) lcp: 2600 ms (budget 2500 ms)')
    expect(markdownReport({}, [], { base: 'x', runs: 1, date: 'd' })).toContain('None: every page')
  })
})
