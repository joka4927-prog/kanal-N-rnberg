/** Ports of the publish hook. Adapters: Workers KV (dedupe) and the GitHub REST API (dispatch). */

export interface DispatchPayload {
  documentId: string | null
  documentType: string | null
  operation: string | null
  idempotencyKey: string | null
}

export type DispatchResult = { ok: true } | { ok: false; status: number }

export interface Dispatcher {
  dispatch(payload: DispatchPayload): Promise<DispatchResult>
}

export interface DedupeStore {
  /** True if a delivery with this idempotency key was already dispatched. */
  seen(key: string): Promise<boolean>
  /** Remembers a successfully dispatched delivery. */
  remember(key: string): Promise<void>
}

export interface Logger {
  info(event: string, data?: Record<string, unknown>): void
  error(event: string, data?: Record<string, unknown>): void
}
