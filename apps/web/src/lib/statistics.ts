import { PUBLIC_CALL_TRACKING_URL, PUBLIC_CF_BEACON_TOKEN } from 'astro:env/client'
import { parseStatisticsConfig, statisticsEnabled as enabled, type StatisticsConfig } from './statisticsRules'

/**
 * Consent-based statistics (owner 2026-12-10: prepared, NOT active). Two optional parts, each switched on
 * only by its build variable and, in the browser, only after the visitor agrees under „Statistik“:
 *
 * - the first-party phone-click counter (apps/lead-api, POST /v1/events/call-click): page path and the
 *   place of the link, nothing about the visitor;
 * - Cloudflare Web Analytics with the JS snippet (never the automatic injection, which ignores consent).
 *
 * Without either variable nothing is rendered, no consent option appears and the CSP stays unchanged.
 */
export function statisticsConfig(): StatisticsConfig {
  return parseStatisticsConfig({ callUrl: PUBLIC_CALL_TRACKING_URL, beaconToken: PUBLIC_CF_BEACON_TOKEN })
}

export function statisticsEnabled(): boolean {
  return enabled(statisticsConfig())
}
