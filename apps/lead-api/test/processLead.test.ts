import { LEAD_FIELD_MESSAGES, LEAD_LIMITS, leadSubmissionSchema } from '@nsp/contracts'
import { describe, expect, it } from 'vitest'
import { computeDedupeKey, processLead } from '../src/application/processLead'
import { NOW, RecordingNotifier, StubBotVerifier, CountingRateLimiter, makeDeps, validSubmission } from './support/fakes'

const ctx = { ip: '203.0.113.7', userAgent: 'Mozilla/5.0 (Test)' }

describe('processLead – happy path', () => {
  it('stores the lead, notifies and reports it as accepted', async () => {
    const deps = makeDeps()
    const result = await processLead(validSubmission(), deps, ctx)

    expect(result).toEqual({ ok: true, leadId: 'lead-1', status: 'accepted' })
    const stored = deps.store.leads.get('lead-1')
    expect(stored).toMatchObject({
      name: 'Erika Mustermann',
      phone: '0911 123456',
      location: '90762 Fürth',
      service: 'abflussreinigung',
      createdAt: NOW.toISOString(),
      notificationStatus: 'sent',
      notificationAttempts: 1,
    })
    expect(deps.notifier?.sent.map((l) => l.id)).toEqual(['lead-1'])
  })

  it('never stores the raw IP address, only a salted hash', async () => {
    const deps = makeDeps()
    await processLead(validSubmission(), deps, ctx)
    const stored = deps.store.leads.get('lead-1')!
    expect(stored.ipHash).toMatch(/^[0-9a-f]{64}$/)
    expect(JSON.stringify(stored)).not.toContain('203.0.113.7')
  })

  it('truncates very long user agents', async () => {
    const deps = makeDeps()
    await processLead(validSubmission(), deps, { ip: null, userAgent: 'x'.repeat(1000) })
    expect(deps.store.leads.get('lead-1')!.userAgent).toHaveLength(300)
  })

  it('does not write personal data to the logs', async () => {
    const deps = makeDeps()
    await processLead(validSubmission(), deps, ctx)
    const logs = deps.logger.dump()
    for (const secret of ['Erika', '0911 123456', 'erika@example.org', 'Küchenabfluss', '203.0.113.7']) expect(logs).not.toContain(secret)
  })
})

describe('processLead – validation', () => {
  it('returns German field errors for invalid input and stores nothing', async () => {
    const deps = makeDeps()
    const result = await processLead(validSubmission({ name: 'E', phone: 'abc', privacyAccepted: false as never }), deps, ctx)

    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.error).toBe('validation_failed')
    expect(result.fieldErrors?.name).toEqual([LEAD_FIELD_MESSAGES.name])
    expect(result.fieldErrors?.phone).toEqual([LEAD_FIELD_MESSAGES.phone])
    expect(result.fieldErrors?.privacyAccepted).toEqual([LEAD_FIELD_MESSAGES.privacyAccepted])
    expect(deps.store.leads.size).toBe(0)
  })

  it('rejects non-object payloads as validation errors', async () => {
    const result = await processLead('just a string', makeDeps(), ctx)
    expect(result).toMatchObject({ ok: false, error: 'validation_failed' })
  })
})

describe('processLead – abuse protection', () => {
  it('rejects a filled honeypot without storing or pretending success', async () => {
    const deps = makeDeps()
    const result = await processLead(validSubmission({ website: 'https://spam.example' }), deps, ctx)
    expect(result).toEqual({ ok: false, error: 'bot_check_failed' })
    expect(deps.store.leads.size).toBe(0)
  })

  it('rejects forms submitted faster than the minimum fill time', async () => {
    const deps = makeDeps()
    const result = await processLead(validSubmission({ startedAt: NOW.getTime() - 1_000 }), deps, ctx)
    expect(result).toEqual({ ok: false, error: 'bot_check_failed' })
  })

  it('ignores a start time in the future (client clock ahead) instead of blocking', async () => {
    const result = await processLead(validSubmission({ startedAt: NOW.getTime() + 60_000 }), makeDeps(), ctx)
    expect(result).toMatchObject({ ok: true, status: 'accepted' })
  })

  it('rate-limits by hashed IP', async () => {
    const rateLimiter = new CountingRateLimiter(1)
    const deps = makeDeps({ rateLimiter })
    await processLead(validSubmission({ message: 'erste Anfrage' }), deps, ctx)
    const second = await processLead(validSubmission({ message: 'zweite Anfrage' }), deps, ctx)

    expect(second).toEqual({ ok: false, error: 'rate_limited' })
    expect(rateLimiter.keys[0]).toMatch(/^[0-9a-f]{64}$/)
    expect(deps.store.leads.size).toBe(1)
  })

  it('requires a valid Turnstile token in production mode', async () => {
    const missingToken = await processLead(validSubmission(), makeDeps({ mode: 'production', botVerifier: new StubBotVerifier(true) }), ctx)
    expect(missingToken).toEqual({ ok: false, error: 'bot_check_failed' })

    const failing = new StubBotVerifier(false)
    const rejected = await processLead(
      validSubmission({ turnstileToken: 'token' }),
      makeDeps({ mode: 'production', botVerifier: failing }),
      ctx,
    )
    expect(rejected).toEqual({ ok: false, error: 'bot_check_failed' })
    expect(failing.calls).toEqual([{ token: 'token', remoteIp: '203.0.113.7' }])

    const passing = await processLead(
      validSubmission({ turnstileToken: 'token' }),
      makeDeps({ mode: 'production', botVerifier: new StubBotVerifier(true) }),
      ctx,
    )
    expect(passing).toMatchObject({ ok: true, status: 'accepted' })
  })

  it('does not call Turnstile in development mode', async () => {
    const verifier = new StubBotVerifier(false)
    const result = await processLead(validSubmission(), makeDeps({ botVerifier: verifier }), ctx)
    expect(result).toMatchObject({ ok: true })
    expect(verifier.calls).toHaveLength(0)
  })
})

describe('processLead – deduplication', () => {
  it('returns the same lead id for a repeated idempotency key', async () => {
    const deps = makeDeps()
    const key = '3f1d2c4b-5a6e-4f70-8a9b-0c1d2e3f4a5b'
    const first = await processLead(validSubmission({ idempotencyKey: key }), deps, ctx)
    const second = await processLead(validSubmission({ idempotencyKey: key, message: 'geänderter Text' }), deps, ctx)

    expect(first).toEqual({ ok: true, leadId: 'lead-1', status: 'accepted' })
    expect(second).toEqual({ ok: true, leadId: 'lead-1', status: 'duplicate' })
    expect(deps.store.leads.size).toBe(1)
    expect(deps.notifier?.sent).toHaveLength(1)
  })

  it('deduplicates identical content on the same day without a key', async () => {
    const deps = makeDeps()
    await processLead(validSubmission({ phone: '0911 123456' }), deps, ctx)
    const repeated = await processLead(validSubmission({ phone: '0911/123-456' }), deps, ctx)
    expect(repeated).toEqual({ ok: true, leadId: 'lead-1', status: 'duplicate' })
  })

  it('treats a different service as a new inquiry', async () => {
    const deps = makeDeps()
    await processLead(validSubmission(), deps, ctx)
    const other = await processLead(validSubmission({ service: 'kanalinspektion' }), deps, ctx)
    expect(other).toMatchObject({ ok: true, status: 'accepted' })
    expect(deps.store.leads.size).toBe(2)
  })
})

describe('processLead – notification failures and configuration', () => {
  it('keeps the lead and still accepts it when the notification fails', async () => {
    const notifier = new RecordingNotifier()
    notifier.failWith = new Error('Resend responded with HTTP 500')
    const deps = makeDeps({ notifier })
    const result = await processLead(validSubmission(), deps, ctx)

    expect(result).toEqual({ ok: true, leadId: 'lead-1', status: 'accepted' })
    expect(deps.store.leads.get('lead-1')).toMatchObject({
      notificationStatus: 'notification_failed',
      notificationAttempts: 1,
      lastError: 'Resend responded with HTTP 500',
    })
    expect(deps.logger.entries.some((e) => e.level === 'error' && e.event === 'lead.notification_failed')).toBe(true)
  })

  it('fails closed in production without notifier or bot verifier', async () => {
    const withoutNotifier = makeDeps({ mode: 'production', notifier: null, botVerifier: new StubBotVerifier(true) })
    expect(await processLead(validSubmission({ turnstileToken: 't' }), withoutNotifier, ctx)).toEqual({
      ok: false,
      error: 'not_configured',
    })
    expect(withoutNotifier.store.leads.size).toBe(0)

    const withoutVerifier = makeDeps({ mode: 'production', botVerifier: null })
    expect(await processLead(validSubmission({ turnstileToken: 't' }), withoutVerifier, ctx)).toEqual({
      ok: false,
      error: 'not_configured',
    })
  })

  it('logs why production refuses leads without notifier or bot verifier', async () => {
    const deps = makeDeps({ mode: 'production', notifier: null, botVerifier: new StubBotVerifier(true) })
    await processLead(validSubmission({ turnstileToken: 't' }), deps, ctx)
    expect(deps.logger.entries).toEqual([{ level: 'error', event: 'lead.not_configured', data: { reason: expect.stringMatching(/\S/) } }])
  })
})

describe('processLead – payload shapes and optional fields', () => {
  it.each([null, undefined, 42, true, ['name'], 'just a string'])(
    'rejects the payload %j as a validation error without crashing',
    async (raw) => {
      const deps = makeDeps()
      expect(await processLead(raw, deps, ctx)).toMatchObject({ ok: false, error: 'validation_failed' })
      expect(deps.store.leads.size).toBe(0)
    },
  )

  it('treats missing and empty optional fields alike', async () => {
    const { email: _email, message: _message, ...requiredOnly } = validSubmission()
    const missing = makeDeps()
    const empty = makeDeps()

    expect(await processLead(requiredOnly, missing, ctx)).toMatchObject({ ok: true, status: 'accepted' })
    expect(await processLead(validSubmission({ email: '', message: '' }), empty, ctx)).toMatchObject({ ok: true, status: 'accepted' })
    for (const deps of [missing, empty]) expect(deps.store.leads.get('lead-1')).toMatchObject({ email: '', message: '', pageUrl: null })
  })

  it('stores the page the form was sent from', async () => {
    const deps = makeDeps()
    await processLead(validSubmission({ pageUrl: 'https://www.example.de/rohrreinigung-fuerth/' }), deps, ctx)
    expect(deps.store.leads.get('lead-1')?.pageUrl).toBe('https://www.example.de/rohrreinigung-fuerth/')
  })
})

describe('processLead – honeypot', () => {
  it.each([undefined, '', '   '])('accepts the lead when the honeypot is %j', async (website) => {
    expect(await processLead(validSubmission({ website }), makeDeps(), ctx)).toMatchObject({ ok: true, status: 'accepted' })
  })

  it.each([1, true, ['x'], { url: 'x' }])('treats the non-string honeypot value %j as a bot and logs the reason', async (website) => {
    const deps = makeDeps()
    expect(await processLead({ ...validSubmission(), website }, deps, ctx)).toEqual({ ok: false, error: 'bot_check_failed' })
    expect(deps.logger.entries).toEqual([{ level: 'info', event: 'lead.rejected', data: { reason: 'honeypot' } }])
    expect(deps.store.leads.size).toBe(0)
  })

  it('treats a null honeypot not as a bot but as invalid input', async () => {
    expect(await processLead({ ...validSubmission(), website: null }, makeDeps(), ctx)).toMatchObject({
      ok: false,
      error: 'validation_failed',
    })
  })
})

describe('processLead – fill time boundaries', () => {
  it('rejects submissions 0 ms and (minimum − 1) ms after the form became interactive and logs the elapsed time', async () => {
    for (const elapsed of [0, LEAD_LIMITS.minFillTimeMs - 1]) {
      const deps = makeDeps()
      expect(await processLead(validSubmission({ startedAt: NOW.getTime() - elapsed }), deps, ctx)).toEqual({
        ok: false,
        error: 'bot_check_failed',
      })
      expect(deps.logger.entries).toEqual([{ level: 'info', event: 'lead.rejected', data: { reason: 'fill_time', elapsedMs: elapsed } }])
      expect(deps.store.leads.size).toBe(0)
    }
  })

  it('accepts a submission exactly at the minimum fill time', async () => {
    const result = await processLead(validSubmission({ startedAt: NOW.getTime() - LEAD_LIMITS.minFillTimeMs }), makeDeps(), ctx)
    expect(result).toMatchObject({ ok: true, status: 'accepted' })
  })

  it('accepts a submission without a start time (no timing signal)', async () => {
    expect(await processLead(validSubmission({ startedAt: undefined }), makeDeps(), ctx)).toMatchObject({ ok: true, status: 'accepted' })
  })
})

describe('processLead – rate-limit key', () => {
  it('uses "unknown-ip" when the client IP is unknown and stores no IP hash', async () => {
    const deps = makeDeps()
    await processLead(validSubmission(), deps, { ip: null, userAgent: null })
    expect(deps.rateLimiter.keys).toEqual(['unknown-ip'])
    expect(deps.store.leads.get('lead-1')).toMatchObject({ ipHash: null, userAgent: null })
  })

  it('derives the key from salt and IP, so different IPs and salts never share a key', async () => {
    const keyFor = async (ip: string, ipHashSalt: string) => {
      const deps = makeDeps({ ipHashSalt })
      await processLead(validSubmission(), deps, { ip, userAgent: null })
      expect(deps.store.leads.get('lead-1')?.ipHash).toBe(deps.rateLimiter.keys[0])
      return deps.rateLimiter.keys[0]
    }
    const base = await keyFor('203.0.113.7', 'salt-a')
    expect(await keyFor('203.0.113.7', 'salt-a')).toBe(base)
    expect(await keyFor('203.0.113.8', 'salt-a')).not.toBe(base)
    expect(await keyFor('203.0.113.7', 'salt-b')).not.toBe(base)
  })

  it('logs the rate-limit rejection', async () => {
    const deps = makeDeps({ rateLimiter: new CountingRateLimiter(0) })
    expect(await processLead(validSubmission(), deps, ctx)).toEqual({ ok: false, error: 'rate_limited' })
    expect(deps.logger.entries).toEqual([{ level: 'info', event: 'lead.rejected', data: { reason: 'rate_limited' } }])
  })
})

describe('processLead – Turnstile token handling (production)', () => {
  const production = (botVerifier: StubBotVerifier) => makeDeps({ mode: 'production', botVerifier })

  it('trims the token before verifying it together with the client IP', async () => {
    const verifier = new StubBotVerifier(true)
    expect(await processLead(validSubmission({ turnstileToken: '  token-1 \n' }), production(verifier), ctx)).toMatchObject({ ok: true })
    expect(verifier.calls).toEqual([{ token: 'token-1', remoteIp: '203.0.113.7' }])
  })

  it('treats a whitespace-only token as missing without asking Turnstile', async () => {
    const verifier = new StubBotVerifier(true)
    const deps = production(verifier)
    expect(await processLead(validSubmission({ turnstileToken: '   ' }), deps, ctx)).toEqual({ ok: false, error: 'bot_check_failed' })
    expect(verifier.calls).toHaveLength(0)
    expect(deps.logger.entries).toEqual([{ level: 'info', event: 'lead.rejected', data: { reason: 'turnstile_missing' } }])
  })

  it('logs a failed verification separately from a missing token', async () => {
    const deps = production(new StubBotVerifier(false))
    await processLead(validSubmission({ turnstileToken: 'token' }), deps, ctx)
    expect(deps.logger.entries).toEqual([{ level: 'info', event: 'lead.rejected', data: { reason: 'turnstile_failed' } }])
    expect(deps.store.leads.size).toBe(0)
  })
})

describe('processLead – dedupe key normalisation', () => {
  const KEY = '3f1d2c4b-5a6e-4f70-8a9b-0c1d2e3f4a5b'

  it('treats idempotency keys case-insensitively', async () => {
    const deps = makeDeps()
    await processLead(validSubmission({ idempotencyKey: KEY }), deps, ctx)
    expect(await processLead(validSubmission({ idempotencyKey: KEY.toUpperCase() }), deps, ctx)).toEqual({
      ok: true,
      leadId: 'lead-1',
      status: 'duplicate',
    })
  })

  it('keeps different idempotency keys apart even with identical content', async () => {
    const deps = makeDeps()
    await processLead(validSubmission({ idempotencyKey: KEY }), deps, ctx)
    const second = await processLead(validSubmission({ idempotencyKey: '9a8b7c6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d' }), deps, ctx)
    expect(second).toEqual({ ok: true, leadId: 'lead-2', status: 'accepted' })
  })

  it('ignores case and whitespace differences in the message', async () => {
    const deps = makeDeps()
    await processLead(validSubmission({ message: 'Der Küchenabfluss läuft nicht ab.' }), deps, ctx)
    const repeated = await processLead(validSubmission({ message: '  der KÜCHENABFLUSS  läuft\nnicht ab. ' }), deps, ctx)
    expect(repeated).toEqual({ ok: true, leadId: 'lead-1', status: 'duplicate' })
  })

  it('treats a different message of the same shape as a new inquiry', async () => {
    const deps = makeDeps()
    await processLead(validSubmission({ message: 'Keller nass' }), deps, ctx)
    expect(await processLead(validSubmission({ message: 'Spüle voll' }), deps, ctx)).toEqual({
      ok: true,
      leadId: 'lead-2',
      status: 'accepted',
    })
  })

  it('deduplicates the same content within one UTC day but not across midnight UTC', async () => {
    let current = NOW // 10:00 UTC
    const deps = makeDeps({ clock: { now: () => current } })
    await processLead(validSubmission(), deps, ctx)

    current = new Date('2026-11-30T23:59:59.999Z')
    expect(await processLead(validSubmission(), deps, ctx)).toEqual({ ok: true, leadId: 'lead-1', status: 'duplicate' })
    current = new Date('2026-12-01T00:00:00.000Z')
    expect(await processLead(validSubmission(), deps, ctx)).toEqual({ ok: true, leadId: 'lead-2', status: 'accepted' })
  })

  it('builds stable key material (stored as dedupe_key): digits-only phone, service, normalised message, UTC day', async () => {
    const identity = { hasher: { sha256: async (input: string) => input } }
    const parsed = leadSubmissionSchema.parse(validSubmission({ phone: '+49 (911) 123-456' }))
    const submission = { ...parsed, message: '  Rohr  VERSTOPFT\n\tim Keller ' }

    expect(await computeDedupeKey(submission, new Date('2026-11-30T23:59:59.999Z'), identity)).toBe(
      'content:49911123456|abflussreinigung|rohr verstopft im keller|2026-11-30',
    )
    expect(await computeDedupeKey({ ...submission, idempotencyKey: KEY.toUpperCase() }, NOW, identity)).toBe(`idem:${KEY}`)
  })
})

describe('processLead – duplicates and storage', () => {
  it('answers a known duplicate from the lookup without another insert or notification', async () => {
    const deps = makeDeps()
    await processLead(validSubmission(), deps, ctx)
    const insert = deps.store.insert.bind(deps.store)
    let inserts = 0
    deps.store.insert = async (lead) => {
      inserts++
      return insert(lead)
    }

    expect(await processLead(validSubmission(), deps, ctx)).toEqual({ ok: true, leadId: 'lead-1', status: 'duplicate' })
    expect(inserts).toBe(0)
    expect(deps.notifier?.sent).toHaveLength(1)
    expect(deps.logger.entries.at(-1)).toEqual({ level: 'info', event: 'lead.duplicate', data: { leadId: 'lead-1' } })
  })

  it('reports a concurrent insert of the same inquiry (race) as duplicate without notifying', async () => {
    const deps = makeDeps()
    deps.store.insert = async () => ({ inserted: false, existingId: 'lead-0' })

    expect(await processLead(validSubmission(), deps, ctx)).toEqual({ ok: true, leadId: 'lead-0', status: 'duplicate' })
    expect(deps.notifier?.sent).toHaveLength(0)
    expect(deps.logger.entries).toEqual([{ level: 'info', event: 'lead.duplicate', data: { leadId: 'lead-0', race: true } }])
  })

  it('logs a stored lead with id, service and mode only', async () => {
    const deps = makeDeps()
    await processLead(validSubmission(), deps, ctx)
    expect(deps.logger.entries).toEqual([
      { level: 'info', event: 'lead.stored', data: { leadId: 'lead-1', service: 'abflussreinigung', mode: 'development' } },
    ])
  })
})

describe('processLead – notification outcomes', () => {
  it('keeps the lead pending when no notifier is configured (development)', async () => {
    const deps = makeDeps({ notifier: null })
    expect(await processLead(validSubmission(), deps, ctx)).toEqual({ ok: true, leadId: 'lead-1', status: 'accepted' })
    expect(deps.store.leads.get('lead-1')).toMatchObject({ notificationStatus: 'pending', notificationAttempts: 0, lastError: null })
    expect(deps.logger.entries.filter((e) => e.level === 'error')).toEqual([])
  })

  it('logs the full notification error but stores at most 500 characters of it', async () => {
    const notifier = new RecordingNotifier()
    notifier.failWith = new Error('x'.repeat(600))
    const deps = makeDeps({ notifier })
    await processLead(validSubmission(), deps, ctx)

    expect(deps.store.leads.get('lead-1')?.lastError).toBe('x'.repeat(500))
    expect(deps.logger.entries).toContainEqual({
      level: 'error',
      event: 'lead.notification_failed',
      data: { leadId: 'lead-1', error: 'x'.repeat(600) },
    })
  })

  it('still accepts the lead and leaves it pending for the retry job when recording the failure fails too', async () => {
    const notifier = new RecordingNotifier()
    notifier.failWith = new Error('Resend responded with HTTP 500')
    const deps = makeDeps({ notifier })
    deps.store.recordNotification = async () => {
      throw new Error('D1_ERROR: database is locked')
    }

    expect(await processLead(validSubmission(), deps, ctx)).toEqual({ ok: true, leadId: 'lead-1', status: 'accepted' })
    expect(deps.store.leads.get('lead-1')).toMatchObject({ notificationStatus: 'pending', notificationAttempts: 0 })
    expect(deps.logger.entries.filter((e) => e.level === 'error')).toEqual([
      { level: 'error', event: 'lead.notification_failed', data: { leadId: 'lead-1', error: 'Resend responded with HTTP 500' } },
      { level: 'error', event: 'lead.notification_status_failed', data: { leadId: 'lead-1', error: 'D1_ERROR: database is locked' } },
    ])
  })
})
