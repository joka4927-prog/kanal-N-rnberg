import type { LeadServiceValue } from '@nsp/contracts'
import type { InsertResult, LeadStore, NewLead, NotificationStatus, StoredLead } from '../application/ports'
import type { D1DatabaseLike } from './bindings'

interface LeadRow {
  id: string
  created_at: string
  dedupe_key: string
  name: string
  phone: string
  email: string
  location: string
  service: string
  message: string
  page_url: string | null
  ip_hash: string | null
  user_agent: string | null
  notification_status: string
  notification_attempts: number
  last_error: string | null
}

function toStoredLead(row: LeadRow): StoredLead {
  return {
    id: row.id,
    createdAt: row.created_at,
    dedupeKey: row.dedupe_key,
    name: row.name,
    phone: row.phone,
    email: row.email,
    location: row.location,
    service: row.service as LeadServiceValue,
    message: row.message,
    pageUrl: row.page_url,
    ipHash: row.ip_hash,
    userAgent: row.user_agent,
    notificationStatus: row.notification_status as NotificationStatus,
    notificationAttempts: Number(row.notification_attempts),
    lastError: row.last_error,
  }
}

function isUniqueViolation(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error)
  return /UNIQUE constraint failed/i.test(message)
}

/** LeadStore backed by Cloudflare D1 (SQLite). Uses positional parameters only. */
export class D1LeadStore implements LeadStore {
  constructor(private readonly db: D1DatabaseLike) {}

  async findIdByDedupeKey(dedupeKey: string): Promise<string | null> {
    const row = await this.db.prepare('SELECT id FROM leads WHERE dedupe_key = ?1').bind(dedupeKey).first<{ id: string }>()
    return row?.id ?? null
  }

  async insert(lead: NewLead): Promise<InsertResult> {
    try {
      await this.db
        .prepare(
          `INSERT INTO leads (id, created_at, dedupe_key, name, phone, email, location, service, message, page_url, ip_hash, user_agent, notification_status, notification_attempts)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, 'pending', 0)`,
        )
        .bind(
          lead.id,
          lead.createdAt,
          lead.dedupeKey,
          lead.name,
          lead.phone,
          lead.email,
          lead.location,
          lead.service,
          lead.message,
          lead.pageUrl,
          lead.ipHash,
          lead.userAgent,
        )
        .run()
      return { inserted: true }
    } catch (error) {
      if (!isUniqueViolation(error)) throw error
      const existingId = await this.findIdByDedupeKey(lead.dedupeKey)
      if (!existingId) throw error
      return { inserted: false, existingId }
    }
  }

  async recordNotification(id: string, status: Exclude<NotificationStatus, 'pending'>, error: string | null): Promise<void> {
    await this.db
      .prepare(
        'UPDATE leads SET notification_status = ?1, notification_attempts = notification_attempts + 1, last_error = ?2 WHERE id = ?3',
      )
      .bind(status, error, id)
      .run()
  }

  async listRetryable(options: { maxAttempts: number; pendingBefore: string; limit: number }): Promise<StoredLead[]> {
    const { results } = await this.db
      .prepare(
        `SELECT * FROM leads
         WHERE notification_attempts < ?1
           AND (notification_status = 'notification_failed' OR (notification_status = 'pending' AND created_at < ?2))
         ORDER BY created_at ASC
         LIMIT ?3`,
      )
      .bind(options.maxAttempts, options.pendingBefore, options.limit)
      .all<LeadRow>()
    return results.map(toStoredLead)
  }

  async deleteCreatedBefore(cutoff: string): Promise<number> {
    const result = await this.db.prepare('DELETE FROM leads WHERE created_at < ?1').bind(cutoff).run()
    return Number(result.meta.changes ?? 0)
  }
}
