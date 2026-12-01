import { describe, expect, it } from 'vitest'
import { HOOK_PATH, MAX_BODY_BYTES, handleWebhook, type HookDeps } from '../src/handler'
import { BODY, HOOK_URL, NOW, RecordingDispatcher, SECRET, bareWebhook, makeDeps, sign, webhook } from './support'

async function expectJson(response: Response, status: number, body: Record<string, unknown>): Promise<void> {
  expect(response.status).toBe(status)
  expect(response.headers.get('content-type')).toBe('application/json; charset=utf-8')
  expect(response.headers.get('cache-control')).toBe('no-store')
  expect(response.headers.get('x-content-type-options')).toBe('nosniff')
  expect(await response.json()).toEqual(body)
}

/** ASCII JSON body of exactly `bytes` bytes. */
function bodyOfBytes(bytes: number): string {
  const prefix = '{"_id":"big","pad":"'
  const suffix = '"}'
  return `${prefix}${'a'.repeat(bytes - prefix.length - suffix.length)}${suffix}`
}

describe('routing', () => {
  it('serves only the /sanity path and answers others with a JSON 404', async () => {
    expect(HOOK_PATH).toBe('/sanity')
    for (const path of ['/', '/other', '/sanity/', '/SANITY']) {
      const deps = makeDeps()
      const response = await handleWebhook(new Request(`https://hook.example.test${path}`, { method: 'POST', body: BODY }), deps)
      await expectJson(response, 404, { ok: false, error: 'not_found' })
      expect(deps.dispatcher.calls).toHaveLength(0)
    }
  })

  it('answers other methods on /sanity with a JSON 405', async () => {
    for (const method of ['GET', 'PUT', 'DELETE']) {
      const deps = makeDeps()
      const response = await handleWebhook(new Request(HOOK_URL, { method }), deps)
      await expectJson(response, 405, { ok: false, error: 'method_not_allowed' })
      expect(deps.dispatcher.calls).toHaveLength(0)
    }
  })
})

describe('configuration (fail closed)', () => {
  const cases: { name: string; overrides: Partial<HookDeps>; flags: Record<string, boolean> }[] = [
    { name: 'secret not set', overrides: { config: { dataset: 'production' } }, flags: { secret: false, dedupe: true, dispatcher: true } },
    { name: 'secret blank', overrides: { config: { secret: ' \n ' } }, flags: { secret: false, dedupe: true, dispatcher: true } },
    { name: 'KV binding missing', overrides: { dedupe: null }, flags: { secret: true, dedupe: false, dispatcher: true } },
    { name: 'GitHub settings missing', overrides: { dispatcher: null }, flags: { secret: true, dedupe: true, dispatcher: false } },
  ]

  it.each(cases)('answers 503 and logs which setting is missing ($name)', async ({ overrides, flags }) => {
    const deps = makeDeps(overrides)
    const response = await handleWebhook(webhook(), deps)

    await expectJson(response, 503, { ok: false, error: 'not_configured' })
    expect(deps.logger.entries).toEqual([{ level: 'error', event: 'publish.not_configured', data: flags }])
    expect(deps.kv.data.size).toBe(0)
  })

  it('does not dispatch when the KV binding is missing', async () => {
    const dispatcher = new RecordingDispatcher()
    await handleWebhook(webhook(), makeDeps({ dedupe: null, dispatcher }))
    expect(dispatcher.calls).toHaveLength(0)
  })

  it('trims the configured secret, so a trailing newline from the secret store does not break verification', async () => {
    const deps = makeDeps({ config: { secret: `  ${SECRET}\n`, dataset: 'production' } })
    expect((await handleWebhook(webhook(), deps)).status).toBe(202)
  })
})

describe('payload size limit', () => {
  it('is 1 MiB', () => {
    expect(MAX_BODY_BYTES).toBe(1_048_576)
  })

  it('rejects a declared Content-Length above the limit with 413 before reading the body', async () => {
    const deps = makeDeps()
    const request = webhook(BODY, { 'content-length': String(MAX_BODY_BYTES + 1) })
    await expectJson(await handleWebhook(request, deps), 413, { ok: false, error: 'payload_too_large' })
    expect(request.bodyUsed).toBe(false)
    expect(deps.dispatcher.calls).toHaveLength(0)
  })

  it('accepts a declared Content-Length of exactly the limit and ignores a non-numeric one', async () => {
    for (const declared of [String(MAX_BODY_BYTES), 'not-a-number']) {
      const deps = makeDeps()
      expect((await handleWebhook(webhook(BODY, { 'content-length': declared }), deps)).status).toBe(202)
      expect(deps.dispatcher.calls).toHaveLength(1)
    }
  })

  it('accepts a body of exactly the limit and rejects one byte more with 413', async () => {
    const exact = bodyOfBytes(MAX_BODY_BYTES)
    const deps = makeDeps()
    expect((await handleWebhook(webhook(exact), deps)).status).toBe(202)
    expect(deps.dispatcher.calls).toHaveLength(1)

    const tooBig = makeDeps()
    await expectJson(await handleWebhook(webhook(bodyOfBytes(MAX_BODY_BYTES + 1)), tooBig), 413, { ok: false, error: 'payload_too_large' })
    expect(tooBig.dispatcher.calls).toHaveLength(0)
  })

  it('counts UTF-8 bytes, not characters', async () => {
    const body = JSON.stringify({ _id: 'x', pad: 'ü'.repeat(MAX_BODY_BYTES / 2) })
    expect(body.length).toBeLessThan(MAX_BODY_BYTES)
    const deps = makeDeps()
    expect((await handleWebhook(webhook(body), deps)).status).toBe(413)
    expect(deps.dispatcher.calls).toHaveLength(0)
  })
})

describe('signature check', () => {
  const tampered = () => webhook(BODY, { 'sanity-webhook-signature': sign(BODY.replace('fuerth', 'erlangen')) })
  const cases: { reason: string; request: () => Request }[] = [
    { reason: 'missing', request: () => new Request(HOOK_URL, { method: 'POST', headers: { 'idempotency-key': 'evt-1' }, body: BODY }) },
    { reason: 'malformed', request: () => webhook(BODY, { 'sanity-webhook-signature': 'garbage' }) },
    { reason: 'expired', request: () => webhook(BODY, { 'sanity-webhook-signature': sign(BODY, NOW - 10 * 60_000) }) },
    { reason: 'mismatch', request: tampered },
  ]

  it.each(cases)('answers 401, logs the reason and leaves dedupe untouched ($reason)', async ({ reason, request }) => {
    const deps = makeDeps()
    await expectJson(await handleWebhook(request(), deps), 401, { ok: false, error: 'invalid_signature' })
    expect(deps.logger.entries).toEqual([{ level: 'info', event: 'publish.signature_rejected', data: { reason } }])
    expect(deps.kv.reads).toHaveLength(0)
    expect(deps.kv.data.size).toBe(0)
    expect(deps.dispatcher.calls).toHaveLength(0)
  })
})

describe('dataset filter', () => {
  it('ignores deliveries for another or no dataset, logs them and does not record the key', async () => {
    for (const [headers, dataset] of [
      [{ 'sanity-dataset': 'staging' }, 'staging'],
      [{}, null],
    ] as const) {
      const deps = makeDeps()
      const request = new Request(HOOK_URL, {
        method: 'POST',
        headers: { 'sanity-webhook-signature': sign(BODY), 'idempotency-key': 'evt-1', ...headers },
        body: BODY,
      })
      await expectJson(await handleWebhook(request, deps), 200, { ok: true, ignored: 'dataset' })
      expect(deps.logger.entries).toEqual([{ level: 'info', event: 'publish.ignored_dataset', data: { dataset } }])
      expect(deps.kv.reads).toHaveLength(0)
      expect(deps.kv.data.size).toBe(0)
      expect(deps.dispatcher.calls).toHaveLength(0)
    }
  })

  it('accepts every dataset when none is configured', async () => {
    const deps = makeDeps({ config: { secret: SECRET } })
    expect((await handleWebhook(webhook(BODY, { 'sanity-dataset': 'staging' }), deps)).status).toBe(202)
    expect(deps.dispatcher.calls).toHaveLength(1)
  })
})

describe('deduplication', () => {
  it('skips a key that was already dispatched, logs it and does not store it again', async () => {
    const deps = makeDeps()
    await deps.kv.put('sanity:evt-9', '1', { expirationTtl: 60 })

    const response = await handleWebhook(webhook(BODY, { 'idempotency-key': 'evt-9' }), deps)

    await expectJson(response, 200, { ok: true, duplicate: true })
    expect(deps.logger.entries).toEqual([{ level: 'info', event: 'publish.duplicate', data: { idempotencyKey: 'evt-9' } }])
    expect(deps.kv.data.get('sanity:evt-9')).toEqual({ value: '1', ttl: 60 })
    expect(deps.dispatcher.calls).toHaveLength(0)
  })

  it('dispatches a different key even after another one was stored', async () => {
    const deps = makeDeps()
    await handleWebhook(webhook(BODY, { 'idempotency-key': 'evt-1' }), deps)
    expect((await handleWebhook(webhook(BODY, { 'idempotency-key': 'evt-2' }), deps)).status).toBe(202)
    expect(deps.dispatcher.calls.map((call) => call.idempotencyKey)).toEqual(['evt-1', 'evt-2'])
    expect([...deps.kv.data.keys()]).toEqual(['sanity:evt-1', 'sanity:evt-2'])
  })

  it('dispatches deliveries without an idempotency key every time and stores nothing', async () => {
    const deps = makeDeps({ config: { secret: SECRET } })
    expect((await handleWebhook(bareWebhook(BODY), deps)).status).toBe(202)
    expect((await handleWebhook(bareWebhook(BODY), deps)).status).toBe(202)

    expect(deps.dispatcher.calls).toHaveLength(2)
    expect(deps.kv.reads).toHaveLength(0)
    expect(deps.kv.data.size).toBe(0)
  })
})

describe('dispatch payload', () => {
  it('prefers the sanity-document-id header over the body _id', async () => {
    const deps = makeDeps()
    await handleWebhook(webhook(BODY, { 'sanity-document-id': 'drafts.city-fuerth' }), deps)
    expect(deps.dispatcher.calls[0]?.documentId).toBe('drafts.city-fuerth')
  })

  it('falls back to the body _id and sends null for missing operation and key', async () => {
    const deps = makeDeps({ config: { secret: SECRET } })
    await handleWebhook(bareWebhook(BODY), deps)
    expect(deps.dispatcher.calls).toEqual([
      { documentId: 'city-fuerth', documentType: 'cityLandingPage', operation: null, idempotencyKey: null },
    ])
  })

  it('sends null for non-string, missing or unparsable body fields', async () => {
    for (const body of [JSON.stringify({ _id: 42, _type: ['city'] }), '{}', 'null', 'not json']) {
      const deps = makeDeps({ config: { secret: SECRET } })
      expect((await handleWebhook(bareWebhook(body), deps)).status).toBe(202)
      expect(deps.dispatcher.calls).toEqual([{ documentId: null, documentType: null, operation: null, idempotencyKey: null }])
    }
  })
})

describe('dispatch result', () => {
  it('answers 202, remembers the key for 24 hours and logs the dispatched document', async () => {
    const deps = makeDeps()
    await expectJson(await handleWebhook(webhook(), deps), 202, { ok: true, dispatched: true })

    expect(deps.kv.data.get('sanity:evt-1')).toEqual({ value: '1', ttl: 86_400 })
    expect(deps.logger.entries).toEqual([
      {
        level: 'info',
        event: 'publish.dispatched',
        data: { documentId: 'city-fuerth', documentType: 'cityLandingPage', operation: 'update' },
      },
    ])
  })

  it('answers 502 with an error body when GitHub fails, so Sanity retries, and does not log a dispatch', async () => {
    const deps = makeDeps({ dispatcher: new RecordingDispatcher({ ok: false, status: 500 }) })
    await expectJson(await handleWebhook(webhook(), deps), 502, { ok: false, error: 'dispatch_failed' })
    expect(deps.kv.data.size).toBe(0)
    expect(deps.logger.entries).toEqual([])
  })
})
