import { callClickSchema } from '@nsp/contracts'
import type { CallClickDependencies } from './ports'

/** Crawlers and preview bots that follow or render tel: links are not visitors. */
const BOT_USER_AGENT = /bot|crawl|spider|slurp|headless|preview|lighthouse|pagespeed|monitor/i

export type CallClickResult = { ok: true; counted: boolean } | { ok: false; error: 'validation_failed' | 'rate_limited' }

/** The calendar day in Germany, so a click at 00:30 counts for the day the visitor sees. */
export function berlinDay(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)
}

/**
 * Counts one click on a phone link: validate → ignore bots → rate limit (salted hash of the IP, never
 * stored) → add one to the day's row. Nothing about the visitor is kept.
 */
export async function recordCallClick(
  raw: unknown,
  deps: CallClickDependencies,
  ctx: { ip: string | null; userAgent: string | null },
): Promise<CallClickResult> {
  const parsed = callClickSchema.safeParse(raw)
  if (!parsed.success) return { ok: false, error: 'validation_failed' }
  if (ctx.userAgent && BOT_USER_AGENT.test(ctx.userAgent)) return { ok: true, counted: false }
  const key = ctx.ip ? await deps.hasher.sha256(`${deps.ipHashSalt}:call:${ctx.ip}`) : 'unknown-ip'
  if (!(await deps.rateLimiter.allow(`call:${key}`))) {
    deps.logger.info('call_click.rejected', { reason: 'rate_limited' })
    return { ok: false, error: 'rate_limited' }
  }
  await deps.store.increment(berlinDay(deps.clock.now()), parsed.data.path, parsed.data.placement)
  return { ok: true, counted: true }
}

const DAY = /^\d{4}-\d{2}-\d{2}$/

/** Report period from the query string: both days valid, from ≤ to, at most `maxDays` days. */
export function reportRange(from: string | null, to: string | null, maxDays: number): { from: string; to: string } | null {
  if (!from || !to || !DAY.test(from) || !DAY.test(to)) return null
  const start = Date.parse(`${from}T00:00:00Z`)
  const end = Date.parse(`${to}T00:00:00Z`)
  if (Number.isNaN(start) || Number.isNaN(end) || start > end) return null
  if ((end - start) / 86_400_000 + 1 > maxDays) return null
  return { from, to }
}
