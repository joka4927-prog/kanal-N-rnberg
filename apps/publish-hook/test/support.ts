import { createHmac } from 'node:crypto'
import { KvDedupeStore, type KvLike } from '../src/adapters'
import { HOOK_PATH, type HookDeps } from '../src/handler'
import type { DispatchPayload, DispatchResult, Dispatcher, Logger } from '../src/ports'

/** Shared fakes and request builders for the publish hook tests. */

export const SECRET = 'whsec-test-secret'
export const NOW = Date.UTC(2026, 10, 30, 12, 0, 0)
export const BODY = JSON.stringify({ _id: 'city-fuerth', _type: 'cityLandingPage' })
export const HOOK_URL = `https://hook.example.test${HOOK_PATH}`

/** Reference implementation with Node's crypto, independent of the Worker code. */
export function sign(body: string, timestamp = NOW, secret = SECRET): string {
  const signature = createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('base64url')
  return `t=${timestamp},v1=${signature}`
}

export class MemoryKv implements KvLike {
  readonly data = new Map<string, { value: string; ttl?: number }>()
  readonly reads: string[] = []
  async get(key: string) {
    this.reads.push(key)
    return this.data.get(key)?.value ?? null
  }
  async put(key: string, value: string, options?: { expirationTtl?: number }) {
    this.data.set(key, { value, ttl: options?.expirationTtl })
  }
}

export class RecordingDispatcher implements Dispatcher {
  readonly calls: DispatchPayload[] = []
  constructor(private readonly result: DispatchResult = { ok: true }) {}
  async dispatch(payload: DispatchPayload): Promise<DispatchResult> {
    this.calls.push(payload)
    return this.result
  }
}

export interface LogEntry {
  level: 'info' | 'error'
  event: string
  data: Record<string, unknown> | undefined
}

export class RecordingLogger implements Logger {
  readonly entries: LogEntry[] = []
  info(event: string, data?: Record<string, unknown>): void {
    this.entries.push({ level: 'info', event, data })
  }
  error(event: string, data?: Record<string, unknown>): void {
    this.entries.push({ level: 'error', event, data })
  }
}

export const silentLogger: Logger = { info: () => undefined, error: () => undefined }

export type TestDeps = HookDeps & { kv: MemoryKv; dispatcher: RecordingDispatcher; logger: RecordingLogger }

export function makeDeps(overrides: Partial<HookDeps> = {}): TestDeps {
  const kv = new MemoryKv()
  return {
    config: { secret: SECRET, dataset: 'production' },
    dedupe: new KvDedupeStore(kv),
    dispatcher: new RecordingDispatcher(),
    now: () => NOW,
    logger: new RecordingLogger(),
    kv,
    ...overrides,
  } as TestDeps
}

export function webhook(body = BODY, headers: Record<string, string> = {}): Request {
  return new Request(HOOK_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'sanity-webhook-signature': sign(body),
      'idempotency-key': 'evt-1',
      'sanity-dataset': 'production',
      'sanity-document-id': 'city-fuerth',
      'sanity-operation': 'update',
      ...headers,
    },
    body,
  })
}

/** A signed delivery without the optional Sanity headers (only the signature). */
export function bareWebhook(body: string, headers: Record<string, string> = {}): Request {
  return new Request(HOOK_URL, { method: 'POST', headers: { 'sanity-webhook-signature': sign(body), ...headers }, body })
}
