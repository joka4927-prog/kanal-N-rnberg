import { z } from 'zod'

/**
 * Contract of the first-party phone-click counter (apps/lead-api, owner 2026-12-10; prepared, not active).
 * A click on a tel: link sends only the page path and the place of the link on the page – no identifier,
 * no query string, no cookie, no device data. The server counts clicks per day, page and placement.
 * A click is not a call: whether the call happened, became an enquiry or an order is not measured here.
 */
export const CALL_CLICK_PATH = '/v1/events/call-click'
export const CALL_CLICK_REPORT_PATH = '/v1/events/call-click/report'

/** Where on the page the link sits (derived from the page structure, not from the visitor). */
export const CALL_PLACEMENTS = ['header', 'call-bar', 'contact-card', 'main', 'footer'] as const
export type CallPlacement = (typeof CALL_PLACEMENTS)[number]

export const CALL_CLICK_LIMITS = { maxBodyBytes: 512, maxPathLength: 200, maxReportDays: 400 } as const

export const callClickSchema = z
  .object({
    /** URL path of the page, lower case with trailing slash, never a query string. */
    path: z
      .string()
      .max(CALL_CLICK_LIMITS.maxPathLength)
      .regex(/^\/(?:[a-z0-9-]+\/)*$/),
    placement: z.enum(CALL_PLACEMENTS),
  })
  .strict()
export type CallClick = z.infer<typeof callClickSchema>

/** One aggregated row of the report. */
export interface CallClickCount {
  day: string
  path: string
  placement: CallPlacement
  clicks: number
}
