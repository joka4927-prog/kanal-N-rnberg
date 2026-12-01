import { z } from 'zod'
import { LEAD_FIELD_MESSAGES, LEAD_LIMITS, LEAD_SERVICE_VALUES, isPlausiblePhone } from './lead-fields'

/**
 * Contract of POST /v1/leads (apps/lead-api). The website sends JSON;
 * the server validates with this schema and never trusts client-side checks.
 */
export const leadSubmissionSchema = z.object({
  name: z.string().trim().min(LEAD_LIMITS.name.min, LEAD_FIELD_MESSAGES.name).max(LEAD_LIMITS.name.max, LEAD_FIELD_MESSAGES.name),
  phone: z.string().trim().refine(isPlausiblePhone, LEAD_FIELD_MESSAGES.phone),
  email: z
    .string()
    .trim()
    .max(LEAD_LIMITS.email.max, LEAD_FIELD_MESSAGES.email)
    .refine((v) => v === '' || z.email().safeParse(v).success, LEAD_FIELD_MESSAGES.email)
    .optional()
    .default(''),
  location: z
    .string()
    .trim()
    .min(LEAD_LIMITS.location.min, LEAD_FIELD_MESSAGES.location)
    .max(LEAD_LIMITS.location.max, LEAD_FIELD_MESSAGES.location),
  service: z.enum(LEAD_SERVICE_VALUES, LEAD_FIELD_MESSAGES.service),
  message: z.string().trim().max(LEAD_LIMITS.message.max, LEAD_FIELD_MESSAGES.message).optional().default(''),
  privacyAccepted: z.literal(true, LEAD_FIELD_MESSAGES.privacyAccepted),
  /** Honeypot: rendered invisible to humans, must stay empty. */
  website: z.string().max(200).optional().default(''),
  /** Epoch ms when the form became interactive (bot timing check). */
  startedAt: z.number().int().nonnegative().optional(),
  /** Cloudflare Turnstile token (required when the API runs in production mode). */
  turnstileToken: z.string().max(2048).optional(),
  /** Page the form was sent from, for routing the inquiry. */
  pageUrl: z.string().url().max(500).optional(),
  /** Generated once per form instance; repeated submissions with the same key are deduplicated. */
  idempotencyKey: z.string().uuid().optional(),
})

export type LeadSubmissionInput = z.input<typeof leadSubmissionSchema>
export type LeadSubmission = z.output<typeof leadSubmissionSchema>

export const LEAD_ERROR_CODES = [
  'validation_failed',
  'bot_check_failed',
  'rate_limited',
  'payload_too_large',
  'unsupported_media_type',
  'forbidden_origin',
  'not_configured',
  'internal_error',
] as const

export type LeadErrorCode = (typeof LEAD_ERROR_CODES)[number]

export const leadSuccessSchema = z.object({
  ok: z.literal(true),
  leadId: z.string(),
  status: z.enum(['accepted', 'duplicate']),
  /** "development" means the lead was stored locally only and nobody was notified. */
  mode: z.enum(['production', 'development']),
})

export const leadErrorSchema = z.object({
  ok: z.literal(false),
  error: z.enum(LEAD_ERROR_CODES),
  message: z.string(),
  fieldErrors: z.record(z.string(), z.array(z.string())).optional(),
})

export const leadResponseSchema = z.discriminatedUnion('ok', [leadSuccessSchema, leadErrorSchema])

export type LeadSuccess = z.infer<typeof leadSuccessSchema>
export type LeadError = z.infer<typeof leadErrorSchema>
export type LeadResponse = z.infer<typeof leadResponseSchema>

/** German user-facing messages per error code. */
export const LEAD_ERROR_MESSAGES: Record<LeadErrorCode, string> = {
  validation_failed: 'Bitte prüfen Sie die markierten Felder.',
  bot_check_failed: 'Die Sicherheitsprüfung ist fehlgeschlagen. Bitte laden Sie die Seite neu und versuchen Sie es erneut.',
  rate_limited: 'Es wurden zu viele Anfragen gesendet. Bitte warten Sie einen Moment oder rufen Sie uns an.',
  payload_too_large: 'Die Anfrage ist zu groß. Bitte kürzen Sie Ihre Nachricht.',
  unsupported_media_type: 'Die Anfrage konnte nicht verarbeitet werden.',
  forbidden_origin: 'Die Anfrage wurde von einer nicht zugelassenen Seite gesendet.',
  not_configured: 'Das Anfrageformular ist derzeit nicht freigeschaltet. Bitte rufen Sie uns an.',
  internal_error: 'Ihre Anfrage konnte nicht gespeichert werden. Bitte versuchen Sie es später erneut oder rufen Sie uns an.',
}

/** Flattens Zod issues into field → messages. */
export function toFieldErrors(error: z.ZodError): Record<string, string[]> {
  const result: Record<string, string[]> = {}
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form')
    ;(result[key] ??= []).push(issue.message)
  }
  return result
}
