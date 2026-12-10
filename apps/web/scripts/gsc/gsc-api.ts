/**
 * Search Console API (Search Analytics) for the weekly reports: overall performance and, since the
 * extension of December 2026, performance in generative AI features only (`scope: "generativeAi"`,
 * AI Overviews and AI Mode together). Read-only: the key needs the scope webmasters.readonly and the
 * service account only needs „Eingeschränkt“ (restricted) access to the property.
 *
 * No extra packages: the service-account sign-in (OAuth 2.0 JWT bearer) is signed with node:crypto.
 * Reference: https://developers.google.com/webmaster-tools/v1/searchanalytics/query (checked 2026-12-10).
 */
import { createSign } from 'node:crypto'

export const READONLY_SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly'
export const TOKEN_URL = 'https://oauth2.googleapis.com/token'
export const API_BASE = 'https://www.googleapis.com/webmasters/v3'
/** Google: generative AI data „is available starting May 18, 2026“. */
export const GENERATIVE_AI_DATA_START = '2026-05-18'
export const MAX_ROW_LIMIT = 25_000

export type SearchType = 'web' | 'webMultimodal' | 'discover' | 'image' | 'video' | 'news' | 'googleNews'
export type Scope = 'overall' | 'generativeAi'
export type Dimension = 'query' | 'page' | 'country' | 'device' | 'date' | 'searchAppearance'
/** Search types for which Google accepts `scope: "generativeAi"`. */
export const GENERATIVE_AI_TYPES: readonly SearchType[] = ['web', 'webMultimodal', 'discover']

export interface ServiceAccountKey {
  client_email: string
  private_key: string
}

export class GscApiError extends Error {
  readonly status: number
  /** Google's reason, e.g. "invalidParameter", "forbidden", "rateLimitExceeded". */
  readonly reason?: string

  // no parameter properties: node runs these scripts with type stripping only
  constructor(message: string, status: number, reason?: string) {
    super(message)
    this.name = 'GscApiError'
    this.status = status
    this.reason = reason
  }

  /** Rate limits and server errors are worth another try; everything else is a mistake in the request or access. */
  get retryable(): boolean {
    return this.status === 429 || this.status >= 500
  }
}

/** Reads the JSON key of a service account. Never echoes the key itself in an error. */
export function parseServiceAccountKey(json: string): ServiceAccountKey {
  let data: unknown
  try {
    data = JSON.parse(json)
  } catch {
    throw new Error('The key is not valid JSON (Google Cloud › service account › Keys › JSON).')
  }
  const key = data as Partial<ServiceAccountKey> & { type?: unknown }
  if (key.type !== 'service_account') throw new Error('The key is not a service-account key ("type": "service_account" missing).')
  if (typeof key.client_email !== 'string' || !key.client_email.includes('@')) throw new Error('The key has no "client_email".')
  if (typeof key.private_key !== 'string' || !key.private_key.includes('PRIVATE KEY')) throw new Error('The key has no "private_key".')
  return { client_email: key.client_email, private_key: key.private_key }
}

const base64url = (value: string | Buffer) => Buffer.from(value).toString('base64url')

/** Signed JWT for the token exchange (RS256, valid one hour). */
export function signedAssertion(key: ServiceAccountKey, nowSeconds: number, scope: string = READONLY_SCOPE): string {
  const header = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const claims = base64url(JSON.stringify({ iss: key.client_email, scope, aud: TOKEN_URL, iat: nowSeconds, exp: nowSeconds + 3600 }))
  const signature = createSign('RSA-SHA256').update(`${header}.${claims}`).sign(key.private_key)
  return `${header}.${claims}.${base64url(signature)}`
}

export type FetchLike = (
  url: string,
  init: { method: string; headers: Record<string, string>; body: string },
) => Promise<{
  ok: boolean
  status: number
  text(): Promise<string>
}>

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

/** Google's error body: { error: { code, message, errors: [{ reason }] } } (token endpoint: { error, error_description }). */
export function errorFromResponse(status: number, body: string): GscApiError {
  const data = parseJson(body) as
    { error?: string | { message?: string; errors?: { reason?: string }[]; status?: string }; error_description?: string } | undefined
  const error = data?.error
  if (typeof error === 'string') return new GscApiError(data?.error_description ?? error, status, error)
  const reason = error?.errors?.[0]?.reason ?? error?.status
  return new GscApiError(error?.message ?? `HTTP ${status}`, status, reason)
}

/** Exchanges the signed assertion for an access token. */
export async function accessToken(key: ServiceAccountKey, fetchImpl: FetchLike, nowSeconds: number): Promise<string> {
  const body = new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
    assertion: signedAssertion(key, nowSeconds),
  }).toString()
  const response = await fetchImpl(TOKEN_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body,
  })
  const text = await response.text()
  if (!response.ok) throw errorFromResponse(response.status, text)
  const token = (parseJson(text) as { access_token?: unknown } | undefined)?.access_token
  if (typeof token !== 'string' || !token) throw new GscApiError('The sign-in returned no access token.', response.status)
  return token
}

export interface DimensionFilter {
  dimension: Dimension
  operator?: 'equals' | 'notEquals' | 'contains' | 'notContains' | 'includingRegex' | 'excludingRegex'
  expression: string
}

export interface QueryRequest {
  startDate: string
  endDate: string
  dimensions: Dimension[]
  scope?: Scope
  type?: SearchType
  rowLimit?: number
  dataState?: 'final' | 'all'
  /** All filters must match (one group, groupType "and"). */
  filters?: DimensionFilter[]
}

const DATE = /^\d{4}-\d{2}-\d{2}$/
const realDate = (d: string) => DATE.test(d) && new Date(`${d}T00:00:00Z`).toISOString().slice(0, 10) === d

/** Request body for searchAnalytics.query; throws on what Google would reject or silently misread. */
export function requestBody(request: QueryRequest, startRow = 0): Record<string, unknown> {
  const { startDate, endDate, dimensions, scope = 'overall', type = 'web', rowLimit = MAX_ROW_LIMIT, dataState = 'final' } = request
  if (!realDate(startDate) || !realDate(endDate)) throw new RangeError(`Expected dates as YYYY-MM-DD: ${startDate} … ${endDate}`)
  if (startDate > endDate) throw new RangeError(`The period ends before it starts: ${startDate} … ${endDate}`)
  if (new Set(dimensions).size !== dimensions.length) throw new RangeError(`Dimension given twice: ${dimensions.join(', ')}`)
  if (!Number.isInteger(rowLimit) || rowLimit < 1 || rowLimit > MAX_ROW_LIMIT)
    throw new RangeError(`rowLimit must be between 1 and ${MAX_ROW_LIMIT}: ${rowLimit}`)
  if (!Number.isInteger(startRow) || startRow < 0) throw new RangeError(`startRow must be ≥ 0: ${startRow}`)
  if (scope === 'generativeAi') {
    if (!GENERATIVE_AI_TYPES.includes(type))
      throw new RangeError(`scope "generativeAi" exists only for ${GENERATIVE_AI_TYPES.join(', ')}, not for ${type}.`)
    if (startDate < GENERATIVE_AI_DATA_START)
      throw new RangeError(`Generative AI data starts on ${GENERATIVE_AI_DATA_START} (asked for ${startDate}).`)
  }
  const body: Record<string, unknown> = { startDate, endDate, dimensions, type, rowLimit, startRow, dataState }
  // "overall" is Google's default; it is only sent when it differs
  if (scope !== 'overall') body.scope = scope
  if (request.filters?.length)
    body.dimensionFilterGroups = [
      {
        groupType: 'and',
        filters: request.filters.map((f) => ({ dimension: f.dimension, operator: f.operator ?? 'equals', expression: f.expression })),
      },
    ]
  return body
}

export interface ApiRow {
  keys?: string[]
  clicks: number
  impressions: number
  ctr: number
  /** Not returned for scope "generativeAi". */
  position?: number
}

export interface QueryOptions {
  fetch: FetchLike
  sleep?: (ms: number) => Promise<void>
  /** Further tries after a 429 or 5xx (with doubling waits). */
  retries?: number
  retryDelayMs?: number
  /** Safety stop for paging (25,000 rows per page). */
  maxPages?: number
}

export interface QueryResult {
  rows: ApiRow[]
  aggregation?: string
  requests: number
}

/** All rows of one query: pages through startRow until a page comes back short. */
export async function queryAll(siteUrl: string, request: QueryRequest, token: string, options: QueryOptions): Promise<QueryResult> {
  const {
    fetch: fetchImpl,
    sleep = (ms) => new Promise((r) => setTimeout(r, ms)),
    retries = 3,
    retryDelayMs = 2000,
    maxPages = 40,
  } = options
  const url = `${API_BASE}/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`
  const rowLimit = request.rowLimit ?? MAX_ROW_LIMIT
  const rows: ApiRow[] = []
  let aggregation: string | undefined
  let requests = 0
  for (let page = 0; page < maxPages; page++) {
    const body = JSON.stringify(requestBody(request, rows.length))
    let data: { rows?: ApiRow[]; responseAggregationType?: string } | undefined
    for (let attempt = 0; ; attempt++) {
      requests++
      const response = await fetchImpl(url, {
        method: 'POST',
        headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
        body,
      })
      const text = await response.text()
      if (response.ok) {
        data = parseJson(text) as typeof data
        break
      }
      const error = errorFromResponse(response.status, text)
      if (!error.retryable || attempt >= retries) throw error
      await sleep(retryDelayMs * 2 ** attempt)
    }
    const batch = data?.rows ?? []
    aggregation ??= data?.responseAggregationType
    rows.push(...batch)
    if (batch.length < rowLimit) return { rows, aggregation, requests }
  }
  throw new GscApiError(`More than ${maxPages} pages of ${rowLimit} rows – query stopped.`, 0)
}

const csvField = (value: string) => (/[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value)

/**
 * Rows as CSV with English column names, the way gsc-lib (detectKind/parsePerformance) and
 * reports/seo-weekly/weekly-report.mts read Search Console exports. CTR in percent like the UI export;
 * a position column only when the rows have one (never for scope "generativeAi").
 */
export function rowsToCsv(rows: readonly ApiRow[], dimensions: readonly Dimension[]): string {
  const withPosition = rows.some((r) => r.position !== undefined)
  const header = [...dimensions, 'clicks', 'impressions', 'ctr', ...(withPosition ? ['position'] : [])]
  const lines = rows.map((r) =>
    [
      ...dimensions.map((_, i) => r.keys?.[i] ?? ''),
      String(r.clicks),
      String(r.impressions),
      `${(r.ctr * 100).toFixed(2)}%`,
      ...(withPosition ? [r.position === undefined ? '' : r.position.toFixed(2)] : []),
    ]
      .map(csvField)
      .join(','),
  )
  return `${[header.join(','), ...lines].join('\n')}\n`
}

/** Last complete days: Search Console needs two to three days to finish a day (dates in Pacific time). */
export function defaultPeriod(today: string, days = 28, lagDays = 3): { startDate: string; endDate: string } {
  if (!realDate(today)) throw new RangeError(`Expected dates as YYYY-MM-DD: ${today}`)
  if (!Number.isInteger(days) || days < 1) throw new RangeError(`days must be ≥ 1: ${days}`)
  const day = (offset: number) => new Date(Date.parse(`${today}T00:00:00Z`) - offset * 864e5).toISOString().slice(0, 10)
  return { startDate: day(lagDays + days - 1), endDate: day(lagDays) }
}
