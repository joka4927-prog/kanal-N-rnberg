import type { LeadServiceValue } from '@nsp/contracts'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { RateLimitBindingLike } from '../src/adapters/bindings'
import { type FetchLike, LogNotifier, ResendNotifier, formatLeadEmail } from '../src/adapters/notifiers'
import { BindingRateLimiter, ConsoleLogger, TURNSTILE_VERIFY_URL, TurnstileVerifier, WebCryptoHasher } from '../src/adapters/runtime'
import type { NewLead } from '../src/application/ports'
import { MemoryLogger } from './support/fakes'

const lead: NewLead = {
  id: 'lead-42',
  createdAt: '2026-11-30T10:00:00.000Z',
  dedupeKey: 'k',
  name: 'Erika Mustermann',
  phone: '0911 123456',
  email: 'erika@example.org',
  location: 'Zirndorf\r\nBcc: evil@example.org',
  service: 'wc-verstopfung',
  message: 'WC läuft über.',
  pageUrl: 'https://www.example.de/rohrreinigung-zirndorf/',
  ipHash: null,
  userAgent: null,
}

function recordingFetch(response: Response) {
  const calls: { url: string; init?: RequestInit }[] = []
  const fetchImpl = async (url: string, init?: RequestInit) => {
    calls.push({ url, init })
    return response
  }
  return { calls, fetchImpl }
}

describe('formatLeadEmail', () => {
  it('builds a single-line German subject and a plain-text body', () => {
    const { subject, text } = formatLeadEmail(lead)
    expect(subject).toBe('Neue Anfrage: WC verstopft – Zirndorf Bcc: evil@example.org (Nr. 20261130-LEAD)')
    expect(subject).not.toMatch(/[\r\n]/)
    expect(text).toContain('Telefon:     0911 123456')
    expect(text).toContain('Vorgangsnr.: 20261130-LEAD')
  })
})

describe('ResendNotifier', () => {
  it('posts the e-mail with bearer auth, reply-to and an idempotency key', async () => {
    const { calls, fetchImpl } = recordingFetch(new Response('{"id":"x"}', { status: 200 }))
    await new ResendNotifier({ apiKey: 're_test', from: 'Website <a@example.de>', to: ['b@example.de'] }, fetchImpl).notify(lead)

    expect(calls[0]?.url).toBe('https://api.resend.com/emails')
    const headers = calls[0]?.init?.headers as Record<string, string>
    expect(headers.authorization).toBe('Bearer re_test')
    expect(headers['idempotency-key']).toBe('lead-lead-42')
    const body = JSON.parse(String(calls[0]?.init?.body))
    expect(body).toMatchObject({ from: '"Erika Mustermann" <a@example.de>', to: ['b@example.de'], reply_to: 'erika@example.org' })
  })

  it('throws when Resend rejects the request', async () => {
    const { fetchImpl } = recordingFetch(new Response('error', { status: 422 }))
    await expect(new ResendNotifier({ apiKey: 'k', from: 'a@example.de', to: ['b@example.de'] }, fetchImpl).notify(lead)).rejects.toThrow(
      'HTTP 422',
    )
  })
})

describe('TurnstileVerifier', () => {
  it('sends secret, token, remote IP and idempotency key', async () => {
    const { calls, fetchImpl } = recordingFetch(Response.json({ success: true }))
    const ok = await new TurnstileVerifier('secret', new MemoryLogger(), fetchImpl).verify('token', '203.0.113.9', 'idem-1')

    expect(ok).toBe(true)
    expect(calls[0]?.url).toBe(TURNSTILE_VERIFY_URL)
    expect(JSON.parse(String(calls[0]?.init?.body))).toEqual({
      secret: 'secret',
      response: 'token',
      remoteip: '203.0.113.9',
      idempotency_key: 'idem-1',
    })
  })

  it('fails closed on rejection, HTTP errors and network errors', async () => {
    const logger = new MemoryLogger()
    expect(
      await new TurnstileVerifier(
        's',
        logger,
        recordingFetch(Response.json({ success: false, 'error-codes': ['invalid-input-response'] })).fetchImpl,
      ).verify('t', null, 'i'),
    ).toBe(false)
    expect(
      await new TurnstileVerifier('s', logger, recordingFetch(new Response('', { status: 500 })).fetchImpl).verify('t', null, 'i'),
    ).toBe(false)
    const throwing = async () => {
      throw new Error('network down')
    }
    expect(await new TurnstileVerifier('s', logger, throwing).verify('t', null, 'i')).toBe(false)
  })
})

describe('WebCryptoHasher', () => {
  it('produces the standard SHA-256 hex digest', async () => {
    expect(await new WebCryptoHasher().sha256('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/** Same lead without the header-injection attempt, for checking the e-mail layout. */
const plainLead: NewLead = { ...lead, location: '90513 Zirndorf' }

describe('formatLeadEmail – what the business receives', () => {
  it('lists every lead field under its label, with the service label instead of the code', () => {
    const lines = formatLeadEmail(plainLead).text.split('\n')

    expect(lines[0]).toMatch(/\S/) // heading
    expect(lines[1]).toBe('')
    expect(lines.slice(2, 7)).toEqual([
      'Anliegen:    WC verstopft',
      'Name:        Erika Mustermann',
      'Telefon:     0911 123456',
      'E-Mail:      erika@example.org',
      'Ort / PLZ:   90513 Zirndorf',
    ])
    expect(lines.slice(7, 11)).toEqual(['', 'Nachricht:', 'WC läuft über.', ''])
    expect(lines.slice(11, 14)).toEqual([
      'Eingang:     Mo., 30.11.2026, 11:00 Uhr',
      'Seite:       https://www.example.de/rohrreinigung-zirndorf/',
      'Vorgangsnr.: 20261130-LEAD',
    ])
    expect(lines[14]).toBe('')
    expect(lines[15]).toMatch(/\S/) // handling note for the business
    expect(lines).toHaveLength(16)
    expect(lines.join('\n')).not.toContain('wc-verstopfung')
  })

  it('shows "–" when e-mail, page and message are missing', () => {
    const lines = formatLeadEmail({ ...plainLead, email: '', pageUrl: null, message: '' }).text.split('\n')
    expect(lines).toContain('E-Mail:      –')
    expect(lines).toContain('Seite:       –')
    expect(lines[lines.indexOf('Nachricht:') + 1]).toBe('–')
  })

  it('falls back to the stored code for a service that is no longer offered (old leads retried by the cron job)', () => {
    const legacy = 'dichtheitspruefung' as string as LeadServiceValue
    const { subject, text } = formatLeadEmail({ ...plainLead, service: legacy })
    expect(subject).toBe('Neue Anfrage: dichtheitspruefung – 90513 Zirndorf (Nr. 20261130-LEAD)')
    expect(text.split('\n')).toContain('Anliegen:    dichtheitspruefung')
  })

  it('keeps the subject on one trimmed line and caps it at 180 characters without cutting the reference', () => {
    expect(formatLeadEmail({ ...plainLead, location: 'Zirndorf\r\n' }).subject).toBe(
      'Neue Anfrage: WC verstopft – Zirndorf (Nr. 20261130-LEAD)',
    )

    const long = formatLeadEmail({ ...plainLead, location: 'x'.repeat(300) }).subject
    expect(long).toHaveLength(180)
    expect(long.startsWith('Neue Anfrage: WC verstopft – xxx')).toBe(true)
    expect(long.endsWith('xxx (Nr. 20261130-LEAD)')).toBe(true)
  })
})

describe('ResendNotifier – request details', () => {
  const options = { apiKey: 're_test', from: 'Website <a@example.de>', to: ['b@example.de', 'c@example.de'] }

  it('sends subject and body of formatLeadEmail as a JSON POST', async () => {
    const { calls, fetchImpl } = recordingFetch(new Response('{"id":"x"}', { status: 200 }))
    await new ResendNotifier(options, fetchImpl).notify(plainLead)

    expect(calls).toHaveLength(1)
    expect(calls[0]?.init?.method).toBe('POST')
    const headers = calls[0]?.init?.headers as Record<string, string>
    expect(headers['content-type']).toBe('application/json')
    expect(JSON.parse(String(calls[0]?.init?.body))).toEqual({
      from: '"Erika Mustermann" <a@example.de>',
      to: ['b@example.de', 'c@example.de'],
      reply_to: 'erika@example.org',
      ...formatLeadEmail(plainLead, options.from),
    })
  })

  it('sets no reply-to when the customer gave no e-mail address', async () => {
    const { calls, fetchImpl } = recordingFetch(new Response('{"id":"x"}', { status: 200 }))
    await new ResendNotifier(options, fetchImpl).notify({ ...plainLead, email: '' })

    const body = JSON.parse(String(calls[0]?.init?.body)) as Record<string, unknown>
    expect(body).not.toHaveProperty('reply_to')
    expect(body.to).toEqual(['b@example.de', 'c@example.de'])
  })

  it('uses the global fetch when no fetch implementation is injected (production wiring)', async () => {
    const fetchMock = vi.fn<FetchLike>(async () => new Response('{"id":"x"}', { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    await new ResendNotifier(options).notify(plainLead)

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0]?.[0]).toBe('https://api.resend.com/emails')
  })
})

describe('LogNotifier (development)', () => {
  it('logs only lead id and service – no personal data', async () => {
    const logger = new MemoryLogger()
    await new LogNotifier(logger).notify(lead)
    expect(logger.entries).toEqual([
      { level: 'info', event: 'lead.notification.development', data: { leadId: 'lead-42', service: 'wc-verstopfung' } },
    ])
  })
})

describe('TurnstileVerifier – request and fail-closed logging', () => {
  it('posts JSON to the Cloudflare siteverify endpoint and logs nothing on success', async () => {
    const logger = new MemoryLogger()
    const { calls, fetchImpl } = recordingFetch(Response.json({ success: true }))
    expect(await new TurnstileVerifier('secret', logger, fetchImpl).verify('token', '203.0.113.9', 'idem-1')).toBe(true)

    expect(calls[0]?.url).toBe('https://challenges.cloudflare.com/turnstile/v0/siteverify')
    expect(calls[0]?.init?.method).toBe('POST')
    expect(calls[0]?.init?.headers).toEqual({ 'content-type': 'application/json' })
    expect(logger.entries).toEqual([])
  })

  it('omits remoteip when the client IP is unknown', async () => {
    const { calls, fetchImpl } = recordingFetch(Response.json({ success: true }))
    await new TurnstileVerifier('secret', new MemoryLogger(), fetchImpl).verify('token', null, 'idem-1')
    expect(JSON.parse(String(calls[0]?.init?.body))).toEqual({ secret: 'secret', response: 'token', idempotency_key: 'idem-1' })
  })

  it('accepts only an explicit success: true', async () => {
    const { fetchImpl } = recordingFetch(Response.json({ success: 'yes' }))
    expect(await new TurnstileVerifier('s', new MemoryLogger(), fetchImpl).verify('t', null, 'i')).toBe(false)
  })

  it('logs the error codes of a rejected token', async () => {
    const withCodes = new MemoryLogger()
    const rejected = recordingFetch(Response.json({ success: false, 'error-codes': ['timeout-or-duplicate'] }))
    expect(await new TurnstileVerifier('s', withCodes, rejected.fetchImpl).verify('t', null, 'i')).toBe(false)
    expect(withCodes.entries).toEqual([{ level: 'info', event: 'turnstile.rejected', data: { errorCodes: ['timeout-or-duplicate'] } }])

    const withoutCodes = new MemoryLogger()
    const bare = recordingFetch(Response.json({ success: false }))
    expect(await new TurnstileVerifier('s', withoutCodes, bare.fetchImpl).verify('t', null, 'i')).toBe(false)
    expect(withoutCodes.entries).toEqual([{ level: 'info', event: 'turnstile.rejected', data: { errorCodes: [] } }])
  })

  it('fails closed with an error log on HTTP errors without trusting the body', async () => {
    const logger = new MemoryLogger()
    const { fetchImpl } = recordingFetch(Response.json({ success: true }, { status: 502 }))
    expect(await new TurnstileVerifier('s', logger, fetchImpl).verify('t', null, 'i')).toBe(false)
    expect(logger.entries).toEqual([{ level: 'error', event: 'turnstile.http_error', data: { status: 502 } }])
  })

  it('fails closed with an error log when Turnstile is unreachable', async () => {
    const logger = new MemoryLogger()
    const networkError: FetchLike = async () => {
      throw new Error('network down')
    }
    const thrownValue: FetchLike = async () => {
      throw 'socket hang up'
    }
    expect(await new TurnstileVerifier('s', logger, networkError).verify('t', null, 'i')).toBe(false)
    expect(await new TurnstileVerifier('s', logger, thrownValue).verify('t', null, 'i')).toBe(false)
    expect(logger.entries).toEqual([
      { level: 'error', event: 'turnstile.unreachable', data: { error: 'network down' } },
      { level: 'error', event: 'turnstile.unreachable', data: { error: 'socket hang up' } },
    ])
  })

  it('uses the global fetch when no fetch implementation is injected (production wiring)', async () => {
    const fetchMock = vi.fn<FetchLike>(async () => Response.json({ success: true }))
    vi.stubGlobal('fetch', fetchMock)
    expect(await new TurnstileVerifier('secret', new MemoryLogger()).verify('token', null, 'idem-1')).toBe(true)
    expect(fetchMock.mock.calls[0]?.[0]).toBe(TURNSTILE_VERIFY_URL)
  })
})

describe('BindingRateLimiter', () => {
  it('passes the key to the Workers rate-limit binding and returns its verdict', async () => {
    const keys: string[] = []
    const binding: RateLimitBindingLike = {
      limit: async ({ key }) => {
        keys.push(key)
        return { success: key !== 'hash-over-limit' }
      },
    }
    const limiter = new BindingRateLimiter(binding)

    expect(await limiter.allow('hash-a')).toBe(true)
    expect(await limiter.allow('hash-over-limit')).toBe(false)
    expect(keys).toEqual(['hash-a', 'hash-over-limit'])
  })
})

describe('ConsoleLogger', () => {
  it('writes one JSON line per event: info to stdout, errors to stderr', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined)
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const logger = new ConsoleLogger()

    logger.info('lead.stored', { leadId: 'lead-1', service: 'rohrreinigung' })
    logger.info('lead.maintenance')
    logger.error('lead.notification_failed', { leadId: 'lead-1', error: 'HTTP 500' })
    logger.error('lead.internal_error')

    const parse = (calls: unknown[][]) => calls.map(([line]) => JSON.parse(String(line)) as unknown)
    expect(parse(log.mock.calls)).toEqual([
      { level: 'info', event: 'lead.stored', leadId: 'lead-1', service: 'rohrreinigung' },
      { level: 'info', event: 'lead.maintenance' },
    ])
    expect(parse(error.mock.calls)).toEqual([
      { level: 'error', event: 'lead.notification_failed', leadId: 'lead-1', error: 'HTTP 500' },
      { level: 'error', event: 'lead.internal_error' },
    ])
  })
})
