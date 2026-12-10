import { CALL_CLICK_LIMITS } from '@nsp/contracts'
import { recordCallClick, reportRange } from '../application/recordCallClick'
import type { LeadApp } from './handler'
import { PayloadTooLargeError, SECURITY_HEADERS, allowedOrigin, clientIp, corsHeaders, plain, readBodyLimited } from './shared'

/**
 * HTTP side of the phone-click counter (owner 2026-12-10; prepared, off by default).
 *
 * POST /v1/events/call-click   – the site sends {path, placement} with fetch(keepalive, no-cors), so the body
 *                                arrives as text/plain; only allowed origins are counted.
 * GET  /v1/events/call-click/report?from=YYYY-MM-DD&to=YYYY-MM-DD
 *                              – aggregated rows for the owner, behind a bearer token, no CORS.
 */

const JSON_OR_TEXT = /^(?:application\/json|text\/plain)(\s*;|$)/i

function respond(status: number, origin: string | null, extra: Record<string, string> = {}): Response {
  return new Response(null, { status, headers: { ...SECURITY_HEADERS, ...corsHeaders(origin), ...extra } })
}

function callsReady(app: LeadApp) {
  const calls = app.calls
  if (!calls || calls.config.missing.length > 0 || !calls.deps) return null
  return { ...calls, deps: calls.deps }
}

export async function handleCallClick(request: Request, app: LeadApp): Promise<Response> {
  const origin = allowedOrigin(request, app.config)
  if (request.method === 'OPTIONS') return origin ? respond(204, origin) : plain(403, 'Forbidden')
  if (request.method !== 'POST') return plain(405, 'Method Not Allowed', { allow: 'POST, OPTIONS' })
  if (!origin) return plain(403, 'Forbidden')

  const calls = callsReady(app)
  if (!calls) return respond(503, origin)

  if (!JSON_OR_TEXT.test(request.headers.get('content-type') ?? '')) return respond(415, origin)

  let raw: unknown
  try {
    raw = JSON.parse(await readBodyLimited(request, CALL_CLICK_LIMITS.maxBodyBytes))
  } catch (error) {
    return respond(error instanceof PayloadTooLargeError ? 413 : 400, origin)
  }

  try {
    const result = await recordCallClick(raw, calls.deps, { ip: clientIp(request), userAgent: request.headers.get('user-agent') })
    if (result.ok) return respond(204, origin)
    return result.error === 'rate_limited' ? respond(429, origin, { 'retry-after': '60' }) : respond(422, origin)
  } catch (error) {
    app.logger.error('call_click.internal_error', { error: error instanceof Error ? error.message : String(error) })
    return respond(500, origin)
  }
}

/**
 * Compares two secrets through their SHA-256 hashes: an early exit of the string comparison could only
 * reveal how much of the hash matches, which says nothing about the token itself.
 */
async function sameSecret(given: string, expected: string, sha256: (value: string) => Promise<string>): Promise<boolean> {
  const [a, b] = await Promise.all([sha256(given), sha256(expected)])
  return a === b
}

export async function handleCallClickReport(request: Request, app: LeadApp): Promise<Response> {
  if (request.method !== 'GET') return plain(405, 'Method Not Allowed', { allow: 'GET' })
  const calls = callsReady(app)
  if (!calls || !calls.reportToken) return plain(503, 'Service Unavailable')

  const match = /^Bearer\s+(\S+)$/i.exec(request.headers.get('authorization') ?? '')
  if (!match || !(await sameSecret(match[1] as string, calls.reportToken, (v) => calls.deps.hasher.sha256(v)))) {
    return plain(401, 'Unauthorized', { 'www-authenticate': 'Bearer' })
  }

  const url = new URL(request.url)
  const range = reportRange(url.searchParams.get('from'), url.searchParams.get('to'), CALL_CLICK_LIMITS.maxReportDays)
  if (!range) return plain(400, `Bad Request: from and to (YYYY-MM-DD, from ≤ to, at most ${CALL_CLICK_LIMITS.maxReportDays} days)`)

  const rows = await calls.deps.store.report(range.from, range.to)
  const total = rows.reduce((sum, row) => sum + row.clicks, 0)
  return new Response(JSON.stringify({ ok: true, ...range, total, rows }), {
    status: 200,
    headers: { 'content-type': 'application/json; charset=utf-8', ...SECURITY_HEADERS },
  })
}
