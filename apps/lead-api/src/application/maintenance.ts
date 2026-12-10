import type { CallClickStore, LeadStore, Logger, Notifier } from './ports'

export const MAX_NOTIFICATION_ATTEMPTS = 5
/** A lead still "pending" after this long lost its notification (e.g. the Worker was evicted). */
export const PENDING_GRACE_MINUTES = 10
export const RETRY_BATCH_SIZE = 25

export interface MaintenanceDependencies {
  store: LeadStore
  notifier: Notifier | null
  logger: Logger
  now: Date
  retentionDays: number
}

export interface MaintenanceResult {
  retried: number
  sent: number
  failed: number
  deleted: number
}

/**
 * Daily job: retries failed notifications and deletes leads past the
 * retention period. Retention runs even when notifications are not configured.
 */
export async function runMaintenance(deps: MaintenanceDependencies): Promise<MaintenanceResult> {
  const result: MaintenanceResult = { retried: 0, sent: 0, failed: 0, deleted: 0 }

  if (deps.notifier) {
    const pendingBefore = new Date(deps.now.getTime() - PENDING_GRACE_MINUTES * 60_000).toISOString()
    const leads = await deps.store.listRetryable({
      maxAttempts: MAX_NOTIFICATION_ATTEMPTS,
      pendingBefore,
      limit: RETRY_BATCH_SIZE,
    })
    for (const lead of leads) {
      result.retried++
      try {
        await deps.notifier.notify(lead)
        await deps.store.recordNotification(lead.id, 'sent', null)
        result.sent++
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        await deps.store.recordNotification(lead.id, 'notification_failed', message.slice(0, 500))
        deps.logger.error('lead.notification_retry_failed', {
          leadId: lead.id,
          attempt: lead.notificationAttempts + 1,
          error: message,
        })
        result.failed++
      }
    }
  }

  const cutoff = new Date(deps.now.getTime() - deps.retentionDays * 24 * 60 * 60_000).toISOString()
  result.deleted = await deps.store.deleteCreatedBefore(cutoff)
  deps.logger.info('lead.maintenance', { ...result })
  return result
}

export const DEFAULT_CALL_CLICK_RETENTION_DAYS = 400

/** Daily job for the click counts: rows older than the retention period are deleted. */
export async function pruneCallClicks(deps: { store: CallClickStore; logger: Logger; now: Date; retentionDays: number }): Promise<number> {
  const cutoff = new Date(deps.now.getTime() - deps.retentionDays * 24 * 60 * 60_000).toISOString().slice(0, 10)
  const deleted = await deps.store.deleteBefore(cutoff)
  deps.logger.info('call_click.maintenance', { deleted })
  return deleted
}
