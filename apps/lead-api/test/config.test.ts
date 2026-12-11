import { afterEach, describe, expect, it, vi } from 'vitest'
import type { RateLimitBindingLike } from '../src/adapters/bindings'
import { type FetchLike, LogNotifier, ResendNotifier } from '../src/adapters/notifiers'
import { AllowAllRateLimiter, BindingRateLimiter, TurnstileVerifier } from '../src/adapters/runtime'
import type { NewLead } from '../src/application/ports'
import { DEFAULT_RETENTION_DAYS, type Env, type LeadApiConfig, createDependencies, resolveConfig, resolveMode } from '../src/config'
import { MemoryLogger } from './support/fakes'
import { createSqliteD1 } from './support/sqliteD1'

const ORIGIN = 'https://www.example.de'

function recordingBinding(success = true) {
  const keys: string[] = []
  const binding: RateLimitBindingLike = {
    limit: async ({ key }) => {
      keys.push(key)
      return { success }
    },
  }
  return { keys, binding }
}

function productionEnv(overrides: Partial<Env> = {}): Env {
  return {
    LEAD_API_MODE: 'production',
    ALLOWED_ORIGINS: ORIGIN,
    TURNSTILE_SECRET_KEY: 'ts-secret',
    LEAD_NOTIFY_TO: ' buero@example.de , notdienst@example.de ,',
    LEAD_MAIL_FROM: 'Website <anfrage@example.de>',
    RESEND_API_KEY: 're_live',
    IP_HASH_SALT: 'prod-salt',
    LEADS_DB: createSqliteD1(),
    LEAD_RATE_LIMITER: recordingBinding().binding,
    ...overrides,
  }
}

const lead: NewLead = {
  id: 'lead-7',
  createdAt: '2026-11-30T10:00:00.000Z',
  dedupeKey: 'k',
  name: 'Max Muster',
  phone: '0911 98765',
  email: '',
  location: 'Erlangen',
  service: 'rohrreinigung',
  message: '',
  pageUrl: null,
  ipHash: null,
  userAgent: null,
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('resolveMode', () => {
  it.each(['development', ' development', 'development\n'])('treats %j as development', (value) => {
    expect(resolveMode(value)).toBe('development')
  })

  it.each([undefined, '', 'production', 'dev', 'Development'])('treats %j as production (fail closed)', (value) => {
    expect(resolveMode(value)).toBe('production')
  })
})

describe('resolveConfig', () => {
  it('trims allowed origins, strips trailing slashes and drops empty entries', () => {
    const config = resolveConfig({ ...productionEnv(), ALLOWED_ORIGINS: ' https://www.example.de/ ,, https://example.de// , ' })
    expect(config.allowedOrigins).toEqual(['https://www.example.de', 'https://example.de'])
  })

  it.each([
    ['30', 30],
    [' 45 ', 45],
    ['1', 1],
  ])('uses LEAD_RETENTION_DAYS=%j as %i days', (value, days) => {
    expect(resolveConfig({ ...productionEnv(), LEAD_RETENTION_DAYS: value }).retentionDays).toBe(days)
  })

  it.each([undefined, '', '0', '-5', 'abc', '9'.repeat(400)])('falls back to the default retention for LEAD_RETENTION_DAYS=%j', (value) => {
    expect(resolveConfig({ ...productionEnv(), LEAD_RETENTION_DAYS: value }).retentionDays).toBe(DEFAULT_RETENTION_DAYS)
  })

  it('reports nothing missing for a complete production configuration', () => {
    expect(resolveConfig(productionEnv())).toEqual({ mode: 'production', allowedOrigins: [ORIGIN], retentionDays: 180, missing: [] })
  })

  it('counts whitespace-only production secrets and a missing rate limiter as missing', () => {
    const config = resolveConfig(productionEnv({ RESEND_API_KEY: '   ', IP_HASH_SALT: '', LEAD_RATE_LIMITER: undefined }))
    expect(config.missing).toEqual(['RESEND_API_KEY', 'IP_HASH_SALT', 'LEAD_RATE_LIMITER'])
  })
})

describe('createDependencies', () => {
  it('returns null while settings are missing, even with a database binding', () => {
    const env = productionEnv({ RESEND_API_KEY: undefined })
    expect(createDependencies(env, resolveConfig(env), new MemoryLogger())).toBeNull()
  })

  it('returns null without a database binding, even if the passed config claims to be complete', () => {
    const complete: LeadApiConfig = { mode: 'development', allowedOrigins: [ORIGIN], retentionDays: 180, missing: [] }
    expect(createDependencies({ LEAD_API_MODE: 'development', ALLOWED_ORIGINS: ORIGIN }, complete, new MemoryLogger())).toBeNull()
  })

  it('wires Resend, Turnstile and the rate-limit binding with the configured settings in production', async () => {
    const rateLimit = recordingBinding(false)
    const env = productionEnv({ LEAD_RATE_LIMITER: rateLimit.binding })
    const deps = createDependencies(env, resolveConfig(env), new MemoryLogger())

    expect(deps?.mode).toBe('production')
    expect(deps?.notifier).toBeInstanceOf(ResendNotifier)
    expect(deps?.botVerifier).toBeInstanceOf(TurnstileVerifier)
    expect(deps?.rateLimiter).toBeInstanceOf(BindingRateLimiter)
    expect(deps?.ipHashSalt).toBe('prod-salt')

    const fetchMock = vi.fn<FetchLike>(async (url) =>
      url.includes('turnstile') ? Response.json({ success: true }) : Response.json({ id: 'email-1' }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await deps?.notifier?.notify(lead)
    const [mailUrl, mailInit] = fetchMock.mock.calls[0] ?? []
    expect(mailUrl).toBe('https://api.resend.com/emails')
    expect((mailInit?.headers as Record<string, string>).authorization).toBe('Bearer re_live')
    expect(JSON.parse(String(mailInit?.body))).toMatchObject({
      from: `"${lead.name}" <anfrage@example.de>`, // customer's name at the configured address
      to: ['buero@example.de', 'notdienst@example.de'],
    })

    expect(await deps?.botVerifier?.verify('token', null, 'idem')).toBe(true)
    expect(JSON.parse(String(fetchMock.mock.calls[1]?.[1]?.body))).toMatchObject({ secret: 'ts-secret', response: 'token' })

    expect(await deps?.rateLimiter.allow('hash-1')).toBe(false)
    expect(rateLimit.keys).toEqual(['hash-1'])
  })

  it('logs instead of e-mailing and skips Turnstile in development', async () => {
    const logger = new MemoryLogger()
    const env: Env = { LEAD_API_MODE: 'development', ALLOWED_ORIGINS: ORIGIN, LEADS_DB: createSqliteD1() }
    const deps = createDependencies(env, resolveConfig(env), logger)

    expect(deps?.mode).toBe('development')
    expect(deps?.notifier).toBeInstanceOf(LogNotifier)
    expect(deps?.botVerifier).toBeNull()
    await deps?.notifier?.notify(lead)
    expect(logger.entries).toEqual([
      { level: 'info', event: 'lead.notification.development', data: { leadId: 'lead-7', service: 'rohrreinigung' } },
    ])
  })

  it('allows every request in development without a rate-limit binding, but uses the binding when present', async () => {
    const base: Env = { LEAD_API_MODE: 'development', ALLOWED_ORIGINS: ORIGIN, LEADS_DB: createSqliteD1() }
    const withoutBinding = createDependencies(base, resolveConfig(base), new MemoryLogger())
    expect(withoutBinding?.rateLimiter).toBeInstanceOf(AllowAllRateLimiter)
    expect(await withoutBinding?.rateLimiter.allow('any')).toBe(true)

    const rateLimit = recordingBinding(false)
    const env = { ...base, LEAD_RATE_LIMITER: rateLimit.binding }
    const withBinding = createDependencies(env, resolveConfig(env), new MemoryLogger())
    expect(await withBinding?.rateLimiter.allow('hash-2')).toBe(false)
    expect(rateLimit.keys).toEqual(['hash-2'])
  })

  it('uses a configured IP hash salt, otherwise a non-empty development salt', () => {
    const base: Env = { LEAD_API_MODE: 'development', ALLOWED_ORIGINS: ORIGIN, LEADS_DB: createSqliteD1() }
    const configured = { ...base, IP_HASH_SALT: 'dev-salt' }
    expect(createDependencies(configured, resolveConfig(configured), new MemoryLogger())?.ipHashSalt).toBe('dev-salt')

    for (const salt of [undefined, '  ']) {
      const env = { ...base, IP_HASH_SALT: salt }
      const fallback = createDependencies(env, resolveConfig(env), new MemoryLogger())?.ipHashSalt
      expect(fallback).toMatch(/\S/)
      expect(fallback).not.toBe(salt)
    }
  })
})
