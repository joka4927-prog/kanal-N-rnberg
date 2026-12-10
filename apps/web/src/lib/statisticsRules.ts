/**
 * Rules of the consent-based statistics (prepared 2026-12-10, off). No imports, so the same code runs in the
 * build, in the browser bundle and in unit tests.
 */

export interface StatisticsConfig {
  /** Full URL of the click endpoint, or undefined while the counter is off. */
  callEndpoint?: string
  /** Cloudflare Web Analytics site token, or undefined while it is off. */
  beaconToken?: string
}

/** Reads the two build variables; anything empty or malformed means „off“. */
export function parseStatisticsConfig(env: { callUrl?: string; beaconToken?: string }): StatisticsConfig {
  const base = env.callUrl?.trim().replace(/\/+$/, '')
  const token = env.beaconToken?.trim()
  return {
    callEndpoint: base && /^https?:\/\/[^\s/]+/.test(base) ? `${base}/v1/events/call-click` : undefined,
    beaconToken: token && /^[A-Za-z0-9]+$/.test(token) ? token : undefined,
  }
}

export function statisticsEnabled(config: StatisticsConfig): boolean {
  return Boolean(config.callEndpoint || config.beaconToken)
}

export const CALL_PLACEMENTS = ['header', 'call-bar', 'contact-card', 'main', 'footer'] as const
export type Placement = (typeof CALL_PLACEMENTS)[number]

/** The path as the counter's contract accepts it, or null (then nothing is sent). */
export function countablePath(pathname: string): string | null {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`
  return path.length <= 200 && /^\/(?:[a-z0-9-]+\/)*$/.test(path) ? path : null
}

interface Closest {
  closest(selector: string): unknown
}

/** Where the clicked link sits; derived from the page structure only, never from the visitor. */
export function placementOf(link: Closest): Placement {
  if (link.closest('[data-mobile-call-bar]')) return 'call-bar'
  if (link.closest('[data-contact-card]')) return 'contact-card'
  if (link.closest('header, [data-site-topbar]')) return 'header'
  if (link.closest('footer')) return 'footer'
  return 'main'
}
