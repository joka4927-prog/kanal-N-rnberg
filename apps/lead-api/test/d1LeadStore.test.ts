import { describe, expect, it } from 'vitest'
import type { D1DatabaseLike, D1PreparedStatementLike } from '../src/adapters/bindings'
import { D1LeadStore } from '../src/adapters/d1LeadStore'
import type { NewLead } from '../src/application/ports'
import { createSqliteD1 } from './support/sqliteD1'

function lead(overrides: Partial<NewLead> = {}): NewLead {
  return {
    id: 'lead-1',
    createdAt: '2026-11-30T10:00:00.000Z',
    dedupeKey: 'key-1',
    name: 'Max Muster',
    phone: '0911 98765',
    email: '',
    location: 'Erlangen',
    service: 'kanalinspektion',
    message: '',
    pageUrl: null,
    ipHash: null,
    userAgent: null,
    ...overrides,
  }
}

describe('D1LeadStore (real migration on SQLite)', () => {
  it('inserts a lead and finds it by dedupe key', async () => {
    const store = new D1LeadStore(createSqliteD1())
    expect(await store.insert(lead())).toEqual({ inserted: true })
    expect(await store.findIdByDedupeKey('key-1')).toBe('lead-1')
    expect(await store.findIdByDedupeKey('unknown')).toBeNull()
  })

  it('reports the existing id when the dedupe key is already taken (race)', async () => {
    const store = new D1LeadStore(createSqliteD1())
    await store.insert(lead())
    expect(await store.insert(lead({ id: 'lead-2' }))).toEqual({ inserted: false, existingId: 'lead-1' })
  })

  it('rethrows a UNIQUE violation that is not a dedupe conflict (id collision)', async () => {
    const store = new D1LeadStore(createSqliteD1())
    await store.insert(lead())
    await expect(store.insert(lead({ dedupeKey: 'key-2' }))).rejects.toThrow(/UNIQUE constraint failed/)
  })

  it('rethrows other database errors instead of reporting a duplicate', async () => {
    const db = createSqliteD1()
    await new D1LeadStore(db).insert(lead())
    const failingInsert: D1PreparedStatementLike = {
      bind: () => failingInsert,
      first: async () => null,
      run: async () => {
        throw new Error('D1_ERROR: network connection lost')
      },
      all: async () => ({ results: [], success: true, meta: {} }),
    }
    const unreliable: D1DatabaseLike = { prepare: (query) => (query.trimStart().startsWith('INSERT') ? failingInsert : db.prepare(query)) }

    await expect(new D1LeadStore(unreliable).insert(lead({ id: 'lead-2' }))).rejects.toThrow('D1_ERROR: network connection lost')
  })

  it('records notification attempts and lists retryable leads', async () => {
    const store = new D1LeadStore(createSqliteD1())
    await store.insert(lead({ id: 'failed', dedupeKey: 'a' }))
    await store.insert(lead({ id: 'sent', dedupeKey: 'b' }))
    await store.insert(lead({ id: 'old-pending', dedupeKey: 'c', createdAt: '2026-11-30T09:00:00.000Z' }))
    await store.insert(lead({ id: 'fresh-pending', dedupeKey: 'd', createdAt: '2026-11-30T09:59:00.000Z' }))
    await store.insert(lead({ id: 'exhausted', dedupeKey: 'e' }))
    await store.recordNotification('failed', 'notification_failed', 'HTTP 500')
    await store.recordNotification('sent', 'sent', null)
    for (let i = 0; i < 5; i++) await store.recordNotification('exhausted', 'notification_failed', 'HTTP 500')

    const retryable = await store.listRetryable({ maxAttempts: 5, pendingBefore: '2026-11-30T09:50:00.000Z', limit: 10 })
    expect(retryable.map((l) => l.id).sort()).toEqual(['failed', 'old-pending'])
    const failed = retryable.find((l) => l.id === 'failed')!
    expect(failed).toMatchObject({
      notificationStatus: 'notification_failed',
      notificationAttempts: 1,
      lastError: 'HTTP 500',
      service: 'kanalinspektion',
    })
  })

  it('deletes leads older than the cutoff and returns the count', async () => {
    const db = createSqliteD1()
    const store = new D1LeadStore(db)
    await store.insert(lead({ id: 'old', dedupeKey: 'a', createdAt: '2026-01-01T00:00:00.000Z' }))
    await store.insert(lead({ id: 'new', dedupeKey: 'b', createdAt: '2026-11-01T00:00:00.000Z' }))
    expect(await store.deleteCreatedBefore('2026-06-01T00:00:00.000Z')).toBe(1)
    expect(db.sqlite.prepare('SELECT id FROM leads').all()).toEqual([{ id: 'new' }])
  })
})
