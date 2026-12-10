import type { CallClickCount, CallPlacement, LeadServiceValue } from '@nsp/contracts'

/**
 * Ports of the lead application service. Adapters for Cloudflare (D1, Rate
 * Limiting binding, Turnstile, Resend) and in-memory test doubles implement
 * them; the service itself never touches HTTP, bindings or `fetch`.
 */

export type LeadApiMode = 'development' | 'production'

export type NotificationStatus = 'pending' | 'sent' | 'notification_failed'

export interface NewLead {
  id: string
  createdAt: string
  dedupeKey: string
  name: string
  phone: string
  email: string
  location: string
  service: LeadServiceValue
  message: string
  pageUrl: string | null
  ipHash: string | null
  userAgent: string | null
}

export interface StoredLead extends NewLead {
  notificationStatus: NotificationStatus
  notificationAttempts: number
  lastError: string | null
}

export type InsertResult = { inserted: true } | { inserted: false; existingId: string }

export interface LeadStore {
  findIdByDedupeKey(dedupeKey: string): Promise<string | null>
  /** Inserts the lead; a concurrent insert with the same dedupe key reports the existing id. */
  insert(lead: NewLead): Promise<InsertResult>
  /** Records a notification attempt (increments the attempt counter). */
  recordNotification(id: string, status: Exclude<NotificationStatus, 'pending'>, error: string | null): Promise<void>
  /** Leads whose notification failed, or that stayed pending since before `pendingBefore`. */
  listRetryable(options: { maxAttempts: number; pendingBefore: string; limit: number }): Promise<StoredLead[]>
  /** Deletes leads created before `cutoff` (ISO timestamp) and returns the number removed. */
  deleteCreatedBefore(cutoff: string): Promise<number>
}

export interface Notifier {
  /** Throws when the notification could not be delivered. */
  notify(lead: NewLead): Promise<void>
}

export interface RateLimiter {
  /** Returns true when the request is within the limit. */
  allow(key: string): Promise<boolean>
}

export interface BotVerifier {
  verify(token: string, remoteIp: string | null, idempotencyKey: string): Promise<boolean>
}

export interface Clock {
  now(): Date
}

export interface IdGenerator {
  newId(): string
}

export interface Hasher {
  /** Lowercase hex SHA-256 of the UTF-8 input. */
  sha256(input: string): Promise<string>
}

export interface Logger {
  info(event: string, data?: Record<string, unknown>): void
  error(event: string, data?: Record<string, unknown>): void
}

export interface LeadDependencies {
  mode: LeadApiMode
  store: LeadStore
  /** Absent in production means "not configured" (fail closed). */
  notifier: Notifier | null
  rateLimiter: RateLimiter
  /** Required in production; ignored in development. */
  botVerifier: BotVerifier | null
  clock: Clock
  ids: IdGenerator
  hasher: Hasher
  logger: Logger
  ipHashSalt: string
}

/** Daily click counts of tel: links (no personal data; see migrations/0002_create_call_clicks.sql). */
export interface CallClickStore {
  /** Adds one click to the row of this day, path and placement. */
  increment(day: string, path: string, placement: CallPlacement): Promise<void>
  /** All rows from `from` to `to` (inclusive, YYYY-MM-DD), oldest first. */
  report(from: string, to: string): Promise<CallClickCount[]>
  /** Deletes rows of days before `day` and returns the number removed. */
  deleteBefore(day: string): Promise<number>
}

export interface CallClickDependencies {
  store: CallClickStore
  rateLimiter: RateLimiter
  hasher: Hasher
  clock: Clock
  logger: Logger
  ipHashSalt: string
}
