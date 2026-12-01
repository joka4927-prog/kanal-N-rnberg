import { LEAD_LIMITS, type LeadErrorCode, type LeadSubmission, leadSubmissionSchema, toFieldErrors } from '@nsp/contracts'
import type { LeadDependencies, NewLead } from './ports'

/** Request metadata the transport layer passes to the service. */
export interface LeadRequestContext {
  ip: string | null
  userAgent: string | null
}

export type ProcessLeadResult =
  | { ok: true; leadId: string; status: 'accepted' | 'duplicate' }
  | { ok: false; error: LeadErrorCode; fieldErrors?: Record<string, string[]> }

export const USER_AGENT_MAX_LENGTH = 300

/** The honeypot field is invisible to humans; any value means the request is automated. */
function honeypotFilled(raw: unknown): boolean {
  if (!raw || typeof raw !== 'object') return false
  const value = (raw as Record<string, unknown>).website
  if (value === undefined || value === null) return false
  return typeof value === 'string' ? value.trim() !== '' : true
}

/** Dedupe key: the client's idempotency key, otherwise phone + service + message + UTC day. */
export async function computeDedupeKey(submission: LeadSubmission, now: Date, deps: Pick<LeadDependencies, 'hasher'>): Promise<string> {
  if (submission.idempotencyKey) return deps.hasher.sha256(`idem:${submission.idempotencyKey.toLowerCase()}`)
  const phoneDigits = submission.phone.replace(/\D/g, '')
  const message = submission.message.trim().toLowerCase().replace(/\s+/g, ' ')
  const day = now.toISOString().slice(0, 10)
  return deps.hasher.sha256(`content:${phoneDigits}|${submission.service}|${message}|${day}`)
}

/**
 * Application service: validates an inquiry, applies abuse protection,
 * stores it durably and only then tries to notify the business.
 *
 * Order: configuration → honeypot → schema validation → fill time →
 * rate limit → bot verification (production) → dedupe → store → notify.
 */
export async function processLead(raw: unknown, deps: LeadDependencies, ctx: LeadRequestContext): Promise<ProcessLeadResult> {
  if (deps.mode === 'production' && (!deps.notifier || !deps.botVerifier)) {
    deps.logger.error('lead.not_configured', { reason: 'production mode without notifier or bot verifier' })
    return { ok: false, error: 'not_configured' }
  }

  if (honeypotFilled(raw)) {
    deps.logger.info('lead.rejected', { reason: 'honeypot' })
    return { ok: false, error: 'bot_check_failed' }
  }

  const parsed = leadSubmissionSchema.safeParse(raw)
  if (!parsed.success) return { ok: false, error: 'validation_failed', fieldErrors: toFieldErrors(parsed.error) }
  const submission = parsed.data
  const now = deps.clock.now()

  if (submission.startedAt !== undefined) {
    // Client clocks can run ahead; only a small, non-negative elapsed time counts as a bot signal.
    const elapsed = now.getTime() - submission.startedAt
    if (elapsed >= 0 && elapsed < LEAD_LIMITS.minFillTimeMs) {
      deps.logger.info('lead.rejected', { reason: 'fill_time', elapsedMs: elapsed })
      return { ok: false, error: 'bot_check_failed' }
    }
  }

  const ipHash = ctx.ip ? await deps.hasher.sha256(`${deps.ipHashSalt}:${ctx.ip}`) : null
  if (!(await deps.rateLimiter.allow(ipHash ?? 'unknown-ip'))) {
    deps.logger.info('lead.rejected', { reason: 'rate_limited' })
    return { ok: false, error: 'rate_limited' }
  }

  if (deps.mode === 'production' && deps.botVerifier) {
    const token = submission.turnstileToken?.trim()
    const verified = token ? await deps.botVerifier.verify(token, ctx.ip, deps.ids.newId()) : false
    if (!verified) {
      deps.logger.info('lead.rejected', { reason: token ? 'turnstile_failed' : 'turnstile_missing' })
      return { ok: false, error: 'bot_check_failed' }
    }
  }

  const dedupeKey = await computeDedupeKey(submission, now, deps)
  const existingId = await deps.store.findIdByDedupeKey(dedupeKey)
  if (existingId) {
    deps.logger.info('lead.duplicate', { leadId: existingId })
    return { ok: true, leadId: existingId, status: 'duplicate' }
  }

  const lead: NewLead = {
    id: deps.ids.newId(),
    createdAt: now.toISOString(),
    dedupeKey,
    name: submission.name,
    phone: submission.phone,
    email: submission.email,
    location: submission.location,
    service: submission.service,
    message: submission.message,
    pageUrl: submission.pageUrl ?? null,
    ipHash,
    userAgent: ctx.userAgent ? ctx.userAgent.slice(0, USER_AGENT_MAX_LENGTH) : null,
  }

  const inserted = await deps.store.insert(lead)
  if (!inserted.inserted) {
    deps.logger.info('lead.duplicate', { leadId: inserted.existingId, race: true })
    return { ok: true, leadId: inserted.existingId, status: 'duplicate' }
  }
  deps.logger.info('lead.stored', { leadId: lead.id, service: lead.service, mode: deps.mode })

  // The lead is durably stored at this point; a failed notification is retried by the cron job.
  if (deps.notifier) {
    try {
      await deps.notifier.notify(lead)
      await deps.store.recordNotification(lead.id, 'sent', null)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      deps.logger.error('lead.notification_failed', { leadId: lead.id, error: message })
      try {
        await deps.store.recordNotification(lead.id, 'notification_failed', message.slice(0, 500))
      } catch (storeError) {
        // The lead stays "pending" and is picked up by the retry job after the grace period.
        deps.logger.error('lead.notification_status_failed', {
          leadId: lead.id,
          error: storeError instanceof Error ? storeError.message : String(storeError),
        })
      }
    }
  }

  return { ok: true, leadId: lead.id, status: 'accepted' }
}
