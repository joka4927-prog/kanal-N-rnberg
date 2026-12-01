import { afterEach, describe, expect, it, vi } from 'vitest'
import { D1LeadStore } from '../src/adapters/d1LeadStore'
import { MAX_NOTIFICATION_ATTEMPTS, PENDING_GRACE_MINUTES, runMaintenance } from '../src/application/maintenance'
import worker from '../src/index'
import { InMemoryLeadStore, MemoryLogger, RecordingNotifier } from './support/fakes'
import { createSqliteD1 } from './support/sqliteD1'

const NOW = new Date('2026-11-30T03:00:00.000Z')

function storedLead(id: string, createdAt: string) {
  return {
    id,
    createdAt,
    dedupeKey: id,
    name: 'Max',
    phone: '0911 98765',
    email: '',
    location: 'Schwabach',
    service: 'rohrreinigung' as const,
    message: '',
    pageUrl: null,
    ipHash: null,
    userAgent: null,
  }
}

describe('runMaintenance', () => {
  it('retries failed notifications and marks them sent', async () => {
    const store = new InMemoryLeadStore()
    await store.insert(storedLead('a', '2026-11-29T12:00:00.000Z'))
    await store.recordNotification('a', 'notification_failed', 'HTTP 500')
    const notifier = new RecordingNotifier()

    const result = await runMaintenance({ store, notifier, logger: new MemoryLogger(), now: NOW, retentionDays: 180 })

    expect(result).toEqual({ retried: 1, sent: 1, failed: 0, deleted: 0 })
    expect(store.leads.get('a')).toMatchObject({ notificationStatus: 'sent', notificationAttempts: 2, lastError: null })
  })

  it('counts another failed attempt and stops after the maximum', async () => {
    const store = new InMemoryLeadStore()
    await store.insert(storedLead('a', '2026-11-29T12:00:00.000Z'))
    await store.recordNotification('a', 'notification_failed', 'HTTP 500')
    const notifier = new RecordingNotifier()
    notifier.failWith = new Error('HTTP 503')
    const logger = new MemoryLogger()

    for (let run = 0; run < MAX_NOTIFICATION_ATTEMPTS + 2; run++)
      await runMaintenance({ store, notifier, logger, now: NOW, retentionDays: 180 })

    expect(store.leads.get('a')).toMatchObject({ notificationAttempts: MAX_NOTIFICATION_ATTEMPTS, lastError: 'HTTP 503' })
  })

  it('deletes leads past the retention period even without a notifier', async () => {
    const store = new InMemoryLeadStore()
    await store.insert(storedLead('old', '2026-05-01T00:00:00.000Z'))
    await store.insert(storedLead('new', '2026-11-01T00:00:00.000Z'))

    const result = await runMaintenance({ store, notifier: null, logger: new MemoryLogger(), now: NOW, retentionDays: 180 })

    expect(result.deleted).toBe(1)
    expect([...store.leads.keys()]).toEqual(['new'])
  })
})

describe('scheduled handler (D1 integration)', () => {
  it('runs retention against the D1 database', async () => {
    const db = createSqliteD1()
    const store = new D1LeadStore(db)
    await store.insert(storedLead('old', '2025-01-01T00:00:00.000Z'))
    await store.insert(storedLead('recent', '2026-11-20T00:00:00.000Z'))
    const pending: Promise<unknown>[] = []

    await worker.scheduled(
      { scheduledTime: NOW.getTime(), cron: '0 3 * * *' },
      { LEAD_API_MODE: 'development', ALLOWED_ORIGINS: 'http://localhost:4321', LEAD_RETENTION_DAYS: '30', LEADS_DB: db },
      { waitUntil: (p) => pending.push(p) },
    )
    await Promise.all(pending)

    expect(db.sqlite.prepare('SELECT id, notification_status FROM leads').all()).toEqual([
      // The pending development lead was "notified" via the log notifier during the retry pass.
      { id: 'recent', notification_status: 'sent' },
    ])
  })
})

describe('runMaintenance – retry and retention boundaries', () => {
  it('leaves retryable leads untouched when no notifier is configured', async () => {
    const store = new InMemoryLeadStore()
    await store.insert(storedLead('a', '2026-11-29T12:00:00.000Z'))
    await store.recordNotification('a', 'notification_failed', 'HTTP 500')

    const result = await runMaintenance({ store, notifier: null, logger: new MemoryLogger(), now: NOW, retentionDays: 180 })

    expect(result).toEqual({ retried: 0, sent: 0, failed: 0, deleted: 0 })
    expect(store.leads.get('a')).toMatchObject({
      notificationStatus: 'notification_failed',
      notificationAttempts: 1,
      lastError: 'HTTP 500',
    })
  })

  it('retries a pending lead only once it is older than the grace period', async () => {
    const graceMs = PENDING_GRACE_MINUTES * 60_000
    const before = (ms: number) => new Date(NOW.getTime() - ms).toISOString()
    const store = new InMemoryLeadStore()
    await store.insert(storedLead('fresh', before(60_000)))
    await store.insert(storedLead('at-grace', before(graceMs)))
    await store.insert(storedLead('stale', before(graceMs + 1)))
    const notifier = new RecordingNotifier()

    const result = await runMaintenance({ store, notifier, logger: new MemoryLogger(), now: NOW, retentionDays: 180 })

    expect(notifier.sent.map((l) => l.id)).toEqual(['stale'])
    expect(result).toEqual({ retried: 1, sent: 1, failed: 0, deleted: 0 })
    expect(store.leads.get('at-grace')).toMatchObject({ notificationStatus: 'pending', notificationAttempts: 0 })
  })

  it('counts a failed retry, logs the attempt number and stores at most 500 characters of the error', async () => {
    const store = new InMemoryLeadStore()
    await store.insert(storedLead('a', '2026-11-29T12:00:00.000Z'))
    await store.recordNotification('a', 'notification_failed', 'HTTP 500')
    const notifier = new RecordingNotifier()
    notifier.failWith = new Error('x'.repeat(600))
    const logger = new MemoryLogger()

    const result = await runMaintenance({ store, notifier, logger, now: NOW, retentionDays: 180 })

    expect(result).toEqual({ retried: 1, sent: 0, failed: 1, deleted: 0 })
    expect(store.leads.get('a')).toMatchObject({
      notificationStatus: 'notification_failed',
      notificationAttempts: 2,
      lastError: 'x'.repeat(500),
    })
    expect(logger.entries).toEqual([
      { level: 'error', event: 'lead.notification_retry_failed', data: { leadId: 'a', attempt: 2, error: 'x'.repeat(600) } },
      { level: 'info', event: 'lead.maintenance', data: { retried: 1, sent: 0, failed: 1, deleted: 0 } },
    ])
  })

  it('deletes leads created before the retention cutoff and keeps the one created exactly at it', async () => {
    const cutoff = NOW.getTime() - 30 * 24 * 60 * 60_000
    const store = new InMemoryLeadStore()
    await store.insert(storedLead('before', new Date(cutoff - 1).toISOString()))
    await store.insert(storedLead('at', new Date(cutoff).toISOString()))

    const result = await runMaintenance({ store, notifier: null, logger: new MemoryLogger(), now: NOW, retentionDays: 30 })

    expect(result.deleted).toBe(1)
    expect([...store.leads.keys()]).toEqual(['at'])
  })
})

describe('scheduled handler – incomplete configuration', () => {
  const controller = { scheduledTime: NOW.getTime(), cron: '0 3 * * *' }

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('skips maintenance and logs an error when the D1 binding is missing', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const pending: Promise<unknown>[] = []

    await worker.scheduled(
      controller,
      { LEAD_API_MODE: 'development', ALLOWED_ORIGINS: 'http://localhost:4321' },
      { waitUntil: (p) => pending.push(p) },
    )

    expect(pending).toHaveLength(0)
    expect(errors.mock.calls.map(([line]) => JSON.parse(String(line)) as unknown)).toEqual([
      { level: 'error', event: 'lead.maintenance_skipped', reason: expect.stringMatching(/\S/) },
    ])
  })

  it('still applies retention but retries nothing while production settings are missing', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined)
    const db = createSqliteD1()
    const store = new D1LeadStore(db)
    await store.insert(storedLead('old', '2026-10-01T00:00:00.000Z'))
    await store.insert(storedLead('waiting', '2026-11-29T00:00:00.000Z'))
    const pending: Promise<unknown>[] = []

    await worker.scheduled(
      controller,
      { LEAD_API_MODE: 'production', ALLOWED_ORIGINS: 'https://www.example.de', LEAD_RETENTION_DAYS: '30', LEADS_DB: db },
      { waitUntil: (p) => pending.push(p) },
    )
    await Promise.all(pending)

    expect(db.sqlite.prepare('SELECT id, notification_status, notification_attempts FROM leads').all()).toEqual([
      { id: 'waiting', notification_status: 'pending', notification_attempts: 0 },
    ])
  })
})
