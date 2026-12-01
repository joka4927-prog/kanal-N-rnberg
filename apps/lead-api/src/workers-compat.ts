/**
 * Compile-time proof that the real Cloudflare bindings satisfy the minimal
 * structural types used by the adapters. Only type-checked with
 * @cloudflare/workers-types (tsconfig.json); never imported at runtime.
 */
import type { D1DatabaseLike, RateLimitBindingLike } from './adapters/bindings'

export type D1Compatible = D1Database extends D1DatabaseLike ? true : false
export type RateLimitCompatible = RateLimit extends RateLimitBindingLike ? true : false

const d1Compatible: D1Compatible = true
const rateLimitCompatible: RateLimitCompatible = true
export const WORKERS_BINDINGS_COMPATIBLE = d1Compatible && rateLimitCompatible
