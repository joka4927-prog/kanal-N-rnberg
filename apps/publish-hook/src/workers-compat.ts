/**
 * Compile-time proof that the real KV binding satisfies the adapter's
 * structural type. Only type-checked with @cloudflare/workers-types.
 */
import type { KvLike } from './adapters'

export type KvCompatible = KVNamespace extends KvLike ? true : false
const kvCompatible: KvCompatible = true
export const WORKERS_BINDINGS_COMPATIBLE = kvCompatible
