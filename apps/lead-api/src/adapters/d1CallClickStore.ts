import type { CallClickCount, CallPlacement } from '@nsp/contracts'
import type { CallClickStore } from '../application/ports'
import type { D1DatabaseLike } from './bindings'

/** CallClickStore backed by Cloudflare D1: one row per day, path and placement, counted up in place. */
export class D1CallClickStore implements CallClickStore {
  constructor(private readonly db: D1DatabaseLike) {}

  async increment(day: string, path: string, placement: CallPlacement): Promise<void> {
    await this.db
      .prepare(
        'INSERT INTO call_clicks_daily (day, path, placement, clicks) VALUES (?1, ?2, ?3, 1) ' +
          'ON CONFLICT (day, path, placement) DO UPDATE SET clicks = clicks + 1',
      )
      .bind(day, path, placement)
      .run()
  }

  async report(from: string, to: string): Promise<CallClickCount[]> {
    const { results } = await this.db
      .prepare('SELECT day, path, placement, clicks FROM call_clicks_daily WHERE day >= ?1 AND day <= ?2 ORDER BY day, path, placement')
      .bind(from, to)
      .all<CallClickCount>()
    return results.map((r) => ({ day: r.day, path: r.path, placement: r.placement, clicks: Number(r.clicks) }))
  }

  async deleteBefore(day: string): Promise<number> {
    const result = await this.db.prepare('DELETE FROM call_clicks_daily WHERE day < ?1').bind(day).run()
    return result.meta.changes ?? 0
  }
}
