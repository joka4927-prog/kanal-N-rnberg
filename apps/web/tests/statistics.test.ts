import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { allowBeaconScript } from '../integrations/cloudflare-artifacts.mjs'
import { clickReportMarkdown, groupClicks, parseClickReport, total, weekOf, type ClickRow } from '../scripts/calls/call-report-lib.ts'
import { countablePath, parseStatisticsConfig, placementOf, statisticsEnabled } from '../src/lib/statisticsRules'

describe('statistics configuration (off unless a variable is set)', () => {
  it('is off without variables and with blank or malformed ones', () => {
    for (const env of [{}, { callUrl: '  ', beaconToken: '' }, { callUrl: 'lead-api.example', beaconToken: 'abc-123"' }]) {
      const config = parseStatisticsConfig(env)
      expect(config).toEqual({ callEndpoint: undefined, beaconToken: undefined })
      expect(statisticsEnabled(config)).toBe(false)
    }
  })

  it('builds the click endpoint from the lead-api base URL (trailing slashes removed)', () => {
    const config = parseStatisticsConfig({ callUrl: ' https://api.example.de/// ' })
    expect(config.callEndpoint).toBe('https://api.example.de/v1/events/call-click')
    expect(statisticsEnabled(config)).toBe(true)
  })

  it('accepts http only for a local lead API and nothing before the scheme', () => {
    expect(parseStatisticsConfig({ callUrl: 'http://127.0.0.1:8787' }).callEndpoint).toBe('http://127.0.0.1:8787/v1/events/call-click')
    for (const callUrl of ['see https://api.example.de', 'ftp://api.example.de', 'https:///api'])
      expect(parseStatisticsConfig({ callUrl }).callEndpoint, callUrl).toBeUndefined()
  })

  it('rejects a beacon token with any other character, also at the start', () => {
    for (const beaconToken of ['-abc123', 'abc-123', 'abc 123', 'abc123"'])
      expect(parseStatisticsConfig({ beaconToken }).beaconToken, beaconToken).toBeUndefined()
  })

  it('accepts an alphanumeric beacon token on its own', () => {
    const config = parseStatisticsConfig({ beaconToken: ' 0123abcDEF ' })
    expect(config).toEqual({ callEndpoint: undefined, beaconToken: '0123abcDEF' })
    expect(statisticsEnabled(config)).toBe(true)
  })
})

describe('countablePath', () => {
  it.each([
    ['/', '/'],
    ['/rohrreinigung-fuerth/', '/rohrreinigung-fuerth/'],
    ['/kontakt', '/kontakt/'],
    ['/leistungen/kanalinspektion/', '/leistungen/kanalinspektion/'],
  ])('sends %j as %j', (input, expected) => {
    expect(countablePath(input)).toBe(expected)
  })

  it.each(['/Kontakt/', '/n%C3%BCrnberg/', '/a b/', '//', '/index.html'])('sends nothing for %j', (input) => {
    expect(countablePath(input)).toBeNull()
  })

  it('accepts 200 characters and refuses 201', () => {
    expect(countablePath(`/${'a'.repeat(198)}/`)).toHaveLength(200)
    expect(countablePath(`/${'a'.repeat(199)}/`)).toBeNull()
  })
})

describe('placementOf', () => {
  const inside = (...selectors: string[]) => ({ closest: (selector: string) => (selectors.includes(selector) ? {} : null) })

  it('names the place of the link from the page structure, most specific first', () => {
    expect(placementOf(inside('[data-mobile-call-bar]', 'footer'))).toBe('call-bar')
    expect(placementOf(inside('[data-contact-card]', 'header'))).toBe('contact-card')
    expect(placementOf(inside('header, [data-site-topbar]'))).toBe('header')
    expect(placementOf(inside('footer'))).toBe('footer')
    expect(placementOf(inside())).toBe('main')
  })
})

describe('CSP for Cloudflare Web Analytics (only with a beacon token)', () => {
  const headers = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8')

  it('adds the beacon host to script-src and leaves everything else unchanged', () => {
    const changed = allowBeaconScript(headers)
    expect(changed).toContain("script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://static.cloudflareinsights.com;")
    expect(changed.replace(' https://static.cloudflareinsights.com', '')).toBe(headers)
  })

  it('is idempotent', () => {
    const once = allowBeaconScript(headers)
    expect(allowBeaconScript(once)).toBe(once)
  })

  it('the committed CSP does not allow the beacon (statistics are off)', () => {
    expect(headers).not.toContain('cloudflareinsights')
  })
})

describe('phone-click report', () => {
  const rows: ClickRow[] = [
    { day: '2027-01-04', path: '/rohrreinigung-fuerth/', placement: 'call-bar', clicks: 3 },
    { day: '2027-01-05', path: '/kanalreinigung-fuerth/', placement: 'main', clicks: 2 },
    { day: '2027-01-10', path: '/', placement: 'header', clicks: 4 },
    { day: '2027-01-11', path: '/ratgeber/toilette-verstopft-was-tun/', placement: 'contact-card', clicks: 1 },
  ]
  const input = { ok: true, from: '2027-01-01', to: '2027-01-31', total: 10, rows }

  it('reads the endpoint answer and refuses incomplete data', () => {
    expect(parseClickReport(input)).toEqual({ from: '2027-01-01', to: '2027-01-31', rows })
    expect(() => parseClickReport(null)).toThrow(/rows/)
    expect(() => parseClickReport({ rows: [] })).toThrow(/Zeitraum/)
    expect(() => parseClickReport({ ...input, rows: [{ day: '2027-01-01', path: '/' }] })).toThrow(/Zeile 1/)
    expect(() => parseClickReport({ ...input, rows: [{ ...rows[0], clicks: -1 }] })).toThrow(/Klickzahl/)
    expect(() => parseClickReport({ ...input, rows: [{ ...rows[0], clicks: 1.5 }] })).toThrow(/Klickzahl/)
  })

  it('adds up and groups by clicks, ties by key', () => {
    expect(total(rows)).toBe(10)
    expect(groupClicks(rows, (r) => r.placement).map((g) => g.key)).toEqual(['header', 'call-bar', 'main', 'contact-card'])
    expect(groupClicks([...rows, { day: '2027-01-12', path: '/', placement: 'header', clicks: 1 }], (r) => r.placement)[0]).toEqual({
      key: 'header',
      clicks: 5,
    })
  })

  it('starts weeks on Monday', () => {
    expect(weekOf('2027-01-04')).toBe('2027-01-04') // Monday
    expect(weekOf('2027-01-10')).toBe('2027-01-04') // Sunday
    expect(weekOf('2027-01-11')).toBe('2027-01-11')
  })

  it('reports by page, page type, town, service and placement and says that a click is not a call', () => {
    const markdown = clickReportMarkdown(parseClickReport(input), ['/rohrreinigung-fuerth/'])
    expect(markdown).toContain('**10 Klicks**')
    expect(markdown).toMatch(/kein Anruf/)
    expect(markdown).toContain('| fuerth | 5 | 50 % |')
    expect(markdown).toContain('| nuernberg | 4 | 40 % |')
    expect(markdown).toContain('| kanalreinigung | 2 | 20 % |')
    expect(markdown).toContain('| Anrufleiste (Handy) | 3 | 30 % |')
    expect(markdown).toContain('| Ratgeber-Artikel | 1 | 10 % |')
    expect(markdown).toContain('| 2027-01-04 | 9 | 90 % |')
  })

  it('says so when there are no clicks', () => {
    expect(clickReportMarkdown({ from: '2027-01-01', to: '2027-01-31', rows: [] })).toContain('Keine Klicks.')
  })
})
