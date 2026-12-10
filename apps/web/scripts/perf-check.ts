/**
 * Lab performance regression check (owner 2026-12-10). Read-only: it only loads pages.
 *
 *   node scripts/perf-check.ts --base https://kanalreinigung-zentrale.de --target live [--runs 3] [--assert]
 *   node scripts/perf-check.ts --dir dist-fixtures --target fixtures            (serves a build locally)
 *   … --update-baseline   writes the medians as the new baseline of this target (perf/baseline.json)
 *
 * Every page type (scripts/perf/perf-lib.ts) is loaded several times per profile with a cold cache:
 * mobile like Lighthouse (150 ms RTT, 1.6 Mbit/s, 4× CPU slowdown, 412 px), desktop with 40 ms RTT,
 * 10 Mbit/s and no CPU slowdown (1350 px). The median of the runs is compared with the absolute budgets
 * and – when the target has one – the stored baseline. Lab values are no field data: Core Web Vitals in
 * Google come from real visitors (CrUX); Cloudflare Web Analytics shows the real-user values of this site.
 * Exit code 1 with --assert when a budget is broken or a metric regressed beyond its tolerance; with
 * --assert-regressions only for regressions against the baseline (budgets are reported, CI uses this).
 */
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import { extname, join, normalize } from 'node:path'
import { parseArgs } from 'node:util'
import { brotliCompressSync } from 'node:zlib'
import { chromium, type Browser } from '@playwright/test'
import {
  PAGE_TYPES,
  PROFILES,
  compare,
  cumulativeLayoutShift,
  markdownReport,
  medianSample,
  totalBlockingTime,
  type Profile,
  type Results,
  type Sample,
} from './perf/perf-lib.ts'

const root = join(import.meta.dirname, '..')
const { values: args } = parseArgs({
  options: {
    base: { type: 'string' },
    dir: { type: 'string' },
    target: { type: 'string', default: 'live' },
    runs: { type: 'string', default: '3' },
    profiles: { type: 'string', default: PROFILES.join(',') },
    pages: { type: 'string' },
    baseline: { type: 'string', default: join(root, 'perf', 'baseline.json') },
    'update-baseline': { type: 'boolean', default: false },
    assert: { type: 'boolean', default: false },
    'assert-regressions': { type: 'boolean', default: false },
    out: { type: 'string', default: join(root, '.reports') },
    channel: { type: 'string', default: process.env.PW_CHANNEL },
  },
})

const PROFILE_SETTINGS: Record<
  Profile,
  { viewport: { width: number; height: number }; scale: number; mobile: boolean; latency: number; down: number; up: number; cpu: number }
> = {
  mobile: {
    viewport: { width: 412, height: 823 },
    scale: 1.75,
    mobile: true,
    latency: 150,
    down: (1.6 * 1024 * 1024) / 8,
    up: (750 * 1024) / 8,
    cpu: 4,
  },
  desktop: {
    viewport: { width: 1350, height: 940 },
    scale: 1,
    mobile: false,
    latency: 40,
    down: (10 * 1024 * 1024) / 8,
    up: (10 * 1024 * 1024) / 8,
    cpu: 1,
  },
}
const MOBILE_UA =
  'Mozilla/5.0 (Linux; Android 11; moto g power (2022)) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'

/** Collects paint, layout-shift and long-task entries from the first byte on. */
const OBSERVERS = `
  window.__perf = { lcp: 0, shifts: [], longTasks: [] };
  const observe = (type, fn) => { try { new PerformanceObserver((l) => l.getEntries().forEach(fn)).observe({ type, buffered: true }) } catch {} };
  observe('largest-contentful-paint', (e) => { window.__perf.lcp = e.renderTime || e.loadTime || e.startTime });
  observe('layout-shift', (e) => { if (!e.hadRecentInput) window.__perf.shifts.push([e.startTime, e.value]) });
  observe('longtask', (e) => window.__perf.longTasks.push([e.startTime, e.duration]));
`

async function measure(browser: Browser, url: string, profile: Profile): Promise<Sample> {
  const p = PROFILE_SETTINGS[profile]
  const context = await browser.newContext({
    viewport: p.viewport,
    deviceScaleFactor: p.scale,
    isMobile: p.mobile,
    hasTouch: p.mobile,
    userAgent: p.mobile ? MOBILE_UA : undefined,
    locale: 'de-DE',
  })
  try {
    const page = await context.newPage()
    await page.addInitScript(OBSERVERS)
    const cdp = await context.newCDPSession(page)
    await cdp.send('Network.enable')
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: p.latency,
      downloadThroughput: p.down,
      uploadThroughput: p.up,
    })
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: p.cpu })
    const types = new Map<string, string>()
    const bytes = { js: 0, css: 0, image: 0, font: 0, total: 0 }
    let requests = 0
    cdp.on('Network.requestWillBeSent', () => void requests++)
    cdp.on('Network.responseReceived', (e: { requestId: string; type: string }) => void types.set(e.requestId, e.type))
    cdp.on('Network.loadingFinished', (e: { requestId: string; encodedDataLength: number }) => {
      const size = e.encodedDataLength
      bytes.total += size
      const type = types.get(e.requestId)
      if (type === 'Script') bytes.js += size
      else if (type === 'Stylesheet') bytes.css += size
      else if (type === 'Image') bytes.image += size
      else if (type === 'Font') bytes.font += size
    })
    const response = await page.goto(url, { waitUntil: 'load', timeout: 60_000 })
    if (!response || response.status() >= 400) throw new Error(`${url} answered ${response?.status() ?? 'nothing'}`)
    await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => undefined)
    await page.waitForTimeout(1_500)
    const raw = await page.evaluate(() => {
      const w = window as unknown as { __perf: { lcp: number; shifts: [number, number][]; longTasks: [number, number][] } }
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
      const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0
      return { ...w.__perf, fcp, ttfb: nav?.responseStart ?? 0, domNodes: document.getElementsByTagName('*').length }
    })
    return {
      lcp: Math.round(raw.lcp),
      fcp: Math.round(raw.fcp),
      ttfb: Math.round(raw.ttfb),
      tbt: totalBlockingTime(raw.longTasks, raw.fcp),
      cls: cumulativeLayoutShift(raw.shifts),
      jsBytes: bytes.js,
      cssBytes: bytes.css,
      imageBytes: bytes.image,
      fontBytes: bytes.font,
      totalBytes: bytes.total,
      domNodes: raw.domNodes,
      requests,
    }
  } finally {
    await context.close()
  }
}

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
}

/** Minimal static server for a local build (index.html per folder, 404 page); stopped after the run. */
function serve(dir: string): Promise<{ server: Server; base: string }> {
  const server = createServer((req, res) => {
    const path = decodeURIComponent((req.url ?? '/').split('?')[0] ?? '/')
    const file = normalize(join(dir, path.endsWith('/') ? `${path}index.html` : path))
    if (!file.startsWith(normalize(dir))) return void res.writeHead(403).end()
    if (existsSync(file) && statSync(file).isFile()) {
      const type = CONTENT_TYPES[extname(file)] ?? 'application/octet-stream'
      // compressed like Cloudflare, so local transfer sizes and paint times resemble the live site
      const compress = /^(?:text|application\/(?:json|xml))|svg/.test(type) && /\bbr\b/.test(String(req.headers['accept-encoding']))
      const body = readFileSync(file)
      res.writeHead(200, { 'content-type': type, ...(compress ? { 'content-encoding': 'br' } : {}) })
      return void res.end(compress ? brotliCompressSync(body) : body)
    }
    if (existsSync(join(file, 'index.html'))) return void res.writeHead(307, { location: `${path}/` }).end()
    res
      .writeHead(404, { 'content-type': CONTENT_TYPES['.html']! })
      .end(existsSync(join(dir, '404.html')) ? readFileSync(join(dir, '404.html')) : '')
  })
  return new Promise((resolve) =>
    server.listen(0, '127.0.0.1', () => resolve({ server, base: `http://127.0.0.1:${(server.address() as { port: number }).port}` })),
  )
}

const runs = Math.max(1, Number(args.runs))
const profiles = (args.profiles ?? '').split(',').filter((p): p is Profile => (PROFILES as readonly string[]).includes(p))
const pageFilter = args.pages?.split(',')
const pages = PAGE_TYPES.filter((p) => !pageFilter || pageFilter.includes(p.type))
let local: Server | undefined
let base = args.base?.replace(/\/+$/, '')
if (args.dir) {
  const served = await serve(join(root, args.dir))
  local = served.server
  base = served.base
}
if (!base) {
  console.error('Give --base <url> or --dir <build folder>.')
  process.exit(2)
}

const browser = await chromium.launch({ channel: args.channel || undefined })
const results: Results = {}
const samples: Record<string, Partial<Record<Profile, Sample[]>>> = {}
try {
  for (const pageType of pages) {
    for (const profile of profiles) {
      const list: Sample[] = []
      for (let run = 0; run < runs; run++) list.push(await measure(browser, `${base}${pageType.path}`, profile))
      ;(samples[pageType.type] ??= {})[profile] = list
      ;(results[pageType.type] ??= {})[profile] = medianSample(list)
      console.log(`${pageType.type} ${profile}: LCP ${results[pageType.type]![profile]!.lcp} ms (${list.map((s) => s.lcp).join(', ')})`)
    }
  }
} finally {
  await browser.close()
  local?.close()
}

const baselineFile = args.baseline!
const stored = existsSync(baselineFile)
  ? (JSON.parse(readFileSync(baselineFile, 'utf8')) as {
      targets: Record<string, { capturedAt: string; base: string; runs: number; results: Results }>
    })
  : { targets: {} }
const reference = stored.targets[args.target!]
const findings = compare(results, reference?.results)
const date = new Date().toISOString()
const report = markdownReport(results, findings, { base, runs, date: date.slice(0, 16).replace('T', ' ') })
console.log(`\n${report}`)
if (!reference) console.log(`No baseline for target "${args.target}" yet – only budgets were checked. Store one with --update-baseline.`)
mkdirSync(args.out!, { recursive: true })
writeFileSync(join(args.out!, `perf-${args.target}.json`), JSON.stringify({ base, runs, date, results, samples, findings }, null, 2))
writeFileSync(join(args.out!, `perf-${args.target}.md`), report)
if (process.env.GITHUB_STEP_SUMMARY) writeFileSync(process.env.GITHUB_STEP_SUMMARY, report, { flag: 'a' })
if (args['update-baseline']) {
  stored.targets[args.target!] = { capturedAt: date, base, runs, results }
  mkdirSync(join(baselineFile, '..'), { recursive: true })
  writeFileSync(baselineFile, `${JSON.stringify(stored, null, 2)}\n`)
  console.log(`Baseline for "${args.target}" written to ${baselineFile}.`)
}
if (args.assert && findings.length > 0) process.exit(1)
if (args['assert-regressions'] && findings.some((f) => f.kind === 'regression')) process.exit(1)
