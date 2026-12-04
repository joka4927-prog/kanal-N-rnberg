/**
 * Lead form field definitions without runtime dependencies.
 * Safe to import into browser code (no Zod), shared with the server schema.
 */

export const LEAD_SERVICE_OPTIONS = [
  { value: 'rohrreinigung', label: 'Rohrreinigung' },
  { value: 'abflussreinigung', label: 'Abfluss verstopft / Abflussreinigung' },
  { value: 'wc-verstopfung', label: 'WC verstopft' },
  { value: 'kanalreinigung', label: 'Kanalreinigung / Hochdruckspülung' },
  { value: 'kanalinspektion', label: 'Kanalinspektion / TV-Untersuchung' },
  { value: 'wartung', label: 'Regelmäßige Wartung' },
  { value: 'notfall', label: 'Akutes Problem (Wasser läuft nicht ab)' },
  { value: 'sonstiges', label: 'Sonstiges' },
] as const

export type LeadServiceValue = (typeof LEAD_SERVICE_OPTIONS)[number]['value']

export const LEAD_SERVICE_VALUES = LEAD_SERVICE_OPTIONS.map((o) => o.value) as [LeadServiceValue, ...LeadServiceValue[]]

export const LEAD_LIMITS = {
  name: { min: 2, max: 100 },
  phone: { min: 6, max: 40 },
  email: { max: 254 },
  location: { min: 2, max: 100 },
  message: { max: 2000 },
  /** Submissions faster than this after the form became interactive are treated as bots. */
  minFillTimeMs: 3000,
  /** Requests larger than this are rejected before parsing. */
  maxBodyBytes: 16 * 1024,
} as const

/** German validation messages shown next to the fields (client and server use the same text). */
export const LEAD_FIELD_MESSAGES = {
  name: 'Bitte geben Sie Ihren Namen an (mindestens 2 Zeichen).',
  phone: 'Bitte geben Sie eine gültige Telefonnummer an, damit wir Sie zurückrufen können.',
  email: 'Bitte prüfen Sie die E-Mail-Adresse oder lassen Sie das Feld leer.',
  location: 'Bitte nennen Sie Ort oder Postleitzahl des Einsatzortes.',
  service: 'Bitte wählen Sie aus, worum es geht.',
  message: `Die Nachricht darf höchstens ${LEAD_LIMITS.message.max} Zeichen lang sein.`,
  privacyAccepted: 'Bitte bestätigen Sie, dass Sie die Datenschutzhinweise gelesen haben.',
} as const

export type LeadFieldName = keyof typeof LEAD_FIELD_MESSAGES

/** Phone: digits, spaces, +, /, -, parentheses; at least 6 digits. */
export function isPlausiblePhone(value: string): boolean {
  const trimmed = value.trim()
  if (trimmed.length < LEAD_LIMITS.phone.min || trimmed.length > LEAD_LIMITS.phone.max) return false
  if (!/^[+()\d\s/-]+$/.test(trimmed)) return false
  return (trimmed.match(/\d/g) ?? []).length >= 6
}
