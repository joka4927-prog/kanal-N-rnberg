import { LEAD_ERROR_MESSAGES, LEAD_LIMITS, type LeadErrorCode, type LeadResponse } from '@nsp/contracts'
import { processLead } from '../application/processLead'
import type { LeadDependencies, Logger } from '../application/ports'
import type { LeadApiConfig } from '../config'

/**
 * HTTP adapter. Owns transport concerns only: routing, CORS, content type,
 * body size, JSON parsing and mapping results to status codes. Business rules
 * live in the application service.
 */

export const LEADS_PATH = '/v1/leads'

const ERROR_STATUS: Record<LeadErrorCode, number> = {
  validation_failed: 422,
  bot_check_failed: 400,
  rate_limited: 429,
  payload_too_large: 413,
  unsupported_media_type: 415,
  forbidden_origin: 403,
  not_configured: 503,
  internal_error: 500,
}

const SECURITY_HEADERS: Record<string, string> = {
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'content-security-policy': "default-src 'none'; frame-ancestors 'none'",
}

export interface LeadApp {
  config: LeadApiConfig
  deps: LeadDependencies | null
  logger: Logger
}

function corsHeaders(origin: string | null): Record<string, string> {
  if (!origin) return {}
  return {
    'access-control-allow-origin': origin,
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'content-type',
    'access-control-max-age': '86400',
    vary: 'Origin',
  }
}

function json(
  body: LeadResponse | Record<string, unknown>,
  status: number,
  origin: string | null,
  extra: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...SECURITY_HEADERS, ...corsHeaders(origin), ...extra },
  })
}

function errorResponse(
  error: LeadErrorCode,
  origin: string | null,
  options: { status?: number; fieldErrors?: Record<string, string[]> } = {},
): Response {
  const body: LeadResponse = { ok: false, error, message: LEAD_ERROR_MESSAGES[error] }
  if (options.fieldErrors) body.fieldErrors = options.fieldErrors
  const extra: Record<string, string> = error === 'rate_limited' ? { 'retry-after': '60' } : {}
  return json(body, options.status ?? ERROR_STATUS[error], origin, extra)
}

function plain(status: number, text: string, extra: Record<string, string> = {}): Response {
  return new Response(text, { status, headers: { 'content-type': 'text/plain; charset=utf-8', ...SECURITY_HEADERS, ...extra } })
}

/** Returns the request origin if it is on the allow-list, otherwise null. */
export function allowedOrigin(request: Request, config: LeadApiConfig): string | null {
  const origin = request.headers.get('origin')?.replace(/\/+$/, '')
  return origin && config.allowedOrigins.includes(origin) ? origin : null
}

class PayloadTooLargeError extends Error {}

/** Reads the body as text and aborts as soon as it exceeds `maxBytes`. */
export async function readBodyLimited(request: Request, maxBytes: number): Promise<string> {
  const declared = Number(request.headers.get('content-length') ?? '0')
  if (Number.isFinite(declared) && declared > maxBytes) throw new PayloadTooLargeError()
  if (!request.body) return ''
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.byteLength
    if (total > maxBytes) {
      await reader.cancel()
      throw new PayloadTooLargeError()
    }
    chunks.push(value)
  }
  const bytes = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.byteLength
  }
  return new TextDecoder().decode(bytes)
}

function clientIp(request: Request): string | null {
  return request.headers.get('cf-connecting-ip') ?? null
}

export async function handleRequest(request: Request, app: LeadApp): Promise<Response> {
  const url = new URL(request.url)

  if (url.pathname === '/health') {
    if (request.method !== 'GET') return plain(405, 'Method Not Allowed', { allow: 'GET' })
    return json({ ok: true, mode: app.config.mode, configured: app.config.missing.length === 0 }, 200, null)
  }

  if (url.pathname !== LEADS_PATH) return plain(404, 'Not Found')

  const origin = allowedOrigin(request, app.config)

  if (request.method === 'OPTIONS') {
    return origin ? new Response(null, { status: 204, headers: { ...SECURITY_HEADERS, ...corsHeaders(origin) } }) : plain(403, 'Forbidden')
  }
  if (request.method !== 'POST') return plain(405, 'Method Not Allowed', { allow: 'POST, OPTIONS' })

  // Browsers always send Origin on cross-origin POST; requests without an allowed origin are refused.
  if (!origin) return errorResponse('forbidden_origin', null)

  if (app.config.missing.length > 0 || !app.deps) {
    app.logger.error('lead.not_configured', { missing: app.config.missing })
    return errorResponse('not_configured', origin)
  }

  const contentType = request.headers.get('content-type') ?? ''
  if (!/^application\/json(\s*;|$)/i.test(contentType.trim())) return errorResponse('unsupported_media_type', origin)

  let raw: unknown
  try {
    const text = await readBodyLimited(request, LEAD_LIMITS.maxBodyBytes)
    raw = JSON.parse(text)
  } catch (error) {
    if (error instanceof PayloadTooLargeError) return errorResponse('payload_too_large', origin)
    return errorResponse('validation_failed', origin, { status: 400 })
  }

  try {
    const result = await processLead(raw, app.deps, { ip: clientIp(request), userAgent: request.headers.get('user-agent') })
    if (!result.ok) return errorResponse(result.error, origin, { fieldErrors: result.fieldErrors })
    return json(
      { ok: true, leadId: result.leadId, status: result.status, mode: app.deps.mode },
      result.status === 'accepted' ? 201 : 200,
      origin,
    )
  } catch (error) {
    app.logger.error('lead.internal_error', { error: error instanceof Error ? error.message : String(error) })
    return errorResponse('internal_error', origin)
  }
}
