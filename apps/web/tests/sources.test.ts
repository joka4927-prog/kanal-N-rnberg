import { describe, expect, it } from 'vitest'
import {
  classify,
  compareRuns,
  externalLinks,
  sourcesMarkdown,
  type SourceRecord,
  type SourceState,
} from '../scripts/sources/sources-lib.ts'

const record = (url: string, state: SourceState, pages = ['/a/']): SourceRecord => ({
  url,
  state,
  detail: state,
  action: state === 'ok' ? '' : 'prüfen',
  pages,
})

describe('externalLinks', () => {
  it('collects external http(s) links once, sorted, without fragments, entities decoded', () => {
    const html = [
      '<a href="https://www.lfu.bayern.de/doc.pdf#page=3">LfU</a>',
      '<a class="x" href="https://www.lfu.bayern.de/doc.pdf">LfU again</a>',
      '<a href="http://altdorf.de/satzung.pdf?a=1&amp;b=2">Altdorf</a>',
      '<a href="https://kanalreinigung-zentrale.de/kontakt/">own</a>',
      '<a href="https://www.kanalreinigung-zentrale.de/x/">own with www</a>',
      '<a href="/ratgeber/">relative</a>',
      '<a href="tel:+49911">phone</a>',
      '<a href="https://[bad">broken</a>',
      '<link href="https://fonts.example/style.css">',
    ].join('\n')
    expect(externalLinks(html, 'kanalreinigung-zentrale.de')).toEqual([
      'http://altdorf.de/satzung.pdf?a=1&b=2',
      'https://www.lfu.bayern.de/doc.pdf',
    ])
  })

  it('treats the own host the same with or without www on either side', () => {
    expect(externalLinks('<a href="https://kanalreinigung-zentrale.de/">x</a>', 'www.kanalreinigung-zentrale.de')).toEqual([])
  })
})

describe('classify', () => {
  it('reports network failures and missing answers as network', () => {
    expect(classify({ url: 'u', error: 'ENOTFOUND' })).toMatchObject({ state: 'network', detail: 'ENOTFOUND' })
    expect(classify({ url: 'u' })).toMatchObject({ state: 'network', detail: 'keine Antwort' })
    expect(classify({ url: 'u' }).action).not.toBe('')
  })

  it('never calls 401/403/429 broken: they are blocked and stay linked', () => {
    for (const status of [401, 403, 429]) {
      const verdict = classify({ url: 'u', status })
      expect(verdict.state).toBe('blocked')
      expect(verdict.detail).toBe(`HTTP ${status}`)
      expect(verdict.action).toMatch(/nicht wegen 403\/429 entfernen/)
    }
  })

  it('marks a bot filter in the detail and treats its 503 as blocked, a plain 503 as server error', () => {
    const botFilters: Record<string, string>[] = [
      { 'cf-mitigated': 'challenge' },
      { 'x-amzn-waf-action': 'captcha' },
      { server: 'cloudflare' },
      { server: 'AkamaiGHost' },
    ]
    for (const headers of botFilters) {
      expect(classify({ url: 'u', status: 503, headers })).toMatchObject({ state: 'blocked', detail: 'HTTP 503 (Bot-Schutz)' })
    }
    expect(classify({ url: 'u', status: 403, headers: { server: 'cloudflare' } }).detail).toBe('HTTP 403 (Bot-Schutz)')
    expect(classify({ url: 'u', status: 503, headers: { server: 'nginx' } }).state).toBe('server-error')
    expect(classify({ url: 'u', status: 503 }).state).toBe('server-error')
  })

  it('reports 404 and 410 as gone, other 5xx as server error', () => {
    expect(classify({ url: 'u', status: 404 })).toMatchObject({ state: 'gone', detail: 'HTTP 404' })
    expect(classify({ url: 'u', status: 410 }).state).toBe('gone')
    expect(classify({ url: 'u', status: 500 })).toMatchObject({ state: 'server-error', detail: 'HTTP 500' })
    expect(classify({ url: 'u', status: 502 }).action).not.toBe('')
  })

  it('accepts 2xx answers that end on the same document', () => {
    for (const finalUrl of [undefined, 'https://example.org/a', 'https://www.example.org/a/', 'https://example.org/a#top']) {
      expect(classify({ url: 'https://example.org/a', status: 200, finalUrl })).toEqual({
        url: 'https://example.org/a',
        state: 'ok',
        detail: 'HTTP 200',
        action: '',
      })
    }
    expect(classify({ url: 'https://example.org/a', status: 204 }).state).toBe('ok')
  })

  it('separates permanent from temporary redirects', () => {
    const base = { url: 'https://example.org/old', status: 200, finalUrl: 'https://example.org/new' }
    for (const firstStatus of [301, 308]) {
      const verdict = classify({ ...base, firstStatus })
      expect(verdict).toMatchObject({ state: 'redirect', detail: `${firstStatus} → https://example.org/new` })
      expect(verdict.action).toMatch(/^Dauerhafte/)
    }
    for (const firstStatus of [302, 307, undefined]) {
      const verdict = classify({ ...base, firstStatus })
      expect(verdict.state).toBe('redirect')
      expect(verdict.action).toMatch(/^Vorübergehende/)
    }
    expect(classify(base).detail).toBe('Weiterleitung → https://example.org/new')
    expect(classify({ ...base, finalUrl: 'https://example.org/old?x=1' }).state).toBe('redirect')
  })

  it('compares unparsable final URLs literally', () => {
    expect(classify({ url: 'not a url', status: 200, finalUrl: 'not a url' }).state).toBe('ok')
    expect(classify({ url: 'not a url', status: 200, finalUrl: 'other' }).state).toBe('redirect')
  })

  it('reports anything else (e.g. 1xx/3xx without follow, 400) as other', () => {
    for (const status of [199, 304, 400]) expect(classify({ url: 'u', status })).toMatchObject({ state: 'other', detail: `HTTP ${status}` })
  })
})

describe('compareRuns', () => {
  it('finds newly failing, recovered and still failing links; redirects count as working', () => {
    const previous = [record('a', 'blocked'), record('b', 'ok'), record('c', 'gone'), record('d', 'redirect')]
    const current = [
      record('a', 'ok'),
      record('b', 'network'),
      record('c', 'gone'),
      record('d', 'redirect'),
      record('e', 'server-error'),
      record('f', 'ok'),
    ]
    const diff = compareRuns(previous, current)
    expect(diff.newlyFailing.map((r) => r.url)).toEqual(['b', 'e'])
    expect(diff.recovered.map((r) => r.url)).toEqual(['a'])
    expect(diff.stillFailing.map((r) => r.url)).toEqual(['c'])
  })
})

describe('sourcesMarkdown', () => {
  const meta = { base: 'https://kanalreinigung-zentrale.de', date: '2026-12-10', pages: 253 }

  it('says all sources answer when nothing needs attention, without a comparison block', () => {
    const md = sourcesMarkdown(meta, [record('a', 'ok')])
    expect(md).toContain('# Quellen-Check 2026-12-10')
    expect(md).toContain('1 externe Links auf 253 Seiten von https://kanalreinigung-zentrale.de')
    expect(md).toContain('| erreichbar | 1 |')
    expect(md).toContain('Alle Quellen antworten.')
    expect(md).not.toContain('Veränderung zum letzten Lauf')
  })

  it('groups problems with the worst first, leaves out empty states and shortens long page lists', () => {
    const pages = ['/1/', '/2/', '/3/', '/4/', '/5/', '/6/', '/7/']
    const md = sourcesMarkdown(
      meta,
      [record('ok', 'ok'), record('blk', 'blocked'), record('gone', 'gone', pages), record('red', 'redirect')],
      [record('gone', 'ok')],
    )
    expect(md).not.toContain('Alle Quellen antworten.')
    expect(md).not.toContain('Serverfehler')
    expect(md).toContain('## Veränderung zum letzten Lauf')
    expect(md).toContain('- neu auffällig: 2')
    const order = [
      '## nicht mehr vorhanden (404/410) (1)',
      '## Weiterleitung (1)',
      '## Bot-Schutz / Rate-Limit (im Browser prüfen) (1)',
    ].map((h) => md.indexOf(h))
    expect(order.every((i) => i > 0)).toBe(true)
    expect([...order].sort((a, b) => a - b)).toEqual(order)
    expect(md).toContain('- gone – gone\n  - Zu tun: prüfen\n  - Zitiert auf: /1/, /2/, /3/, /4/, /5/ (+2)')
    expect(md).toContain('  - Zitiert auf: /a/\n')
    const table = md.slice(md.indexOf('| Zustand'), md.indexOf('## Veränderung'))
    expect(table.split('\n').filter((l) => l.startsWith('| ') && !l.startsWith('| Zustand')).length).toBe(4)
  })
})
