import { CALL_CLICK_LIMITS, type CallClickCount, type CallPlacement } from '@nsp/contracts'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { D1CallClickStore } from '../src/adapters/d1CallClickStore'
import { WebCryptoHasher } from '../src/adapters/runtime'
import { DEFAULT_CALL_CLICK_RETENTION_DAYS, pruneCallClicks } from '../src/application/maintenance'
import type { CallClickDependencies, CallClickStore } from '../src/application/ports'
import { berlinDay, recordCallClick, reportRange } from '../src/application/recordCallClick'
import { type Env, createCallDependencies, resolveCallConfig } from '../src/config'
import { type CallApp, type LeadApp, handleRequest } from '../src/http/handler'
import worker from '../src/index'
import { CountingRateLimiter, MemoryLogger, NOW } from './support/fakes'
import { createSqliteD1 } from './support/sqliteD1'

const ORIGIN = 'http://localhost:4321'
const CLICK_URL = 'https://api.example.test/v1/events/call-click'
const REPORT_URL = 'https://api.example.test/v1/events/call-click/report'
const TOKEN = 'report-token-0123456789abcdef'
const IP = '198.51.100.4'

class InMemoryCallClickStore implements CallClickStore {
  readonly rows = new Map<string, CallClickCount>()
  failWith: Error | null = null

  async increment(day: string, path: string, placement: CallPlacement): Promise<void> {
    if (this.failWith) throw this.failWith
    const key = `${day}|${path}|${placement}`
    const row = this.rows.get(key) ?? { day, path, placement, clicks: 0 }
    this.rows.set(key, { ...row, clicks: row.clicks + 1 })
  }

  async report(from: string, to: string): Promise<CallClickCount[]> {
    return [...this.rows.values()].filter((r) => r.day >= from && r.day <= to)
  }

  async deleteBefore(day: string): Promise<number> {
    let deleted = 0
    for (const [key, row] of this.rows)
      if (row.day < day) {
        this.rows.delete(key)
        deleted++
      }
    return deleted
  }
}

interface TestCallDeps extends CallClickDependencies {
  store: InMemoryCallClickStore
  rateLimiter: CountingRateLimiter
  logger: MemoryLogger
}

function makeCallDeps(overrides: Partial<CallClickDependencies> = {}): TestCallDeps {
  return {
    store: new InMemoryCallClickStore(),
    rateLimiter: new CountingRateLimiter(),
    hasher: new WebCryptoHasher(),
    clock: { now: () => NOW },
    logger: new MemoryLogger(),
    ipHashSalt: 'test-salt',
    ...overrides,
  } as TestCallDeps
}

function makeApp(calls: Partial<CallApp> | null = {}): LeadApp & { calls?: CallApp & { deps: TestCallDeps } } {
  const deps = makeCallDeps()
  const logger = new MemoryLogger()
  return {
    config: { mode: 'development', allowedOrigins: [ORIGIN], retentionDays: 180, missing: [] },
    deps: null,
    logger,
    ...(calls === null
      ? {}
      : {
          calls: { config: { enabled: true, retentionDays: 400, missing: [] }, deps, reportToken: TOKEN, ...calls } as CallApp & {
            deps: TestCallDeps
          },
        }),
  }
}

function click(
  body: unknown,
  init: { origin?: string | null; contentType?: string | null; raw?: string; userAgent?: string; ip?: string | null } = {},
): Request {
  const headers = new Headers()
  if (init.contentType !== null) headers.set('content-type', init.contentType ?? 'text/plain;charset=UTF-8')
  if (init.origin !== null) headers.set('origin', init.origin ?? ORIGIN)
  if (init.ip !== null) headers.set('cf-connecting-ip', init.ip ?? IP)
  if (init.userAgent) headers.set('user-agent', init.userAgent)
  const text = init.raw ?? JSON.stringify(body)
  // A string body makes Request add text/plain by itself; bytes keep the header absent.
  return new Request(CLICK_URL, { method: 'POST', headers, body: init.contentType === null ? new TextEncoder().encode(text) : text })
}

function report(query: string, auth: string | null = `Bearer ${TOKEN}`, method = 'GET'): Request {
  const headers = new Headers()
  if (auth !== null) headers.set('authorization', auth)
  return new Request(`${REPORT_URL}${query}`, { method, headers })
}

const VALID = { path: '/rohrreinigung-fuerth/', placement: 'call-bar' }

describe('berlinDay', () => {
  const machineZone = process.env.TZ
  afterEach(() => {
    if (machineZone === undefined) delete process.env.TZ
    else process.env.TZ = machineZone
  })

  it('uses the German calendar day in winter (UTC+1) and summer (UTC+2), whatever the server zone', () => {
    process.env.TZ = 'America/New_York'
    expect(berlinDay(new Date('2026-12-09T22:59:59Z'))).toBe('2026-12-09')
    expect(berlinDay(new Date('2026-12-09T23:00:00Z'))).toBe('2026-12-10')
    expect(berlinDay(new Date('2026-06-30T21:59:59Z'))).toBe('2026-06-30')
    expect(berlinDay(new Date('2026-06-30T22:00:00Z'))).toBe('2026-07-01')
  })
})

describe('recordCallClick', () => {
  it('counts a valid click for the Berlin day, path and placement', async () => {
    const deps = makeCallDeps()
    expect(await recordCallClick(VALID, deps, { ip: IP, userAgent: 'Mozilla/5.0' })).toEqual({ ok: true, counted: true })
    expect([...deps.store.rows.values()]).toEqual([{ day: '2026-11-30', path: '/rohrreinigung-fuerth/', placement: 'call-bar', clicks: 1 }])
  })

  it.each([
    ['an unknown placement', { path: '/', placement: 'sidebar' }],
    ['a query string', { path: '/?gclid=abc', placement: 'header' }],
    ['a path without trailing slash', { path: '/kontakt', placement: 'header' }],
    ['upper-case letters', { path: '/Kontakt/', placement: 'header' }],
    ['an extra field (no identifiers accepted)', { ...VALID, visitorId: 'abc' }],
    ['a missing placement', { path: '/' }],
    ['a non-object', 'call'],
  ])('rejects %s', async (_label, payload) => {
    const deps = makeCallDeps()
    expect(await recordCallClick(payload, deps, { ip: IP, userAgent: null })).toEqual({ ok: false, error: 'validation_failed' })
    expect(deps.store.rows.size).toBe(0)
    expect(deps.rateLimiter.keys).toEqual([])
  })

  it('accepts a path of exactly the maximum length and rejects one character more', async () => {
    const deps = makeCallDeps()
    const longest = `/${'a'.repeat(CALL_CLICK_LIMITS.maxPathLength - 2)}/`
    expect(longest).toHaveLength(CALL_CLICK_LIMITS.maxPathLength)
    expect(await recordCallClick({ path: longest, placement: 'main' }, deps, { ip: IP, userAgent: null })).toEqual({
      ok: true,
      counted: true,
    })
    const tooLong = `/${'a'.repeat(CALL_CLICK_LIMITS.maxPathLength - 1)}/`
    expect(await recordCallClick({ path: tooLong, placement: 'main' }, deps, { ip: IP, userAgent: null })).toMatchObject({ ok: false })
  })

  it.each([
    'Googlebot/2.1',
    'Mozilla/5.0 (compatible; bingbot/2.0)',
    'HeadlessChrome/131',
    'Chrome-Lighthouse',
    'facebookexternalhit preview',
  ])('ignores the bot %s without counting or rate limiting', async (userAgent) => {
    const deps = makeCallDeps()
    expect(await recordCallClick(VALID, deps, { ip: IP, userAgent })).toEqual({ ok: true, counted: false })
    expect(deps.store.rows.size).toBe(0)
    expect(deps.rateLimiter.keys).toEqual([])
  })

  it('rate limits by a salted hash of the IP and never stores or logs the IP', async () => {
    const deps = makeCallDeps({ rateLimiter: new CountingRateLimiter(1) })
    expect(await recordCallClick(VALID, deps, { ip: IP, userAgent: null })).toMatchObject({ ok: true })
    expect(await recordCallClick(VALID, deps, { ip: IP, userAgent: null })).toEqual({ ok: false, error: 'rate_limited' })
    const key = deps.rateLimiter.keys[0] as string
    expect(key).toBe(`call:${await new WebCryptoHasher().sha256(`test-salt:call:${IP}`)}`)
    expect(key).not.toContain(IP)
    expect(deps.logger.entries).toEqual([{ level: 'info', event: 'call_click.rejected', data: { reason: 'rate_limited' } }])
    expect(deps.logger.dump()).not.toContain(IP)
    expect([...deps.store.rows.values()][0]?.clicks).toBe(1)
  })

  it('uses one shared bucket when the IP is unknown', async () => {
    const deps = makeCallDeps()
    await recordCallClick(VALID, deps, { ip: null, userAgent: null })
    expect(deps.rateLimiter.keys).toEqual(['call:unknown-ip'])
  })
})

describe('reportRange', () => {
  it('accepts a valid range, including a single day and exactly the maximum length', () => {
    expect(reportRange('2026-12-01', '2026-12-31', 400)).toEqual({ from: '2026-12-01', to: '2026-12-31' })
    expect(reportRange('2026-12-10', '2026-12-10', 1)).toEqual({ from: '2026-12-10', to: '2026-12-10' })
    expect(reportRange('2026-12-01', '2026-12-31', 31)).toEqual({ from: '2026-12-01', to: '2026-12-31' })
  })

  it.each([
    ['missing from', null, '2026-12-31'],
    ['missing to', '2026-12-01', null],
    ['wrong format', '1.12.2026', '2026-12-31'],
    ['impossible month', '2026-13-01', '2026-13-02'],
    ['from after to', '2026-12-31', '2026-12-01'],
    // Date.parse accepts these, so only the day format rejects them
    ['a month instead of a day in from', '2026-12', '2026-12-31'],
    ['a month instead of a day in to', '2026-12-01', '2026-12'],
    ['an expanded year', '+002026-12-01', '2026-12-31'],
    // exactly one impossible date
    ['an impossible from only', '2026-13-01', '2026-12-31'],
    ['an impossible to only', '2026-12-01', '2026-13-01'],
  ])('rejects %s', (_label, from, to) => {
    expect(reportRange(from, to, 400)).toBeNull()
  })

  it('rejects a range one day longer than allowed', () => {
    expect(reportRange('2026-12-01', '2026-12-31', 30)).toBeNull()
  })
})

describe('D1CallClickStore (real migration on SQLite)', () => {
  it('adds up clicks per day, path and placement and reports a range inclusively, oldest first', async () => {
    const store = new D1CallClickStore(createSqliteD1())
    await store.increment('2026-12-02', '/kontakt/', 'main')
    await store.increment('2026-12-01', '/', 'header')
    await store.increment('2026-12-01', '/', 'header')
    await store.increment('2026-12-01', '/', 'call-bar')
    await store.increment('2026-12-03', '/', 'header')

    expect(await store.report('2026-12-01', '2026-12-02')).toEqual([
      { day: '2026-12-01', path: '/', placement: 'call-bar', clicks: 1 },
      { day: '2026-12-01', path: '/', placement: 'header', clicks: 2 },
      { day: '2026-12-02', path: '/kontakt/', placement: 'main', clicks: 1 },
    ])
  })

  it('stores nothing about the visitor (only day, path, placement, clicks)', async () => {
    const db = createSqliteD1()
    const columns = db.sqlite.prepare('PRAGMA table_info(call_clicks_daily)').all() as { name: string }[]
    expect(columns.map((c) => c.name)).toEqual(['day', 'path', 'placement', 'clicks'])
  })

  it('deletes only days before the cutoff and returns the number of rows removed', async () => {
    const store = new D1CallClickStore(createSqliteD1())
    await store.increment('2025-10-25', '/', 'header')
    await store.increment('2025-10-25', '/kontakt/', 'main')
    await store.increment('2025-10-26', '/', 'header')
    expect(await store.deleteBefore('2025-10-26')).toBe(2)
    expect(await store.report('2000-01-01', '2100-01-01')).toEqual([{ day: '2025-10-26', path: '/', placement: 'header', clicks: 1 }])
    expect(await store.deleteBefore('2025-10-26')).toBe(0)
  })

  it('reports 0 deleted rows when D1 returns no change count', async () => {
    const statement = {
      bind: () => statement,
      first: async () => null,
      run: async () => ({ results: [], success: true, meta: {} }),
      all: async () => ({ results: [], success: true, meta: {} }),
    }
    const store = new D1CallClickStore({ prepare: () => statement })
    expect(await store.deleteBefore('2025-10-26')).toBe(0)
  })
})

describe('pruneCallClicks', () => {
  it('keeps exactly retentionDays days and logs the number deleted', async () => {
    const store = new InMemoryCallClickStore()
    await store.increment('2025-10-25', '/', 'header')
    await store.increment('2025-10-26', '/', 'header')
    const logger = new MemoryLogger()
    // NOW = 2026-11-30T10:00Z; 400 days earlier is 2025-10-26.
    expect(await pruneCallClicks({ store, logger, now: NOW, retentionDays: 400 })).toBe(1)
    expect([...store.rows.values()].map((r) => r.day)).toEqual(['2025-10-26'])
    expect(logger.entries).toEqual([{ level: 'info', event: 'call_click.maintenance', data: { deleted: 1 } }])
  })
})

describe('resolveCallConfig / createCallDependencies', () => {
  const db = createSqliteD1()
  const productionEnv: Env = {
    LEAD_API_MODE: 'production',
    ALLOWED_ORIGINS: 'https://kanalreinigung-zentrale.de',
    CALL_TRACKING_ENABLED: 'true',
    IP_HASH_SALT: 'salt',
    CALL_REPORT_TOKEN: TOKEN,
    CALL_RATE_LIMITER: { limit: async () => ({ success: true }) },
    LEADS_DB: db,
  }

  it('is off by default and says why', () => {
    const config = resolveCallConfig({ LEAD_API_MODE: 'development', ALLOWED_ORIGINS: ORIGIN, LEADS_DB: db })
    expect(config).toEqual({ enabled: false, retentionDays: DEFAULT_CALL_CLICK_RETENTION_DAYS, missing: ['CALL_TRACKING_ENABLED'] })
    expect(createCallDependencies({ LEADS_DB: db }, config)).toBeNull()
  })

  it.each(['false', 'TRUE', '1', 'yes', ''])('stays off for CALL_TRACKING_ENABLED=%j', (value) => {
    expect(resolveCallConfig({ ...productionEnv, CALL_TRACKING_ENABLED: value }).enabled).toBe(false)
  })

  it('is complete in production only with salt, report token, rate limiter, database and origins', () => {
    expect(resolveCallConfig({ ...productionEnv, CALL_TRACKING_ENABLED: ' true ' })).toEqual({
      enabled: true,
      retentionDays: 400,
      missing: [],
    })
    expect(
      resolveCallConfig({
        LEAD_API_MODE: 'production',
        CALL_TRACKING_ENABLED: 'true',
        ALLOWED_ORIGINS: ' , ',
        IP_HASH_SALT: ' ',
        CALL_REPORT_TOKEN: '',
      }).missing,
    ).toEqual(['LEADS_DB', 'ALLOWED_ORIGINS', 'IP_HASH_SALT', 'CALL_REPORT_TOKEN', 'CALL_RATE_LIMITER'])
  })

  it('names ALLOWED_ORIGINS as missing when the variable is not set at all', () => {
    const withoutOrigins: Env = { ...productionEnv }
    delete withoutOrigins.ALLOWED_ORIGINS
    expect(resolveCallConfig(withoutOrigins).missing).toEqual(['ALLOWED_ORIGINS'])
  })

  it('accepts a list of origins with an empty entry', () => {
    expect(resolveCallConfig({ ...productionEnv, ALLOWED_ORIGINS: 'https://kanalreinigung-zentrale.de,' }).missing).toEqual([])
  })

  it('needs no salt, token or limiter binding in development', () => {
    expect(
      resolveCallConfig({ LEAD_API_MODE: 'development', CALL_TRACKING_ENABLED: 'true', ALLOWED_ORIGINS: ORIGIN, LEADS_DB: db }).missing,
    ).toEqual([])
  })

  it.each([
    ['30', 30],
    ['0', DEFAULT_CALL_CLICK_RETENTION_DAYS],
    ['-5', DEFAULT_CALL_CLICK_RETENTION_DAYS],
    ['abc', DEFAULT_CALL_CLICK_RETENTION_DAYS],
  ])('reads CALL_CLICK_RETENTION_DAYS=%j as %i', (value, expected) => {
    expect(resolveCallConfig({ ...productionEnv, CALL_CLICK_RETENTION_DAYS: value }).retentionDays).toBe(expected)
  })

  it('wires the D1 store, the rate limiter binding and the configured salt', async () => {
    const limiter = { calls: [] as string[], limit: async ({ key }: { key: string }) => (limiter.calls.push(key), { success: false }) }
    const env = { ...productionEnv, CALL_RATE_LIMITER: limiter }
    const deps = createCallDependencies(env, resolveCallConfig(env), new MemoryLogger())
    expect(deps).not.toBeNull()
    expect(deps?.store).toBeInstanceOf(D1CallClickStore)
    expect(deps?.ipHashSalt).toBe('salt')
    expect(await deps?.rateLimiter.allow('k')).toBe(false)
    expect(limiter.calls).toEqual(['k'])
  })

  it('falls back to the development salt and allows all clicks without a limiter binding in development', async () => {
    const env: Env = { LEAD_API_MODE: 'development', CALL_TRACKING_ENABLED: 'true', ALLOWED_ORIGINS: ORIGIN, LEADS_DB: db }
    const deps = createCallDependencies(env, resolveCallConfig(env))
    expect(deps?.ipHashSalt).toBe('development-only-salt')
    expect(await deps?.rateLimiter.allow('k')).toBe(true)
  })
})

describe('POST /v1/events/call-click', () => {
  it('counts a click sent as text/plain from an allowed origin and answers 204 with CORS', async () => {
    const app = makeApp()
    const response = await handleRequest(click(VALID), app)
    expect(response.status).toBe(204)
    expect(response.headers.get('access-control-allow-origin')).toBe(ORIGIN)
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(app.calls?.deps.store.rows.size).toBe(1)
  })

  it.each(['application/json', 'Application/JSON ; charset=utf-8', 'text/plain'])('accepts the content type %j', async (contentType) => {
    const response = await handleRequest(click(VALID, { contentType }), makeApp())
    expect(response.status).toBe(204)
  })

  it('answers the preflight only for allowed origins', async () => {
    const allowed = await handleRequest(new Request(CLICK_URL, { method: 'OPTIONS', headers: { origin: ORIGIN } }), makeApp())
    expect(allowed.status).toBe(204)
    expect(allowed.headers.get('access-control-allow-origin')).toBe(ORIGIN)
    const forbidden = await handleRequest(
      new Request(CLICK_URL, { method: 'OPTIONS', headers: { origin: 'https://evil.example' } }),
      makeApp(),
    )
    expect(forbidden.status).toBe(403)
    expect(await forbidden.text()).not.toBe('')
  })

  it('refuses other methods with 405', async () => {
    const response = await handleRequest(new Request(CLICK_URL, { method: 'GET', headers: { origin: ORIGIN } }), makeApp())
    expect(response.status).toBe(405)
    expect(response.headers.get('allow')).toBe('POST, OPTIONS')
    expect(await response.text()).toMatch(/\S/)
  })

  it.each([
    ['without Origin', null],
    ['from another origin', 'https://evil.example'],
  ])('refuses a click %s with 403 and counts nothing', async (_label, origin) => {
    const app = makeApp()
    const response = await handleRequest(click(VALID, { origin }), app)
    expect(response.status).toBe(403)
    expect(await response.text()).toMatch(/\S/)
    expect(app.calls?.deps.store.rows.size).toBe(0)
  })

  it.each([
    ['the counter is not wired', null],
    ['the counter is switched off', { config: { enabled: false, retentionDays: 400, missing: ['CALL_TRACKING_ENABLED'] } }],
    ['the dependencies are missing', { deps: null }],
  ])('answers 503 when %s', async (_label, calls) => {
    const response = await handleRequest(click(VALID), makeApp(calls as Partial<CallApp> | null))
    expect(response.status).toBe(503)
    expect(response.headers.get('access-control-allow-origin')).toBe(ORIGIN)
  })

  it.each([
    ['application/x-www-form-urlencoded'],
    ['multipart/form-data; boundary=x'],
    ['text/plainx'],
    ['text/plainx;charset=utf-8'],
    ['x-text/plain'],
    [null],
  ])('refuses content type %j with 415', async (contentType) => {
    const response = await handleRequest(click(VALID, { contentType }), makeApp())
    expect(response.status).toBe(415)
  })

  it('refuses a body over the limit with 413 and accepts one at the limit', async () => {
    const atLimit = JSON.stringify(VALID).padEnd(CALL_CLICK_LIMITS.maxBodyBytes, ' ')
    expect((await handleRequest(click(null, { raw: atLimit }), makeApp())).status).toBe(204)
    const response = await handleRequest(click(null, { raw: `${atLimit} ` }), makeApp())
    expect(response.status).toBe(413)
  })

  it('answers 400 for a body that is not JSON and 422 for one that breaks the contract', async () => {
    expect((await handleRequest(click(null, { raw: '{"path":' }), makeApp())).status).toBe(400)
    expect((await handleRequest(click({ path: '/', placement: 'nowhere' }), makeApp())).status).toBe(422)
  })

  it('answers 429 with Retry-After once the limit is reached', async () => {
    const app = makeApp()
    if (app.calls) app.calls.deps = makeCallDeps({ rateLimiter: new CountingRateLimiter(1) })
    expect((await handleRequest(click(VALID), app)).status).toBe(204)
    const limited = await handleRequest(click(VALID), app)
    expect(limited.status).toBe(429)
    expect(limited.headers.get('retry-after')).toBe('60')
  })

  it('answers 204 for a bot without counting it', async () => {
    const app = makeApp()
    expect((await handleRequest(click(VALID, { userAgent: 'Googlebot/2.1' }), app)).status).toBe(204)
    expect(app.calls?.deps.store.rows.size).toBe(0)
  })

  it('answers 500 and logs when the store fails, without logging the IP', async () => {
    const app = makeApp()
    if (app.calls) app.calls.deps.store.failWith = new Error('D1 unavailable')
    const response = await handleRequest(click(VALID), app)
    expect(response.status).toBe(500)
    expect((app.logger as MemoryLogger).entries).toEqual([
      { level: 'error', event: 'call_click.internal_error', data: { error: 'D1 unavailable' } },
    ])
    expect((app.logger as MemoryLogger).dump()).not.toContain(IP)
  })

  it('logs non-Error failures as text', async () => {
    const app = makeApp()
    if (app.calls) app.calls.deps.store.increment = () => Promise.reject('broken')
    expect((await handleRequest(click(VALID), app)).status).toBe(500)
    expect((app.logger as MemoryLogger).entries[0]?.data).toEqual({ error: 'broken' })
  })
})

describe('GET /v1/events/call-click/report', () => {
  async function seeded() {
    const app = makeApp()
    await app.calls?.deps.store.increment('2026-12-01', '/', 'header')
    await app.calls?.deps.store.increment('2026-12-01', '/', 'header')
    await app.calls?.deps.store.increment('2026-12-02', '/kontakt/', 'main')
    return app
  }

  it('returns the rows and the total for a valid token and range, without CORS', async () => {
    const response = await handleRequest(report('?from=2026-12-01&to=2026-12-31'), await seeded())
    expect(response.status).toBe(200)
    expect(response.headers.get('access-control-allow-origin')).toBeNull()
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(response.headers.get('content-type')).toContain('application/json')
    expect(await response.json()).toEqual({
      ok: true,
      from: '2026-12-01',
      to: '2026-12-31',
      total: 3,
      rows: [
        { day: '2026-12-01', path: '/', placement: 'header', clicks: 2 },
        { day: '2026-12-02', path: '/kontakt/', placement: 'main', clicks: 1 },
      ],
    })
  })

  it.each([`bearer ${TOKEN}`, `Bearer  ${TOKEN}`, ` Bearer ${TOKEN} `])('accepts %j (scheme in any case, extra spaces)', async (auth) => {
    expect((await handleRequest(report('?from=2026-12-01&to=2026-12-01', auth), await seeded())).status).toBe(200)
  })

  it.each([
    ['no Authorization header', null],
    ['a wrong token', 'Bearer wrong-token'],
    ['a token with the right prefix', `Bearer ${TOKEN.slice(0, -1)}`],
    ['the token plus one character', `Bearer ${TOKEN}x`],
    ['another scheme', `Basic ${TOKEN}`],
    ['an empty bearer', 'Bearer '],
    ['the token followed by more text', `Bearer ${TOKEN} extra`],
    ['a prefix before the scheme', `XBearer ${TOKEN}`],
  ])('refuses %s with 401', async (_label, auth) => {
    const response = await handleRequest(report('?from=2026-12-01&to=2026-12-31', auth), await seeded())
    expect(response.status).toBe(401)
    expect(response.headers.get('www-authenticate')).toBe('Bearer')
    expect(await response.text()).toMatch(/\S/)
  })

  it('answers 400 for an invalid range and names the rule', async () => {
    const response = await handleRequest(report('?from=2026-12-31&to=2026-12-01'), await seeded())
    expect(response.status).toBe(400)
    expect(await response.text()).toMatch(/\S/)
  })

  it('refuses ranges longer than the limit', async () => {
    const response = await handleRequest(report('?from=2025-01-01&to=2026-12-31'), await seeded())
    expect(response.status).toBe(400)
  })

  it('refuses other methods with 405', async () => {
    const response = await handleRequest(report('', null, 'POST'), await seeded())
    expect(response.status).toBe(405)
    expect(response.headers.get('allow')).toBe('GET')
    expect(await response.text()).toMatch(/\S/)
  })

  it.each([
    ['the counter is not wired', null],
    ['no report token is configured', { reportToken: null }],
    ['the counter is switched off', { config: { enabled: false, retentionDays: 400, missing: ['CALL_TRACKING_ENABLED'] } }],
  ])('answers 503 when %s', async (_label, calls) => {
    const response = await handleRequest(report('?from=2026-12-01&to=2026-12-31'), makeApp(calls as Partial<CallApp> | null))
    expect(response.status).toBe(503)
    expect(await response.text()).toMatch(/\S/)
  })
})

describe('worker entry – phone-click counter with D1 (integration)', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('counts clicks in development when switched on and reports them with the token', async () => {
    const db = createSqliteD1()
    const env: Env = {
      LEAD_API_MODE: 'development',
      ALLOWED_ORIGINS: ORIGIN,
      LEADS_DB: db,
      CALL_TRACKING_ENABLED: 'true',
      CALL_REPORT_TOKEN: TOKEN,
    }
    const ctx = { waitUntil: () => undefined }
    expect((await worker.fetch(click(VALID), env, ctx)).status).toBe(204)
    expect((await worker.fetch(click(VALID), env, ctx)).status).toBe(204)
    expect(db.sqlite.prepare('SELECT path, placement, clicks FROM call_clicks_daily').all()).toEqual([
      { path: '/rohrreinigung-fuerth/', placement: 'call-bar', clicks: 2 },
    ])
    const day = berlinDay(new Date())
    const response = await worker.fetch(report(`?from=${day}&to=${day}`), env, ctx)
    expect(await response.json()).toMatchObject({ total: 2 })
  })

  it('refuses clicks (503) and stores nothing while the counter is off – the default', async () => {
    const db = createSqliteD1()
    const env: Env = { LEAD_API_MODE: 'development', ALLOWED_ORIGINS: ORIGIN, LEADS_DB: db }
    expect((await worker.fetch(click(VALID), env, { waitUntil: () => undefined })).status).toBe(503)
    expect(db.sqlite.prepare('SELECT COUNT(*) AS n FROM call_clicks_daily').get()).toEqual({ n: 0 })
  })

  it('refuses the report without a configured token, even in development', async () => {
    const env: Env = {
      LEAD_API_MODE: 'development',
      ALLOWED_ORIGINS: ORIGIN,
      LEADS_DB: createSqliteD1(),
      CALL_TRACKING_ENABLED: 'true',
      CALL_REPORT_TOKEN: '  ',
    }
    expect((await worker.fetch(report('?from=2026-12-01&to=2026-12-01'), env, { waitUntil: () => undefined })).status).toBe(503)
  })

  it('prunes old phone-click rows in the daily job, also while the counter is off', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined)
    const db = createSqliteD1()
    const store = new D1CallClickStore(db)
    await store.increment('2026-11-01', '/', 'header')
    await store.increment('2026-11-29', '/', 'header')
    const pending: Promise<unknown>[] = []
    await worker.scheduled(
      { scheduledTime: NOW.getTime(), cron: '0 3 * * *' },
      { LEAD_API_MODE: 'development', ALLOWED_ORIGINS: ORIGIN, LEADS_DB: db, CALL_CLICK_RETENTION_DAYS: '10' },
      { waitUntil: (p) => pending.push(p) },
    )
    await Promise.all(pending)
    expect(db.sqlite.prepare('SELECT day FROM call_clicks_daily').all()).toEqual([{ day: '2026-11-29' }])
  })

  it('logs a failed prune instead of failing the daily job', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined)
    const errors = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const db = createSqliteD1()
    db.sqlite.exec('DROP TABLE call_clicks_daily')
    const pending: Promise<unknown>[] = []
    await worker.scheduled(
      { scheduledTime: NOW.getTime(), cron: '0 3 * * *' },
      { LEAD_API_MODE: 'development', ALLOWED_ORIGINS: ORIGIN, LEADS_DB: db },
      { waitUntil: (p) => pending.push(p) },
    )
    await expect(Promise.all(pending)).resolves.toBeDefined()
    expect(errors.mock.calls.map(([line]) => (JSON.parse(String(line)) as { event: string }).event)).toContain(
      'call_click.maintenance_failed',
    )
  })
})
