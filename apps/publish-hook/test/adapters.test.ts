import { afterEach, describe, expect, it, vi } from 'vitest'
import { ConsoleLogger, DEDUPE_TTL_SECONDS, DISPATCH_EVENT_TYPE, GitHubDispatcher, KvDedupeStore, type FetchLike } from '../src/adapters'
import type { DispatchPayload } from '../src/ports'
import { MemoryKv, RecordingLogger } from './support'

const PAYLOAD: DispatchPayload = {
  documentId: 'city-fuerth',
  documentType: 'cityLandingPage',
  operation: 'update',
  idempotencyKey: 'evt-1',
}
const OPTIONS = { owner: 'acme', repo: 'site', token: 'ghp_secret' }

function recordingFetch(response: () => Response) {
  const calls: { url: string; init: RequestInit | undefined }[] = []
  const fetchImpl: FetchLike = async (url, init) => {
    calls.push({ url, init })
    return response()
  }
  return { calls, fetchImpl }
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('KvDedupeStore', () => {
  it('namespaces keys and keeps them for 24 hours', async () => {
    const kv = new MemoryKv()
    const store = new KvDedupeStore(kv)

    expect(await store.seen('evt-1')).toBe(false)
    await store.remember('evt-1')

    expect(DEDUPE_TTL_SECONDS).toBe(86_400)
    expect(kv.data.get('sanity:evt-1')).toEqual({ value: '1', ttl: 86_400 })
    expect(await store.seen('evt-1')).toBe(true)
    expect(await store.seen('evt-2')).toBe(false)
    expect(kv.reads).toEqual(['sanity:evt-1', 'sanity:evt-1', 'sanity:evt-2'])
  })
})

describe('GitHubDispatcher', () => {
  it('posts a JSON repository_dispatch request with the GitHub API headers', async () => {
    const { calls, fetchImpl } = recordingFetch(() => new Response(null, { status: 204 }))
    const dispatcher = new GitHubDispatcher(OPTIONS, new RecordingLogger(), fetchImpl)

    expect(await dispatcher.dispatch(PAYLOAD)).toEqual({ ok: true })
    expect(calls).toHaveLength(1)
    expect(calls[0]?.init?.method).toBe('POST')
    expect(calls[0]?.init?.headers).toEqual({
      authorization: 'Bearer ghp_secret',
      accept: 'application/vnd.github+json',
      'x-github-api-version': '2022-11-28',
      'user-agent': 'nsp-publish-hook',
      'content-type': 'application/json',
    })
    expect(JSON.parse(String(calls[0]?.init?.body))).toEqual({ event_type: 'sanity-publish', client_payload: PAYLOAD })
  })

  it('uses the event type the deploy workflow listens for (deploy.yml: repository_dispatch types)', () => {
    expect(DISPATCH_EVENT_TYPE).toBe('sanity-publish')
  })

  it('encodes owner and repository in the URL', async () => {
    const { calls, fetchImpl } = recordingFetch(() => new Response(null, { status: 204 }))
    await new GitHubDispatcher({ owner: 'my org', repo: 'site/../x', token: 't' }, new RecordingLogger(), fetchImpl).dispatch(PAYLOAD)
    expect(calls[0]?.url).toBe('https://api.github.com/repos/my%20org/site%2F..%2Fx/dispatches')
  })

  it('treats every status other than 204 as a failure and logs it', async () => {
    for (const status of [200, 401, 404, 422, 500]) {
      const logger = new RecordingLogger()
      const { fetchImpl } = recordingFetch(() => new Response('{}', { status }))
      expect(await new GitHubDispatcher(OPTIONS, logger, fetchImpl).dispatch(PAYLOAD)).toEqual({ ok: false, status })
      expect(logger.entries).toEqual([{ level: 'error', event: 'publish.dispatch_rejected', data: { status } }])
    }
  })

  it('reports network failures with status 0 and logs the error without the token', async () => {
    for (const [thrown, message] of [
      [new Error('offline'), 'offline'],
      ['socket hang up', 'socket hang up'],
    ] as const) {
      const logger = new RecordingLogger()
      const dispatcher = new GitHubDispatcher(OPTIONS, logger, async () => {
        throw thrown
      })
      expect(await dispatcher.dispatch(PAYLOAD)).toEqual({ ok: false, status: 0 })
      expect(logger.entries).toEqual([{ level: 'error', event: 'publish.dispatch_unreachable', data: { error: message } }])
      expect(JSON.stringify(logger.entries)).not.toContain('ghp_secret')
    }
  })

  it('uses the global fetch when no fetch implementation is injected', async () => {
    const globalFetch = vi.fn(async () => new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', globalFetch)

    expect(await new GitHubDispatcher(OPTIONS, new RecordingLogger()).dispatch(PAYLOAD)).toEqual({ ok: true })
    expect(globalFetch).toHaveBeenCalledWith(
      'https://api.github.com/repos/acme/site/dispatches',
      expect.objectContaining({ method: 'POST' }),
    )
  })
})

describe('ConsoleLogger', () => {
  it('writes info events as one JSON line to console.log', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined)
    const logger = new ConsoleLogger()

    logger.info('publish.dispatched', { documentId: 'city-fuerth' })
    logger.info('publish.ping')

    expect(log.mock.calls.map(([line]) => JSON.parse(String(line)))).toEqual([
      { level: 'info', event: 'publish.dispatched', documentId: 'city-fuerth' },
      { level: 'info', event: 'publish.ping' },
    ])
  })

  it('writes error events as one JSON line to console.error', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const logger = new ConsoleLogger()

    logger.error('publish.dispatch_rejected', { status: 500 })
    logger.error('publish.not_configured')

    expect(error.mock.calls.map(([line]) => JSON.parse(String(line)))).toEqual([
      { level: 'error', event: 'publish.dispatch_rejected', status: 500 },
      { level: 'error', event: 'publish.not_configured' },
    ])
  })
})
