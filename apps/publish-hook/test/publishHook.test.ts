import { createHmac } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { DISPATCH_EVENT_TYPE, GitHubDispatcher, KvDedupeStore } from '../src/adapters'
import { handleWebhook, type HookDeps } from '../src/handler'
import { computeSignature, parseSignatureHeader, timingSafeEqual, verifySignature } from '../src/signature'
import { BODY, MemoryKv, NOW, RecordingDispatcher, SECRET, makeDeps, sign, silentLogger, webhook } from './support'

describe('signature verification', () => {
  it('matches the reference HMAC implementation (base64url, unpadded)', async () => {
    const expected = createHmac('sha256', SECRET).update(`${NOW}.${BODY}`).digest('base64url')
    expect(await computeSignature(BODY, SECRET, NOW)).toBe(expected)
    expect(expected).not.toContain('=')
  })

  it('parses the header format and rejects malformed values', () => {
    expect(parseSignatureHeader('t=1700000000000,v1=abc_-')).toEqual({ timestamp: 1700000000000, signature: 'abc_-' })
    expect(parseSignatureHeader('t=1700000000000, v1=abc')).toEqual({ timestamp: 1700000000000, signature: 'abc' })
    expect(parseSignatureHeader('v1=abc,t=1')).toBeNull()
    expect(parseSignatureHeader('t=abc,v1=x')).toBeNull()
    expect(parseSignatureHeader(null)).toBeNull()
  })

  it('accepts valid signatures and reports why others fail', async () => {
    expect(await verifySignature(BODY, sign(BODY), SECRET, NOW)).toEqual({ valid: true })
    expect(await verifySignature(BODY, null, SECRET, NOW)).toEqual({ valid: false, reason: 'missing' })
    expect(await verifySignature(BODY, 'garbage', SECRET, NOW)).toEqual({ valid: false, reason: 'malformed' })
    expect(await verifySignature(`${BODY} `, sign(BODY), SECRET, NOW)).toEqual({ valid: false, reason: 'mismatch' })
    expect(await verifySignature(BODY, sign(BODY, NOW, 'other-secret'), SECRET, NOW)).toEqual({ valid: false, reason: 'mismatch' })
    expect(await verifySignature(BODY, sign(BODY, NOW - 6 * 60_000), SECRET, NOW)).toEqual({ valid: false, reason: 'expired' })
    expect(await verifySignature(BODY, sign(BODY, NOW + 6 * 60_000), SECRET, NOW)).toEqual({ valid: false, reason: 'expired' })
  })

  it('compares strings without early exit semantics', () => {
    expect(timingSafeEqual('abc', 'abc')).toBe(true)
    expect(timingSafeEqual('abc', 'abd')).toBe(false)
    expect(timingSafeEqual('abc', 'abcd')).toBe(false)
  })
})

describe('publish hook handler', () => {
  it('dispatches a verified delivery and remembers its idempotency key', async () => {
    const deps = makeDeps()
    const response = await handleWebhook(webhook(), deps)

    expect(response.status).toBe(202)
    expect(await response.json()).toEqual({ ok: true, dispatched: true })
    expect(deps.dispatcher.calls).toEqual([
      { documentId: 'city-fuerth', documentType: 'cityLandingPage', operation: 'update', idempotencyKey: 'evt-1' },
    ])
    expect(deps.kv.data.get('sanity:evt-1')).toEqual({ value: '1', ttl: 86_400 })
  })

  it('rejects tampered bodies, expired timestamps and malformed headers with 401', async () => {
    const tampered = new Request('https://hook.example.test/sanity', {
      method: 'POST',
      headers: { 'sanity-webhook-signature': sign(BODY), 'idempotency-key': 'evt-2', 'sanity-dataset': 'production' },
      body: BODY.replace('fuerth', 'erlangen'),
    })
    const expired = webhook(BODY, { 'sanity-webhook-signature': sign(BODY, NOW - 10 * 60_000) })
    const malformed = webhook(BODY, { 'sanity-webhook-signature': 'v1=abc' })

    for (const request of [tampered, expired, malformed]) {
      const deps = makeDeps()
      const response = await handleWebhook(request, deps)
      expect(response.status).toBe(401)
      expect(deps.dispatcher.calls).toHaveLength(0)
    }
  })

  it('skips repeated deliveries of the same idempotency key', async () => {
    const deps = makeDeps()
    await handleWebhook(webhook(), deps)
    const repeated = await handleWebhook(webhook(), deps)

    expect(repeated.status).toBe(200)
    expect(await repeated.json()).toEqual({ ok: true, duplicate: true })
    expect(deps.dispatcher.calls).toHaveLength(1)
  })

  it('answers 502 on GitHub failure and does not store the key, so a retry can succeed', async () => {
    const kv = new MemoryKv()
    const failing = makeDeps({ dispatcher: new RecordingDispatcher({ ok: false, status: 500 }), dedupe: new KvDedupeStore(kv) })
    const first = await handleWebhook(webhook(), failing)
    expect(first.status).toBe(502)
    expect(kv.data.size).toBe(0)

    const working = new RecordingDispatcher()
    const retry = await handleWebhook(webhook(), { ...failing, dispatcher: working })
    expect(retry.status).toBe(202)
    expect(working.calls).toHaveLength(1)
  })

  it('ignores deliveries for another dataset without dispatching', async () => {
    const deps = makeDeps()
    const response = await handleWebhook(webhook(BODY, { 'sanity-dataset': 'staging' }), deps)
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true, ignored: 'dataset' })
    expect(deps.dispatcher.calls).toHaveLength(0)
  })

  it('fails closed with 503 when secret, KV or GitHub settings are missing', async () => {
    for (const overrides of [{ config: { secret: '' } }, { dedupe: null }, { dispatcher: null }] as Partial<HookDeps>[]) {
      const response = await handleWebhook(webhook(), makeDeps(overrides))
      expect(response.status).toBe(503)
    }
  })

  it('only serves POST /sanity', async () => {
    expect((await handleWebhook(new Request('https://hook.example.test/other', { method: 'POST' }), makeDeps())).status).toBe(404)
    expect((await handleWebhook(new Request('https://hook.example.test/sanity'), makeDeps())).status).toBe(405)
  })

  it('rejects oversized payloads with 413', async () => {
    const big = JSON.stringify({ _id: 'x', blob: 'a'.repeat(1024 * 1024 + 10) })
    expect((await handleWebhook(webhook(big), makeDeps())).status).toBe(413)
  })
})

describe('GitHubDispatcher', () => {
  it('sends a repository_dispatch event with the documented headers', async () => {
    const calls: { url: string; init?: RequestInit }[] = []
    const dispatcher = new GitHubDispatcher({ owner: 'acme', repo: 'site', token: 'ghp_x' }, silentLogger, async (url, init) => {
      calls.push({ url, init })
      return new Response(null, { status: 204 })
    })
    const payload = { documentId: 'a', documentType: 'blogPost', operation: 'create', idempotencyKey: 'k' }

    expect(await dispatcher.dispatch(payload)).toEqual({ ok: true })
    expect(calls[0]?.url).toBe('https://api.github.com/repos/acme/site/dispatches')
    const headers = calls[0]?.init?.headers as Record<string, string>
    expect(headers.authorization).toBe('Bearer ghp_x')
    expect(headers['x-github-api-version']).toBe('2022-11-28')
    expect(headers['user-agent']).toBe('nsp-publish-hook')
    expect(JSON.parse(String(calls[0]?.init?.body))).toEqual({ event_type: DISPATCH_EVENT_TYPE, client_payload: payload })
  })

  it('reports HTTP and network failures', async () => {
    const rejected = new GitHubDispatcher(
      { owner: 'a', repo: 'b', token: 'c' },
      silentLogger,
      async () => new Response('{}', { status: 404 }),
    )
    expect(await rejected.dispatch({ documentId: null, documentType: null, operation: null, idempotencyKey: null })).toEqual({
      ok: false,
      status: 404,
    })
    const offline = new GitHubDispatcher({ owner: 'a', repo: 'b', token: 'c' }, silentLogger, async () => {
      throw new Error('offline')
    })
    expect(await offline.dispatch({ documentId: null, documentType: null, operation: null, idempotencyKey: null })).toEqual({
      ok: false,
      status: 0,
    })
  })
})
