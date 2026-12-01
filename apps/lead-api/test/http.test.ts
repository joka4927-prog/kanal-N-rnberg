import { LEAD_ERROR_MESSAGES, LEAD_FIELD_MESSAGES, LEAD_LIMITS, leadResponseSchema } from '@nsp/contracts'
import { describe, expect, it } from 'vitest'
import { type Env, resolveConfig } from '../src/config'
import { handleRequest, type LeadApp, readBodyLimited } from '../src/http/handler'
import worker from '../src/index'
import { MemoryLogger, makeDeps, validSubmission } from './support/fakes'
import { createSqliteD1 } from './support/sqliteD1'

const ORIGIN = 'http://localhost:4321'
const URL_LEADS = 'https://api.example.test/v1/leads'

function makeApp(overrides: Partial<LeadApp> = {}): LeadApp {
  const deps = makeDeps()
  return {
    config: { mode: 'development', allowedOrigins: [ORIGIN], retentionDays: 180, missing: [] },
    deps,
    logger: deps.logger,
    ...overrides,
  }
}

function post(body: unknown, init: { origin?: string | null; contentType?: string; raw?: string } = {}): Request {
  const headers = new Headers({ 'content-type': init.contentType ?? 'application/json', 'cf-connecting-ip': '198.51.100.4' })
  if (init.origin !== null) headers.set('origin', init.origin ?? ORIGIN)
  return new Request(URL_LEADS, { method: 'POST', headers, body: init.raw ?? JSON.stringify(body) })
}

async function readJson(response: Response) {
  const body = await response.json()
  // Every JSON response of the leads endpoint must match the shared contract.
  expect(leadResponseSchema.safeParse(body).success).toBe(true)
  return body
}

describe('lead API – HTTP adapter', () => {
  it('accepts a valid lead with 201 and CORS + security headers', async () => {
    const response = await handleRequest(post(validSubmission()), makeApp())
    expect(response.status).toBe(201)
    expect(response.headers.get('access-control-allow-origin')).toBe(ORIGIN)
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(response.headers.get('x-content-type-options')).toBe('nosniff')
    expect(await readJson(response)).toEqual({ ok: true, leadId: 'lead-1', status: 'accepted', mode: 'development' })
  })

  it('answers duplicates with 200', async () => {
    const app = makeApp()
    await handleRequest(post(validSubmission()), app)
    const response = await handleRequest(post(validSubmission()), app)
    expect(response.status).toBe(200)
    expect(await readJson(response)).toMatchObject({ status: 'duplicate', leadId: 'lead-1' })
  })

  it('answers the CORS preflight only for allowed origins', async () => {
    const allowed = await handleRequest(new Request(URL_LEADS, { method: 'OPTIONS', headers: { origin: ORIGIN } }), makeApp())
    expect(allowed.status).toBe(204)
    expect(allowed.headers.get('access-control-allow-methods')).toContain('POST')

    const forbidden = await handleRequest(
      new Request(URL_LEADS, { method: 'OPTIONS', headers: { origin: 'https://evil.example' } }),
      makeApp(),
    )
    expect(forbidden.status).toBe(403)
    expect(forbidden.headers.get('access-control-allow-origin')).toBeNull()
  })

  it('rejects foreign and missing origins with 403', async () => {
    for (const origin of ['https://evil.example', null]) {
      const response = await handleRequest(post(validSubmission(), { origin }), makeApp())
      expect(response.status).toBe(403)
      expect(response.headers.get('access-control-allow-origin')).toBeNull()
      expect(await readJson(response)).toMatchObject({ ok: false, error: 'forbidden_origin' })
    }
  })

  it('rejects other content types with 415', async () => {
    const response = await handleRequest(
      post(validSubmission(), { contentType: 'application/x-www-form-urlencoded', raw: 'name=x' }),
      makeApp(),
    )
    expect(response.status).toBe(415)
    expect(await readJson(response)).toMatchObject({ error: 'unsupported_media_type', message: LEAD_ERROR_MESSAGES.unsupported_media_type })
  })

  it('rejects oversized bodies with 413', async () => {
    const response = await handleRequest(
      post(null, { raw: JSON.stringify({ message: 'x'.repeat(LEAD_LIMITS.maxBodyBytes + 10) }) }),
      makeApp(),
    )
    expect(response.status).toBe(413)
    expect(await readJson(response)).toMatchObject({ error: 'payload_too_large' })
  })

  it('returns 400 for malformed JSON', async () => {
    const response = await handleRequest(post(null, { raw: '{"name":' }), makeApp())
    expect(response.status).toBe(400)
    expect(await readJson(response)).toMatchObject({ error: 'validation_failed' })
  })

  it('returns 422 with German field errors for invalid fields', async () => {
    const response = await handleRequest(post(validSubmission({ location: '', service: 'garten' as never })), makeApp())
    expect(response.status).toBe(422)
    const body = await readJson(response)
    expect(body.fieldErrors.location).toEqual([LEAD_FIELD_MESSAGES.location])
    expect(body.fieldErrors.service).toEqual([LEAD_FIELD_MESSAGES.service])
  })

  it('returns 429 with Retry-After when rate-limited', async () => {
    const deps = makeDeps({ rateLimiter: { allow: async () => false } as never })
    const response = await handleRequest(post(validSubmission()), makeApp({ deps, logger: deps.logger }))
    expect(response.status).toBe(429)
    expect(response.headers.get('retry-after')).toBe('60')
  })

  it('returns 503 not_configured when settings are missing', async () => {
    const response = await handleRequest(
      post(validSubmission()),
      makeApp({ config: { mode: 'production', allowedOrigins: [ORIGIN], retentionDays: 180, missing: ['RESEND_API_KEY'] }, deps: null }),
    )
    expect(response.status).toBe(503)
    expect(await readJson(response)).toMatchObject({ error: 'not_configured', message: LEAD_ERROR_MESSAGES.not_configured })
  })

  it('hides internal errors behind a generic 500', async () => {
    const deps = makeDeps()
    deps.store.findIdByDedupeKey = async () => {
      throw new Error('D1_ERROR: database is locked at /secret/path')
    }
    const response = await handleRequest(post(validSubmission()), makeApp({ deps, logger: deps.logger }))
    expect(response.status).toBe(500)
    const body = await readJson(response)
    expect(body).toMatchObject({ error: 'internal_error' })
    expect(JSON.stringify(body)).not.toContain('secret')
  })

  it('serves /health and 404/405 for other routes', async () => {
    const health = await handleRequest(new Request('https://api.example.test/health'), makeApp())
    expect(health.status).toBe(200)
    expect(await health.json()).toEqual({ ok: true, mode: 'development', configured: true })

    expect((await handleRequest(new Request('https://api.example.test/other'), makeApp())).status).toBe(404)
    expect((await handleRequest(new Request(URL_LEADS, { method: 'GET', headers: { origin: ORIGIN } }), makeApp())).status).toBe(405)
  })
})

/** POST to the leads endpoint from the allowed origin with explicit body and extra headers. */
function postRaw(body: BodyInit | null, headers: Record<string, string> = {}): Request {
  return new Request(URL_LEADS, {
    method: 'POST',
    headers: { origin: ORIGIN, 'content-type': 'application/json', 'cf-connecting-ip': '198.51.100.4', ...headers },
    body,
  })
}

/** Request whose body arrives as a stream (like a real upload), optionally in several chunks. */
function streamedRequest(stream: ReadableStream<Uint8Array>): Request {
  const init: RequestInit & { duplex: 'half' } = { method: 'POST', body: stream, duplex: 'half' }
  return new Request(URL_LEADS, init)
}

const SECURITY_HEADERS = {
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'content-security-policy': "default-src 'none'; frame-ancestors 'none'",
}

function expectSecurityHeaders(response: Response) {
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) expect(response.headers.get(name), name).toBe(value)
}

describe('lead API – headers and routing details', () => {
  it('sends JSON with security headers and CORS headers incl. Vary: Origin, but no Retry-After', async () => {
    const response = await handleRequest(post(validSubmission()), makeApp())
    expect(response.headers.get('content-type')).toBe('application/json; charset=utf-8')
    expectSecurityHeaders(response)
    expect(response.headers.get('vary')).toBe('Origin')
    expect(response.headers.get('retry-after')).toBeNull()
  })

  it('answers an allowed preflight with 204 and the full CORS header set', async () => {
    const response = await handleRequest(new Request(URL_LEADS, { method: 'OPTIONS', headers: { origin: ORIGIN } }), makeApp())
    expect(response.status).toBe(204)
    const cors = [...response.headers].filter(([name]) => name.startsWith('access-control-') || name === 'vary')
    expect(Object.fromEntries(cors)).toEqual({
      'access-control-allow-origin': ORIGIN,
      'access-control-allow-methods': 'POST, OPTIONS',
      'access-control-allow-headers': 'content-type',
      'access-control-max-age': '86400',
      vary: 'Origin',
    })
    expectSecurityHeaders(response)
  })

  it('answers plain-text errors with security headers and a reason text', async () => {
    const notFound = await handleRequest(new Request('https://api.example.test/other'), makeApp())
    expect(notFound.status).toBe(404)
    expect(notFound.headers.get('content-type')).toBe('text/plain; charset=utf-8')
    expectSecurityHeaders(notFound)
    expect(await notFound.text()).toBe('Not Found')

    const forbidden = await handleRequest(
      new Request(URL_LEADS, { method: 'OPTIONS', headers: { origin: 'https://evil.example' } }),
      makeApp(),
    )
    expect(await forbidden.text()).toBe('Forbidden')
  })

  it.each(['GET', 'PUT', 'DELETE'])('answers %s on the leads endpoint with 405 and Allow: POST, OPTIONS', async (method) => {
    const response = await handleRequest(new Request(URL_LEADS, { method, headers: { origin: ORIGIN } }), makeApp())
    expect(response.status).toBe(405)
    expect(response.headers.get('allow')).toBe('POST, OPTIONS')
    expect(await response.text()).toBe('Method Not Allowed')
  })

  it('answers anything but GET on /health with 405 and Allow: GET', async () => {
    const response = await handleRequest(new Request('https://api.example.test/health', { method: 'POST' }), makeApp())
    expect(response.status).toBe(405)
    expect(response.headers.get('allow')).toBe('GET')
    expect(await response.text()).toBe('Method Not Allowed')
  })

  it('reports configured: false on /health while settings are missing', async () => {
    const app = makeApp({
      config: { mode: 'production', allowedOrigins: [ORIGIN], retentionDays: 180, missing: ['RESEND_API_KEY'] },
      deps: null,
    })
    const health = await handleRequest(new Request('https://api.example.test/health'), app)
    expect(await health.json()).toEqual({ ok: true, mode: 'production', configured: false })
  })

  it('sends Retry-After only with 429', async () => {
    const invalid = await handleRequest(post(validSubmission({ location: '' })), makeApp())
    const foreign = await handleRequest(post(validSubmission(), { origin: 'https://evil.example' }), makeApp())
    expect([invalid.status, foreign.status]).toEqual([422, 403])
    expect(invalid.headers.get('retry-after')).toBeNull()
    expect(foreign.headers.get('retry-after')).toBeNull()
  })

  it.each(['http://localhost:4321/', 'http://localhost:4321//'])(
    'accepts the allowed origin with trailing slashes (%s)',
    async (origin) => {
      const response = await handleRequest(post(validSubmission(), { origin }), makeApp())
      expect(response.status).toBe(201)
      expect(response.headers.get('access-control-allow-origin')).toBe(ORIGIN)
    },
  )
})

describe('lead API – configuration guard', () => {
  it('refuses leads with 503 and logs the missing settings, even when dependencies exist', async () => {
    const deps = makeDeps()
    const app = makeApp({
      config: { mode: 'production', allowedOrigins: [ORIGIN], retentionDays: 180, missing: ['TURNSTILE_SECRET_KEY'] },
      deps,
      logger: deps.logger,
    })
    const response = await handleRequest(post(validSubmission()), app)

    expect(response.status).toBe(503)
    expect(deps.store.leads.size).toBe(0)
    expect(deps.logger.entries).toEqual([{ level: 'error', event: 'lead.not_configured', data: { missing: ['TURNSTILE_SECRET_KEY'] } }])
  })

  it('refuses leads with 503 when the dependencies could not be created', async () => {
    const response = await handleRequest(post(validSubmission()), makeApp({ deps: null }))
    expect(response.status).toBe(503)
    expect(await readJson(response)).toMatchObject({ error: 'not_configured' })
  })
})

describe('lead API – content type', () => {
  it.each(['application/json', 'application/json;charset=utf-8', 'application/json ; charset=utf-8', 'Application/JSON; charset=UTF-8'])(
    'accepts %j',
    async (contentType) => {
      expect((await handleRequest(post(validSubmission(), { contentType }), makeApp())).status).toBe(201)
    },
  )

  it.each(['text/plain', 'application/jsonp', 'application/json-patch+json; charset=utf-8', 'multipart/related; type=application/json'])(
    'rejects %j with 415',
    async (contentType) => {
      expect((await handleRequest(post(validSubmission(), { contentType }), makeApp())).status).toBe(415)
    },
  )

  it('rejects a request without content type with 415', async () => {
    const request = new Request(URL_LEADS, {
      method: 'POST',
      headers: { origin: ORIGIN },
      body: new TextEncoder().encode(JSON.stringify(validSubmission())),
    })
    expect(request.headers.get('content-type')).toBeNull()
    expect((await handleRequest(request, makeApp())).status).toBe(415)
  })
})

describe('lead API – request body', () => {
  /** A valid submission padded with an ignored field to exactly `bytes` bytes of UTF-8. */
  function paddedBody(bytes: number): string {
    const size = (value: string) => new TextEncoder().encode(value).byteLength
    const padding = 'x'.repeat(bytes - size(JSON.stringify({ ...validSubmission(), padding: '' })))
    const body = JSON.stringify({ ...validSubmission(), padding })
    expect(size(body)).toBe(bytes)
    return body
  }

  it.each([false, true])('accepts a body of exactly the maximum size (Content-Length declared: %s)', async (declared) => {
    const headers: Record<string, string> = declared ? { 'content-length': String(LEAD_LIMITS.maxBodyBytes) } : {}
    const response = await handleRequest(postRaw(paddedBody(LEAD_LIMITS.maxBodyBytes), headers), makeApp())
    expect(response.status).toBe(201)
  })

  it.each([false, true])('rejects one byte more than the maximum with 413 (Content-Length declared: %s)', async (declared) => {
    const headers: Record<string, string> = declared ? { 'content-length': String(LEAD_LIMITS.maxBodyBytes + 1) } : {}
    const response = await handleRequest(postRaw(paddedBody(LEAD_LIMITS.maxBodyBytes + 1), headers), makeApp())
    expect(response.status).toBe(413)
  })

  it('rejects a declared Content-Length above the limit before reading the body', async () => {
    const request = postRaw(JSON.stringify(validSubmission()), { 'content-length': String(LEAD_LIMITS.maxBodyBytes + 1) })
    const response = await handleRequest(request, makeApp())
    expect(response.status).toBe(413)
    expect(request.bodyUsed).toBe(false)
  })

  it('returns 400 for a missing or empty body', async () => {
    for (const body of [null, '']) {
      const response = await handleRequest(postRaw(body), makeApp())
      expect(response.status).toBe(400)
      expect(await readJson(response)).toMatchObject({ error: 'validation_failed' })
    }
  })

  it('reads a request without body as an empty string', async () => {
    expect(await readBodyLimited(new Request(URL_LEADS, { method: 'POST' }), 1024)).toBe('')
  })

  it('reassembles a body that arrives in several chunks, even with a character split between chunks', async () => {
    const bytes = new TextEncoder().encode('{"location":"Fürth"}')
    const split = bytes.indexOf(0xc3) + 1 // between the two UTF-8 bytes of "ü"
    const chunks = [bytes.slice(0, 5), bytes.slice(5, split), bytes.slice(split)]
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        for (const chunk of chunks) controller.enqueue(chunk)
        controller.close()
      },
    })
    expect(await readBodyLimited(streamedRequest(stream), 1024)).toBe('{"location":"Fürth"}')
  })

  it('stops reading and cancels an endless body as soon as it exceeds the limit', async () => {
    let pulls = 0
    let cancelled = false
    const endless = new ReadableStream<Uint8Array>({
      pull(controller) {
        pulls++
        controller.enqueue(new Uint8Array(1024))
      },
      cancel() {
        cancelled = true
      },
    })
    await expect(readBodyLimited(streamedRequest(endless), 4096)).rejects.toThrow()
    expect(cancelled).toBe(true)
    expect(pulls).toBeLessThan(10)
  })
})

describe('lead API – request metadata and internal errors', () => {
  it('passes the client IP (only as salted hash) and the user agent to the service', async () => {
    const deps = makeDeps()
    const request = postRaw(JSON.stringify(validSubmission()), { 'user-agent': 'Mozilla/5.0 (Test)' })
    expect((await handleRequest(request, makeApp({ deps, logger: deps.logger }))).status).toBe(201)

    const stored = deps.store.leads.get('lead-1')
    expect(stored?.userAgent).toBe('Mozilla/5.0 (Test)')
    expect(stored?.ipHash).toMatch(/^[0-9a-f]{64}$/)
    expect(deps.rateLimiter.keys).toEqual([stored?.ipHash])
  })

  it('rate-limits under "unknown-ip" when Cloudflare sent no client IP', async () => {
    const deps = makeDeps()
    const request = new Request(URL_LEADS, {
      method: 'POST',
      headers: { origin: ORIGIN, 'content-type': 'application/json' },
      body: JSON.stringify(validSubmission()),
    })
    await handleRequest(request, makeApp({ deps, logger: deps.logger }))
    expect(deps.rateLimiter.keys).toEqual(['unknown-ip'])
    expect(deps.store.leads.get('lead-1')?.ipHash).toBeNull()
  })

  it('logs the internal error detail for operators while the client gets a generic 500', async () => {
    const deps = makeDeps()
    deps.store.findIdByDedupeKey = async () => {
      throw new Error('D1_ERROR: database is locked')
    }
    const response = await handleRequest(post(validSubmission()), makeApp({ deps, logger: deps.logger }))
    expect(response.status).toBe(500)
    expect(deps.logger.entries).toContainEqual({
      level: 'error',
      event: 'lead.internal_error',
      data: { error: 'D1_ERROR: database is locked' },
    })
  })
})

describe('lead API – configuration', () => {
  it('treats unknown modes as production and lists missing production settings', () => {
    const config = resolveConfig({ LEAD_API_MODE: 'prod', ALLOWED_ORIGINS: ORIGIN, LEADS_DB: createSqliteD1() })
    expect(config.mode).toBe('production')
    expect(config.missing).toEqual(
      expect.arrayContaining([
        'TURNSTILE_SECRET_KEY',
        'LEAD_NOTIFY_TO',
        'LEAD_MAIL_FROM',
        'RESEND_API_KEY',
        'IP_HASH_SALT',
        'LEAD_RATE_LIMITER',
      ]),
    )
  })

  it('development mode needs only the database and allowed origins', () => {
    expect(resolveConfig({ LEAD_API_MODE: 'development', ALLOWED_ORIGINS: `${ORIGIN}/`, LEADS_DB: createSqliteD1() })).toEqual({
      mode: 'development',
      allowedOrigins: [ORIGIN],
      retentionDays: 180,
      missing: [],
    })
    expect(resolveConfig({ LEAD_API_MODE: 'development' }).missing).toEqual(['LEADS_DB', 'ALLOWED_ORIGINS'])
  })
})

describe('lead API – worker entry with D1 (integration)', () => {
  it('stores a development lead in D1 and reports development mode', async () => {
    const db = createSqliteD1()
    const env: Env = { LEAD_API_MODE: 'development', ALLOWED_ORIGINS: ORIGIN, LEADS_DB: db }
    const response = await worker.fetch(post(validSubmission()), env, { waitUntil: () => undefined })

    expect(response.status).toBe(201)
    const body = await readJson(response)
    expect(body).toMatchObject({ ok: true, status: 'accepted', mode: 'development' })
    const row = db.sqlite.prepare('SELECT name, notification_status FROM leads WHERE id = ?').get(body.leadId)
    expect(row).toEqual({ name: 'Erika Mustermann', notification_status: 'sent' })
  })

  it('refuses leads in production mode while secrets are missing', async () => {
    const env: Env = { LEAD_API_MODE: 'production', ALLOWED_ORIGINS: ORIGIN, LEADS_DB: createSqliteD1() }
    const logger = new MemoryLogger()
    const config = resolveConfig(env)
    const response = await handleRequest(post(validSubmission()), { config, deps: null, logger })
    expect(response.status).toBe(503)
    expect(logger.entries[0]?.event).toBe('lead.not_configured')
  })
})
