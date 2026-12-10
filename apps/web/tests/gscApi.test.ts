import { createVerify, generateKeyPairSync } from 'node:crypto'
import { describe, expect, it, vi } from 'vitest'
import {
  GENERATIVE_AI_DATA_START,
  GscApiError,
  MAX_ROW_LIMIT,
  READONLY_SCOPE,
  TOKEN_URL,
  accessToken,
  defaultPeriod,
  errorFromResponse,
  parseServiceAccountKey,
  queryAll,
  requestBody,
  rowsToCsv,
  signedAssertion,
  type ApiRow,
  type FetchLike,
} from '../scripts/gsc/gsc-api'
import { fetchAll, lastCompleteWeek, plan } from '../scripts/gsc/gsc-fetch-plan'
import { detectKind, parseCsv, parsePerformance } from '../scripts/gsc/gsc-lib'

const { privateKey, publicKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  publicKeyEncoding: { type: 'spki', format: 'pem' },
})
const KEY = { client_email: 'reports@example.iam.gserviceaccount.com', private_key: privateKey }

type Call = { url: string; init: Parameters<FetchLike>[1] }
function fakeFetch(...responses: { status: number; body: unknown }[]) {
  const calls: Call[] = []
  const fn: FetchLike = async (url, init) => {
    calls.push({ url, init })
    const next = responses.shift()
    if (!next) throw new Error('no more responses')
    return {
      ok: next.status >= 200 && next.status < 300,
      status: next.status,
      text: async () => (typeof next.body === 'string' ? next.body : JSON.stringify(next.body)),
    }
  }
  return { fn, calls }
}
const googleError = (code: number, reason: string, message = `${reason} message`) => ({
  status: code,
  body: { error: { code, message, errors: [{ domain: 'global', reason, message }] } },
})
const rows = (n: number, from = 0): ApiRow[] =>
  Array.from({ length: n }, (_, i) => ({
    keys: [`https://kanalreinigung-zentrale.de/p${from + i}/`],
    clicks: 1,
    impressions: 10,
    ctr: 0.1,
    position: 3,
  }))
const noSleep = async () => {}

describe('parseServiceAccountKey', () => {
  const valid = { type: 'service_account', client_email: KEY.client_email, private_key: privateKey }

  it('reads e-mail and key of a service-account file', () => {
    expect(parseServiceAccountKey(JSON.stringify(valid))).toEqual(KEY)
  })

  it.each([
    ['not JSON', '{', /not valid JSON/],
    ['another key type', JSON.stringify({ ...valid, type: 'authorized_user' }), /not a service-account key/],
    ['no e-mail', JSON.stringify({ ...valid, client_email: 'none' }), /client_email/],
    ['no private key', JSON.stringify({ ...valid, private_key: 'abc' }), /private_key/],
  ])('rejects %s without echoing the key', (_, json, message) => {
    expect(() => parseServiceAccountKey(json)).toThrow(message)
    try {
      parseServiceAccountKey(json)
    } catch (error) {
      expect((error as Error).message).not.toContain('PRIVATE KEY')
    }
  })
})

describe('signedAssertion', () => {
  it('is an RS256 JWT for the read-only scope, valid one hour, verifiable with the public key', () => {
    const jwt = signedAssertion(KEY, 1_800_000_000)
    const [header, claims, signature] = jwt.split('.')
    expect(JSON.parse(Buffer.from(header!, 'base64url').toString())).toEqual({ alg: 'RS256', typ: 'JWT' })
    expect(JSON.parse(Buffer.from(claims!, 'base64url').toString())).toEqual({
      iss: KEY.client_email,
      scope: READONLY_SCOPE,
      aud: TOKEN_URL,
      iat: 1_800_000_000,
      exp: 1_800_003_600,
    })
    const valid = createVerify('RSA-SHA256').update(`${header}.${claims}`).verify(publicKey, Buffer.from(signature!, 'base64url'))
    expect(valid).toBe(true)
  })
})

describe('errorFromResponse', () => {
  it('reads Google API errors (code, message, reason)', () => {
    const error = errorFromResponse(403, JSON.stringify(googleError(403, 'forbidden', 'User does not have sufficient permission').body))
    expect(error).toBeInstanceOf(GscApiError)
    expect(error).toMatchObject({ status: 403, reason: 'forbidden', message: 'User does not have sufficient permission' })
  })

  it('falls back to the status text of an error without errors[]', () => {
    expect(errorFromResponse(400, JSON.stringify({ error: { message: 'Bad', status: 'INVALID_ARGUMENT' } }))).toMatchObject({
      reason: 'INVALID_ARGUMENT',
      message: 'Bad',
    })
  })

  it('reads token endpoint errors (error, error_description)', () => {
    expect(errorFromResponse(400, JSON.stringify({ error: 'invalid_grant', error_description: 'Invalid JWT Signature.' }))).toMatchObject({
      status: 400,
      reason: 'invalid_grant',
      message: 'Invalid JWT Signature.',
    })
    expect(errorFromResponse(401, JSON.stringify({ error: 'unauthorized_client' })).message).toBe('unauthorized_client')
  })

  it('names the status when the body is not JSON', () => {
    expect(errorFromResponse(502, '<html>Bad Gateway</html>')).toMatchObject({ status: 502, message: 'HTTP 502', reason: undefined })
  })

  it.each([
    [429, true],
    [500, true],
    [503, true],
    [499, false],
    [400, false],
    [401, false],
    [403, false],
  ])('status %i retryable: %s', (status, retryable) => {
    expect(new GscApiError('x', status).retryable).toBe(retryable)
  })
})

describe('accessToken', () => {
  it('exchanges a signed assertion for a token', async () => {
    const { fn, calls } = fakeFetch({ status: 200, body: { access_token: 'ya29.token', expires_in: 3599 } })
    await expect(accessToken(KEY, fn, 1_800_000_000)).resolves.toBe('ya29.token')
    expect(calls[0]!.url).toBe(TOKEN_URL)
    const form = new URLSearchParams(calls[0]!.init.body)
    expect(form.get('grant_type')).toBe('urn:ietf:params:oauth:grant-type:jwt-bearer')
    expect(form.get('assertion')).toBe(signedAssertion(KEY, 1_800_000_000))
    expect(calls[0]!.init.headers['content-type']).toBe('application/x-www-form-urlencoded')
  })

  it('reports a refused sign-in with Google’s reason', async () => {
    const { fn } = fakeFetch({ status: 400, body: { error: 'invalid_grant', error_description: 'Invalid JWT Signature.' } })
    await expect(accessToken(KEY, fn, 1)).rejects.toMatchObject({ status: 400, reason: 'invalid_grant' })
  })

  it('rejects an answer without a token', async () => {
    const { fn } = fakeFetch({ status: 200, body: { token_type: 'Bearer' } })
    await expect(accessToken(KEY, fn, 1)).rejects.toThrow(/no access token/)
  })
})

describe('requestBody', () => {
  const base = { startDate: '2026-12-02', endDate: '2026-12-08', dimensions: ['page' as const] }

  it('sends web, final data and the largest page by default, without the default scope', () => {
    expect(requestBody(base)).toEqual({ ...base, type: 'web', rowLimit: MAX_ROW_LIMIT, startRow: 0, dataState: 'final' })
  })

  it('adds scope generativeAi and a Germany filter', () => {
    expect(requestBody({ ...base, scope: 'generativeAi', filters: [{ dimension: 'country', expression: 'deu' }] }, 50)).toMatchObject({
      scope: 'generativeAi',
      startRow: 50,
      dimensionFilterGroups: [{ groupType: 'and', filters: [{ dimension: 'country', operator: 'equals', expression: 'deu' }] }],
    })
  })

  it('allows generativeAi from its first day and for web, webMultimodal and discover only', () => {
    expect(requestBody({ ...base, startDate: GENERATIVE_AI_DATA_START, scope: 'generativeAi' }).startDate).toBe('2026-05-18')
    expect(requestBody({ ...base, scope: 'generativeAi', type: 'discover' }).type).toBe('discover')
    expect(() => requestBody({ ...base, startDate: '2026-05-17', scope: 'generativeAi' })).toThrow(/starts on 2026-05-18/)
    expect(() => requestBody({ ...base, scope: 'generativeAi', type: 'image' })).toThrow(/only for web, webMultimodal, discover/)
    // overall data has no such start
    expect(requestBody({ ...base, startDate: '2026-01-01' }).startDate).toBe('2026-01-01')
  })

  it.each([
    [{ startDate: '2026-02-30' }, /YYYY-MM-DD/],
    [{ endDate: '8.12.2026' }, /YYYY-MM-DD/],
    [{ startDate: '2026-12-09' }, /ends before it starts/],
    [{ dimensions: ['page', 'page'] }, /twice/],
    [{ rowLimit: 0 }, /rowLimit/],
    [{ rowLimit: MAX_ROW_LIMIT + 1 }, /rowLimit/],
    [{ rowLimit: 1.5 }, /rowLimit/],
  ])('rejects %o', (change, message) => {
    expect(() => requestBody({ ...base, ...(change as object) })).toThrow(message)
  })

  it('accepts the limits themselves', () => {
    expect(requestBody({ ...base, startDate: '2026-12-08', rowLimit: 1 }).rowLimit).toBe(1)
    expect(() => requestBody(base, -1)).toThrow(/startRow/)
  })
})

describe('queryAll', () => {
  const site = 'sc-domain:kanalreinigung-zentrale.de'
  const request = { startDate: '2026-12-02', endDate: '2026-12-08', dimensions: ['page' as const], rowLimit: 2 }

  it('asks once when the first page is short, with the token and the encoded property', async () => {
    const { fn, calls } = fakeFetch({ status: 200, body: { rows: rows(1), responseAggregationType: 'byPage' } })
    const result = await queryAll(site, request, 'tok', { fetch: fn })
    expect(result).toMatchObject({ requests: 1, aggregation: 'byPage' })
    expect(result.rows).toHaveLength(1)
    expect(calls[0]!.url).toBe(
      'https://www.googleapis.com/webmasters/v3/sites/sc-domain%3Akanalreinigung-zentrale.de/searchAnalytics/query',
    )
    expect(calls[0]!.init.headers.authorization).toBe('Bearer tok')
  })

  it('pages through startRow until a page comes back short', async () => {
    const { fn, calls } = fakeFetch(
      { status: 200, body: { rows: rows(2) } },
      { status: 200, body: { rows: rows(2, 2) } },
      { status: 200, body: {} },
    )
    const result = await queryAll(site, request, 'tok', { fetch: fn })
    expect(result.rows).toHaveLength(4)
    expect(calls.map((c) => JSON.parse(c.init.body).startRow)).toEqual([0, 2, 4])
  })

  it('waits and tries again after 429 and 5xx, with doubling waits', async () => {
    const sleep = vi.fn(noSleep)
    const { fn } = fakeFetch(googleError(429, 'rateLimitExceeded'), googleError(503, 'backendError'), {
      status: 200,
      body: { rows: rows(1) },
    })
    const result = await queryAll(site, request, 'tok', { fetch: fn, sleep, retryDelayMs: 100 })
    expect(result).toMatchObject({ requests: 3 })
    expect(sleep.mock.calls).toEqual([[100], [200]])
  })

  it('gives up after the last retry', async () => {
    const { fn } = fakeFetch(googleError(429, 'rateLimitExceeded'), googleError(429, 'rateLimitExceeded'))
    await expect(queryAll(site, request, 'tok', { fetch: fn, sleep: noSleep, retries: 1 })).rejects.toMatchObject({ status: 429 })
  })

  it.each([400, 401, 403])('does not retry %i', async (status) => {
    const sleep = vi.fn(noSleep)
    const { fn, calls } = fakeFetch(googleError(status, 'x'))
    await expect(queryAll(site, request, 'tok', { fetch: fn, sleep })).rejects.toMatchObject({ status })
    expect(calls).toHaveLength(1)
    expect(sleep).not.toHaveBeenCalled()
  })

  it('stops paging at the safety limit', async () => {
    const { fn } = fakeFetch({ status: 200, body: { rows: rows(2) } }, { status: 200, body: { rows: rows(2) } })
    await expect(queryAll(site, request, 'tok', { fetch: fn, maxPages: 2 })).rejects.toThrow(/More than 2 pages/)
  })
})

describe('rowsToCsv', () => {
  it('writes a file the report import recognises, CTR in percent', () => {
    const csv = rowsToCsv(rows(2), ['page'])
    expect(csv.split('\n')[0]).toBe('page,clicks,impressions,ctr,position')
    expect(csv).toContain('https://kanalreinigung-zentrale.de/p0/,1,10,10.00%,3.00')
    const table = parseCsv(csv)
    expect(detectKind(table[0]!)).toBe('pages')
    expect(parsePerformance(table)[1]).toEqual({ page: 'https://kanalreinigung-zentrale.de/p1/', clicks: 1, impressions: 10, position: 3 })
  })

  it('leaves out the position column for AI rows and quotes commas and quotes', () => {
    const csv = rowsToCsv(
      [
        { keys: ['rohr "verstopft", was tun', 'deu'], clicks: 0, impressions: 3, ctr: 0 },
        { clicks: 1, impressions: 1, ctr: 1 },
      ],
      ['query', 'country'],
    )
    expect(csv).toBe('query,country,clicks,impressions,ctr\n"rohr ""verstopft"", was tun",deu,0,3,0.00%\n,,1,1,100.00%\n')
    expect(parseCsv(csv)[1]![0]).toBe('rohr "verstopft", was tun')
  })

  it('keeps an empty cell for a row without position next to rows with one', () => {
    expect(rowsToCsv([{ keys: ['a'], clicks: 0, impressions: 1, ctr: 0 }, ...rows(1)], ['page']).split('\n')[1]).toBe('a,0,1,0.00%,')
  })
})

describe('defaultPeriod', () => {
  it('ends three days back and covers the given number of days', () => {
    expect(defaultPeriod('2026-12-10')).toEqual({ startDate: '2026-11-10', endDate: '2026-12-07' })
    expect(defaultPeriod('2026-12-10', 1, 0)).toEqual({ startDate: '2026-12-10', endDate: '2026-12-10' })
  })

  it('rejects a wrong date and fewer than one day', () => {
    expect(() => defaultPeriod('10.12.2026')).toThrow(/YYYY-MM-DD/)
    expect(() => defaultPeriod('2026-12-10', 0)).toThrow(/days/)
  })
})

describe('plan', () => {
  it('asks per scope for the files of a manual export plus query × page rows', () => {
    const sets = plan(['overall', 'generativeAi'], true)
    expect(sets.map((s) => `${s.folder}/${s.file}`)).toEqual([
      'overall/Dates.csv',
      'overall/Pages.csv',
      'overall/Queries.csv',
      'overall/Devices.csv',
      'overall/Countries.csv',
      'overall-detail/QueryPage.csv',
      'generativeAi/Dates.csv',
      'generativeAi/Pages.csv',
      'generativeAi/Queries.csv',
      'generativeAi/Devices.csv',
      'generativeAi/Countries.csv',
      'generativeAi-detail/QueryPage.csv',
    ])
    expect(sets.filter((s) => !s.germany).map((s) => `${s.folder}/${s.file}`)).toEqual([
      'overall/Countries.csv',
      'generativeAi/Countries.csv',
    ])
    expect(plan(['overall'], false).every((s) => !s.germany)).toBe(true)
  })
})

describe('fetchAll', () => {
  const period = { startDate: '2026-12-02', endDate: '2026-12-08' }
  const one = (scope: 'overall' | 'generativeAi', file: string, germany = true) => plan([scope], germany).filter((s) => s.file === file)
  const ok = { status: 200, body: { rows: rows(1) } }

  it('writes the files and a filter line „Germany“ when every file is filtered', async () => {
    const { fn, calls } = fakeFetch(ok, ok)
    const outcome = await fetchAll(
      'sc-domain:x',
      period,
      [...one('generativeAi', 'Pages.csv'), ...one('generativeAi', 'Countries.csv')],
      'tok',
      { fetch: fn },
    )
    expect(Object.keys(outcome.files).sort()).toEqual(['generativeAi/Countries.csv', 'generativeAi/Filters.csv', 'generativeAi/Pages.csv'])
    expect(outcome.files['generativeAi/Filters.csv']).toContain('Country,Germany')
    expect(outcome.files['generativeAi/Filters.csv']).toContain('Scope,generativeAi')
    expect(JSON.parse(calls[0]!.init.body)).toMatchObject({
      scope: 'generativeAi',
      dimensionFilterGroups: [{ filters: [{ expression: 'deu' }] }],
    })
    expect(JSON.parse(calls[1]!.init.body).dimensionFilterGroups).toBeUndefined()
    expect(outcome.results.map((r) => [r.path, r.status, r.filtered])).toEqual([
      ['generativeAi/Pages.csv', 'ok', true],
      ['generativeAi/Countries.csv', 'ok', false],
    ])
  })

  it('asks again without the country filter after a 400 and says so', async () => {
    const { fn, calls } = fakeFetch(googleError(400, 'invalidParameter', 'filter not supported'), ok)
    const outcome = await fetchAll('sc-domain:x', period, one('generativeAi', 'Queries.csv'), 'tok', { fetch: fn })
    expect(calls).toHaveLength(2)
    expect(outcome.results[0]).toMatchObject({ status: 'ok', filtered: false, note: expect.stringContaining('filter not supported') })
    expect(outcome.files['generativeAi/Filters.csv']).toContain('Country,all countries')
  })

  it('marks a combination Google refuses twice as unsupported and goes on', async () => {
    const { fn } = fakeFetch(
      googleError(400, 'invalidParameter', 'query not supported'),
      googleError(400, 'invalidParameter', 'query not supported'),
      ok,
    )
    const outcome = await fetchAll(
      'sc-domain:x',
      period,
      [...one('generativeAi', 'Queries.csv'), ...one('generativeAi', 'Pages.csv')],
      'tok',
      { fetch: fn },
    )
    expect(outcome.results[0]).toMatchObject({ status: 'unsupported', rows: 0, note: 'query not supported' })
    expect(outcome.files['generativeAi/Queries.csv']).toBeUndefined()
    expect(outcome.files['generativeAi/Filters.csv']).toContain('Country,Germany')
  })

  it('says „mixed“ when only some files are filtered', async () => {
    const { fn } = fakeFetch(ok, googleError(400, 'invalidParameter'), ok)
    const outcome = await fetchAll('sc-domain:x', period, [...one('overall', 'Pages.csv'), ...one('overall', 'Devices.csv')], 'tok', {
      fetch: fn,
    })
    expect(outcome.files['overall/Filters.csv']).toContain('mixed')
  })

  it('stops on missing access and on other failures', async () => {
    const denied = fakeFetch(googleError(403, 'forbidden'))
    await expect(fetchAll('sc-domain:x', period, one('overall', 'Pages.csv'), 'tok', { fetch: denied.fn })).rejects.toMatchObject({
      status: 403,
    })
    const broken: FetchLike = async () => {
      throw new TypeError('fetch failed')
    }
    await expect(fetchAll('sc-domain:x', period, one('overall', 'Pages.csv'), 'tok', { fetch: broken })).rejects.toThrow('fetch failed')
  })

  it('writes all countries when asked without the filter', async () => {
    const { fn, calls } = fakeFetch(ok)
    const outcome = await fetchAll('sc-domain:x', period, one('overall', 'Pages.csv', false), 'tok', { fetch: fn, type: 'web' })
    expect(JSON.parse(calls[0]!.init.body).dimensionFilterGroups).toBeUndefined()
    expect(outcome.files['overall/Filters.csv']).toContain('Country,all countries')
  })
})

describe('lastCompleteWeek', () => {
  it.each([
    ['2026-12-17', '2026-12-09', '2026-12-15'], // Thursday after the week
    ['2026-12-20', '2026-12-09', '2026-12-15'],
    ['2026-12-16', '2026-12-02', '2026-12-08'], // Wednesday: the Tuesday before is only one day old
    ['2026-12-15', '2026-12-02', '2026-12-08'],
  ])('%s → %s … %s', (today, startDate, endDate) => {
    expect(lastCompleteWeek(today)).toEqual({ startDate, endDate })
  })

  it('rejects a date in another format', () => {
    expect(() => lastCompleteWeek('17.12.2026')).toThrow(/YYYY-MM-DD/)
  })
})
