/**
 * Minimal structural types for the Cloudflare bindings this Worker uses.
 * The real `D1Database` and `RateLimit` bindings satisfy them, and tests can
 * provide lightweight fakes without pulling in the Workers runtime types.
 */

export interface D1ResultLike<T = Record<string, unknown>> {
  results: T[]
  success: boolean
  meta: { changes?: number; [key: string]: unknown }
}

export interface D1PreparedStatementLike {
  bind(...values: unknown[]): D1PreparedStatementLike
  first<T = Record<string, unknown>>(): Promise<T | null>
  run<T = Record<string, unknown>>(): Promise<D1ResultLike<T>>
  all<T = Record<string, unknown>>(): Promise<D1ResultLike<T>>
}

export interface D1DatabaseLike {
  prepare(query: string): D1PreparedStatementLike
}

export interface RateLimitBindingLike {
  limit(options: { key: string }): Promise<{ success: boolean }>
}
