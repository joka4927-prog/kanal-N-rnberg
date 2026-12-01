import type { DedupeStore, DispatchPayload, DispatchResult, Dispatcher, Logger } from './ports'

/** Minimal structural type of a Workers KV binding (the real KVNamespace satisfies it). */
export interface KvLike {
  get(key: string): Promise<string | null>
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>
}

export const DEDUPE_TTL_SECONDS = 86_400

/**
 * Remembers delivered idempotency keys for 24 hours. KV is eventually
 * consistent, so two deliveries within seconds may both pass; the GitHub
 * workflow's concurrency group makes such a double trigger harmless.
 */
export class KvDedupeStore implements DedupeStore {
  constructor(private readonly kv: KvLike) {}

  async seen(key: string): Promise<boolean> {
    return (await this.kv.get(`sanity:${key}`)) !== null
  }

  async remember(key: string): Promise<void> {
    await this.kv.put(`sanity:${key}`, '1', { expirationTtl: DEDUPE_TTL_SECONDS })
  }
}

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>

export const DISPATCH_EVENT_TYPE = 'sanity-publish'

/** Triggers the deploy workflow through GitHub's repository_dispatch event. */
export class GitHubDispatcher implements Dispatcher {
  constructor(
    private readonly options: { owner: string; repo: string; token: string },
    private readonly logger: Logger,
    private readonly fetchImpl: FetchLike = (input, init) => fetch(input, init),
  ) {}

  async dispatch(payload: DispatchPayload): Promise<DispatchResult> {
    const url = `https://api.github.com/repos/${encodeURIComponent(this.options.owner)}/${encodeURIComponent(this.options.repo)}/dispatches`
    try {
      const response = await this.fetchImpl(url, {
        method: 'POST',
        headers: {
          authorization: `Bearer ${this.options.token}`,
          accept: 'application/vnd.github+json',
          'x-github-api-version': '2022-11-28',
          'user-agent': 'nsp-publish-hook',
          'content-type': 'application/json',
        },
        body: JSON.stringify({ event_type: DISPATCH_EVENT_TYPE, client_payload: payload }),
      })
      if (response.status === 204) return { ok: true }
      this.logger.error('publish.dispatch_rejected', { status: response.status })
      return { ok: false, status: response.status }
    } catch (error) {
      this.logger.error('publish.dispatch_unreachable', { error: error instanceof Error ? error.message : String(error) })
      return { ok: false, status: 0 }
    }
  }
}

export class ConsoleLogger implements Logger {
  info(event: string, data: Record<string, unknown> = {}): void {
    console.log(JSON.stringify({ level: 'info', event, ...data }))
  }

  error(event: string, data: Record<string, unknown> = {}): void {
    console.error(JSON.stringify({ level: 'error', event, ...data }))
  }
}
