import type { DedupeStore, Dispatcher, Logger } from './ports'
import { SIGNATURE_HEADER, verifySignature } from './signature'

/**
 * Sanity publish → verified webhook → GitHub repository_dispatch.
 *
 * Status codes are chosen for Sanity's retry behaviour: Sanity retries 429
 * and 5xx only, so a GitHub failure answers 502 (retry), while a bad
 * signature answers 401 (no retry).
 */

export const HOOK_PATH = '/sanity'
export const MAX_BODY_BYTES = 1024 * 1024

export interface HookConfig {
  secret?: string
  dataset?: string
}

export interface HookDeps {
  config: HookConfig
  /** Null when the KV binding or GitHub settings are missing (fail closed with 503). */
  dedupe: DedupeStore | null
  dispatcher: Dispatcher | null
  now(): number
  logger: Logger
}

function json(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' },
  })
}

function bodyField(rawBody: string, field: string): string | null {
  try {
    const parsed = JSON.parse(rawBody) as Record<string, unknown>
    const value = parsed?.[field]
    return typeof value === 'string' ? value : null
  } catch {
    return null
  }
}

export async function handleWebhook(request: Request, deps: HookDeps): Promise<Response> {
  const url = new URL(request.url)
  if (url.pathname !== HOOK_PATH) return json({ ok: false, error: 'not_found' }, 404)
  if (request.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, 405)

  const secret = deps.config.secret?.trim()
  if (!secret || !deps.dedupe || !deps.dispatcher) {
    deps.logger.error('publish.not_configured', {
      secret: Boolean(secret),
      dedupe: Boolean(deps.dedupe),
      dispatcher: Boolean(deps.dispatcher),
    })
    return json({ ok: false, error: 'not_configured' }, 503)
  }

  const declaredLength = Number(request.headers.get('content-length') ?? '0')
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) return json({ ok: false, error: 'payload_too_large' }, 413)
  const rawBody = await request.text()
  if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) return json({ ok: false, error: 'payload_too_large' }, 413)

  const check = await verifySignature(rawBody, request.headers.get(SIGNATURE_HEADER), secret, deps.now())
  if (!check.valid) {
    deps.logger.info('publish.signature_rejected', { reason: check.reason })
    return json({ ok: false, error: 'invalid_signature' }, 401)
  }

  const dataset = request.headers.get('sanity-dataset')
  if (deps.config.dataset && dataset !== deps.config.dataset) {
    deps.logger.info('publish.ignored_dataset', { dataset })
    return json({ ok: true, ignored: 'dataset' }, 200)
  }

  const idempotencyKey = request.headers.get('idempotency-key')
  if (idempotencyKey && (await deps.dedupe.seen(idempotencyKey))) {
    deps.logger.info('publish.duplicate', { idempotencyKey })
    return json({ ok: true, duplicate: true }, 200)
  }

  const payload = {
    documentId: request.headers.get('sanity-document-id') ?? bodyField(rawBody, '_id'),
    documentType: bodyField(rawBody, '_type'),
    operation: request.headers.get('sanity-operation'),
    idempotencyKey,
  }
  const result = await deps.dispatcher.dispatch(payload)
  if (!result.ok) return json({ ok: false, error: 'dispatch_failed' }, 502)

  // Only remember the key after a successful dispatch, so a retried delivery can try again.
  if (idempotencyKey) await deps.dedupe.remember(idempotencyKey)
  deps.logger.info('publish.dispatched', {
    documentId: payload.documentId,
    documentType: payload.documentType,
    operation: payload.operation,
  })
  return json({ ok: true, dispatched: true }, 202)
}
