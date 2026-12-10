import { describe, expect, it } from 'vitest'
import {
  contactFromJsonLd,
  fingerprint,
  fingerprintChanges,
  headerIssues,
  internalPaths,
  liveReport,
  normalizeLiveHtml,
  redirectIssue,
  robotsIssues,
  sitemapPaths,
} from '../scripts/live/verify-lib'

const ORIGIN = 'https://x.de'
const html = (body: string, head = '<title>T</title><meta name="description" content="D"><meta name="robots" content="index, follow">') =>
  `<html><head>${head}<link rel="canonical" href="https://x.de/a/"></head><body>${body}</body></html>`

describe('post-deployment check: sitemap and robots.txt', () => {
  it('reads the paths of this origin and reports other origins', () => {
    const xml =
      '<urlset><url><loc>https://x.de/</loc></url><url><loc> https://x.de/a/?q=1&amp;b=2 </loc></url><url><loc>https://www.x.de/b/</loc></url></urlset>'
    expect(sitemapPaths(xml, ORIGIN)).toEqual({ paths: ['/', '/a/?q=1&b=2'], foreign: ['https://www.x.de/b/'] })
  })

  it('needs the sitemap line and no blanket Disallow while the site may be indexed', () => {
    expect(robotsIssues('User-agent: *\nAllow: /\n\nSitemap: https://x.de/sitemap.xml\n', ORIGIN, true)).toEqual([])
    expect(robotsIssues('User-agent: *\r\nDisallow: /\r\nSitemap: https://x.de/sitemap.xml', ORIGIN, true)).toEqual([
      'robots.txt blocks the whole site although it may be indexed',
    ])
    // a closed preview may block everything
    expect(robotsIssues('User-agent: *\nDisallow: /\nSitemap: https://x.de/sitemap.xml', ORIGIN, false)).toEqual([])
    expect(robotsIssues('User-agent: *\nDisallow: /intern/', ORIGIN, true)).toEqual(['robots.txt does not name https://x.de/sitemap.xml'])
  })
})

describe('post-deployment check: redirects and headers', () => {
  const expected = { statuses: [301], target: 'https://x.de/rohrreinigung-fuerth/' }

  it('accepts the expected status with a relative or absolute target', () => {
    expect(
      redirectIssue('https://x.de/einsatzgebiete/fuerth/', { status: 301, location: '/rohrreinigung-fuerth/', headers: {} }, expected),
    ).toBeUndefined()
    expect(
      redirectIssue(
        'https://www.x.de/a/?q=1',
        { status: 301, location: 'https://x.de/a/?q=1', headers: {} },
        { statuses: [301, 308], target: 'https://x.de/a/?q=1' },
      ),
    ).toBeUndefined()
  })

  it('reports a wrong status, a wrong target, a lost query string and a missing location', () => {
    expect(redirectIssue('https://x.de/e/', { status: 307, location: '/rohrreinigung-fuerth/', headers: {} }, expected)).toBe(
      'https://x.de/e/ answered 307, expected 301 to https://x.de/rohrreinigung-fuerth/',
    )
    expect(redirectIssue('https://x.de/e/', { status: 301, location: '/', headers: {} }, expected)).toBe(
      'https://x.de/e/ redirects to https://x.de/, expected https://x.de/rohrreinigung-fuerth/',
    )
    expect(
      redirectIssue(
        'https://www.x.de/a/?q=1',
        { status: 301, location: 'https://x.de/a/', headers: {} },
        { statuses: [301], target: 'https://x.de/a/?q=1' },
      ),
    ).toContain('redirects to https://x.de/a/,')
    expect(redirectIssue('https://x.de/e/', { status: 301, headers: {} }, expected)).toContain('redirects to nowhere')
    expect(redirectIssue('https://www.x.de/', { status: 200, headers: {} }, expected)).toContain('answered 200')
  })

  it('reports noindex headers on indexable pages and a non-HTML content type', () => {
    expect(headerIssues({ status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } }, true)).toEqual([])
    expect(headerIssues({ status: 200, headers: { 'content-type': 'text/html', 'x-robots-tag': 'noindex' } }, true)).toEqual([
      'X-Robots-Tag "noindex" on an indexable page',
    ])
    expect(headerIssues({ status: 200, headers: { 'content-type': 'text/html', 'x-robots-tag': 'none' } }, false)).toEqual([])
    expect(headerIssues({ status: 200, headers: {} }, false)).toEqual(['content type "" instead of text/html'])
  })
})

describe('post-deployment check: content of the live page = deployed build', () => {
  const beacon = '<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon=\'{"token":"t"}\'></script>'

  it('ignores what Cloudflare adds on the way', () => {
    expect(normalizeLiveHtml(`<p>a</p>${beacon}`)).toBe('<p>a</p>')
    expect(fingerprint(html(`<h1>Rohr</h1><p>Text</p>${beacon}`))).toEqual(fingerprint(html('<h1>Rohr</h1><p>Text</p>')))
  })

  it('names every field that differs and notices changed visible text', () => {
    const built = fingerprint(html('<h1>Rohrreinigung <em>Fürth</em></h1><p>Text</p>'))
    expect(built.h1).toBe('Rohrreinigung Fürth')
    expect(fingerprintChanges(built, built)).toEqual([])
    const live = fingerprint(
      html('<h1>Rohrreinigung Fürth</h1><p>Anderer Text</p>', '<title>Neu</title><meta name="robots" content="noindex">'),
    )
    expect(fingerprintChanges(live, built)).toEqual([
      'title: live "Neu", build "T"',
      'description: live "", build "D"',
      'robots: live "noindex", build "index, follow"',
      'visible text differs from the build',
    ])
    // scripts and styles are no visible text
    expect(fingerprint(html('<p>A</p><script>x=1</script>')).text).toBe(fingerprint(html('<p>A</p><style>p{}</style>')).text)
  })

  it('takes the contact data from the JSON-LD when there is no build report', () => {
    const page = html(
      '<script type="application/ld+json">{"@type":"WebSite"}</script><script type="application/ld+json">{broken</script>' +
        '<script type="application/ld+json">{"@type":"Organization","telephone":"+49911","email":"a@b.de"}</script>',
    )
    expect(contactFromJsonLd(page)).toEqual({ phoneE164: '+49911', email: 'a@b.de' })
    expect(contactFromJsonLd(html('<script type="application/ld+json">{"telephone":"+49"}</script>'))).toEqual({
      phoneE164: '+49',
      email: undefined,
    })
    expect(contactFromJsonLd(html(''))).toEqual({})
  })

  it('collects internal page links once, without query and fragment', () => {
    expect(
      internalPaths(
        '<a href="/a/?x=1">a</a><a href="/a/#k">a</a><a href="https://y.de/">y</a><a href="//cdn/">c</a><a href="#top">t</a><a href="/b/">b</a>',
      ),
    ).toEqual(['/a/', '/b/'])
  })
})

describe('post-deployment check: report', () => {
  it('says so when everything passed and groups problems by check', () => {
    expect(liveReport({ base: ORIGIN, date: 'd', pages: 3, notes: ['www → 200'] }, [])).toContain('**All checks passed.**')
    const report = liveReport({ base: ORIGIN, date: 'd', pages: 3, notes: [] }, [
      { check: 'HTTP', path: '/a/', message: 'answered 500' },
      { check: 'Redirects', path: '/e/', message: 'answered 307' },
      { check: 'HTTP', path: '/b/', message: 'answered 404' },
    ])
    expect(report).toContain('**3 problem(s):**')
    expect(report).toContain('## HTTP (2)')
    expect(report).toContain('- `/e/` answered 307')
    const many = liveReport(
      { base: ORIGIN, date: 'd', pages: 3, notes: [] },
      Array.from({ length: 52 }, (_, i) => ({ check: 'Content', path: `/${i}/`, message: 'x' })),
    )
    expect(many).toContain('… and 2 more')
  })
})
