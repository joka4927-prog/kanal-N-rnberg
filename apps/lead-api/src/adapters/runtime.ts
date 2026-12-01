import type { BotVerifier, Clock, Hasher, IdGenerator, Logger, RateLimiter } from '../application/ports'
import type { RateLimitBindingLike } from './bindings'
import type { FetchLike } from './notifiers'

export const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'

/** Cloudflare Turnstile server-side validation. Network errors count as a failed check (fail closed). */
export class TurnstileVerifier implements BotVerifier {
  constructor(
    private readonly secret: string,
    private readonly logger: Logger,
    private readonly fetchImpl: FetchLike = (input, init) => fetch(input, init),
  ) {}

  async verify(token: string, remoteIp: string | null, idempotencyKey: string): Promise<boolean> {
    const body: Record<string, string> = { secret: this.secret, response: token, idempotency_key: idempotencyKey }
    if (remoteIp) body.remoteip = remoteIp
    try {
      const response = await this.fetchImpl(TURNSTILE_VERIFY_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (!response.ok) {
        this.logger.error('turnstile.http_error', { status: response.status })
        return false
      }
      const result = (await response.json()) as { success?: boolean; 'error-codes'?: string[] }
      if (!result.success) this.logger.info('turnstile.rejected', { errorCodes: result['error-codes'] ?? [] })
      return result.success === true
    } catch (error) {
      this.logger.error('turnstile.unreachable', { error: error instanceof Error ? error.message : String(error) })
      return false
    }
  }
}

/** Uses the Workers Rate Limiting binding (approximate, per Cloudflare location). */
export class BindingRateLimiter implements RateLimiter {
  constructor(private readonly binding: RateLimitBindingLike) {}

  async allow(key: string): Promise<boolean> {
    const { success } = await this.binding.limit({ key })
    return success
  }
}

/** Used only in development when no rate-limit binding exists. */
export class AllowAllRateLimiter implements RateLimiter {
  async allow(): Promise<boolean> {
    return true
  }
}

export class WebCryptoHasher implements Hasher {
  async sha256(input: string): Promise<string> {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
  }
}

export class UuidGenerator implements IdGenerator {
  newId(): string {
    return crypto.randomUUID()
  }
}

export class SystemClock implements Clock {
  now(): Date {
    return new Date()
  }
}

/** Structured JSON logs (visible in Workers Logs). Callers must never pass personal data. */
export class ConsoleLogger implements Logger {
  info(event: string, data: Record<string, unknown> = {}): void {
    console.log(JSON.stringify({ level: 'info', event, ...data }))
  }

  error(event: string, data: Record<string, unknown> = {}): void {
    console.error(JSON.stringify({ level: 'error', event, ...data }))
  }
}
