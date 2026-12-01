import type { LeadSubmissionInput } from '@nsp/contracts'
import type {
  BotVerifier,
  InsertResult,
  LeadDependencies,
  LeadStore,
  Logger,
  NewLead,
  NotificationStatus,
  Notifier,
  RateLimiter,
  StoredLead,
} from '../../src/application/ports'
import { WebCryptoHasher } from '../../src/adapters/runtime'

export const NOW = new Date('2026-11-30T10:00:00.000Z')

export class InMemoryLeadStore implements LeadStore {
  readonly leads = new Map<string, StoredLead>()

  async findIdByDedupeKey(dedupeKey: string): Promise<string | null> {
    for (const lead of this.leads.values()) if (lead.dedupeKey === dedupeKey) return lead.id
    return null
  }

  async insert(lead: NewLead): Promise<InsertResult> {
    const existingId = await this.findIdByDedupeKey(lead.dedupeKey)
    if (existingId) return { inserted: false, existingId }
    this.leads.set(lead.id, { ...lead, notificationStatus: 'pending', notificationAttempts: 0, lastError: null })
    return { inserted: true }
  }

  async recordNotification(id: string, status: Exclude<NotificationStatus, 'pending'>, error: string | null): Promise<void> {
    const lead = this.leads.get(id)
    if (!lead) return
    this.leads.set(id, { ...lead, notificationStatus: status, notificationAttempts: lead.notificationAttempts + 1, lastError: error })
  }

  async listRetryable(options: { maxAttempts: number; pendingBefore: string; limit: number }): Promise<StoredLead[]> {
    return [...this.leads.values()]
      .filter(
        (l) =>
          l.notificationAttempts < options.maxAttempts &&
          (l.notificationStatus === 'notification_failed' || (l.notificationStatus === 'pending' && l.createdAt < options.pendingBefore)),
      )
      .slice(0, options.limit)
  }

  async deleteCreatedBefore(cutoff: string): Promise<number> {
    let deleted = 0
    for (const [id, lead] of this.leads)
      if (lead.createdAt < cutoff) {
        this.leads.delete(id)
        deleted++
      }
    return deleted
  }
}

export class RecordingNotifier implements Notifier {
  readonly sent: NewLead[] = []
  failWith: Error | null = null

  async notify(lead: NewLead): Promise<void> {
    if (this.failWith) throw this.failWith
    this.sent.push(lead)
  }
}

export class CountingRateLimiter implements RateLimiter {
  readonly keys: string[] = []
  constructor(private readonly maxPerKey = Number.POSITIVE_INFINITY) {}

  async allow(key: string): Promise<boolean> {
    this.keys.push(key)
    return this.keys.filter((k) => k === key).length <= this.maxPerKey
  }
}

export class StubBotVerifier implements BotVerifier {
  readonly calls: { token: string; remoteIp: string | null }[] = []
  constructor(private readonly result: boolean) {}

  async verify(token: string, remoteIp: string | null): Promise<boolean> {
    this.calls.push({ token, remoteIp })
    return this.result
  }
}

export class MemoryLogger implements Logger {
  readonly entries: { level: 'info' | 'error'; event: string; data?: Record<string, unknown> }[] = []
  info(event: string, data?: Record<string, unknown>): void {
    this.entries.push({ level: 'info', event, data })
  }
  error(event: string, data?: Record<string, unknown>): void {
    this.entries.push({ level: 'error', event, data })
  }
  /** Everything that was logged, serialized – used to assert no personal data leaks into logs. */
  dump(): string {
    return JSON.stringify(this.entries)
  }
}

export function sequentialIds(prefix = 'lead') {
  let n = 0
  return { newId: () => `${prefix}-${++n}` }
}

export interface TestDeps extends LeadDependencies {
  store: InMemoryLeadStore
  notifier: RecordingNotifier | null
  rateLimiter: CountingRateLimiter
  logger: MemoryLogger
}

export function makeDeps(overrides: Partial<LeadDependencies> = {}): TestDeps {
  return {
    mode: 'development',
    store: new InMemoryLeadStore(),
    notifier: new RecordingNotifier(),
    rateLimiter: new CountingRateLimiter(),
    botVerifier: null,
    clock: { now: () => NOW },
    ids: sequentialIds(),
    hasher: new WebCryptoHasher(),
    logger: new MemoryLogger(),
    ipHashSalt: 'test-salt',
    ...overrides,
  } as TestDeps
}

export function validSubmission(overrides: Partial<LeadSubmissionInput> = {}): LeadSubmissionInput {
  return {
    name: 'Erika Mustermann',
    phone: '0911 123456',
    email: 'erika@example.org',
    location: '90762 Fürth',
    service: 'abflussreinigung',
    message: 'Der Küchenabfluss läuft seit gestern nicht mehr ab.',
    privacyAccepted: true,
    website: '',
    startedAt: NOW.getTime() - 30_000,
    ...overrides,
  }
}
