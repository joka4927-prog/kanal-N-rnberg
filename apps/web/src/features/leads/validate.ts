import { LEAD_FIELD_MESSAGES, LEAD_LIMITS, LEAD_SERVICE_VALUES, isPlausiblePhone, type LeadFieldName } from '@nsp/contracts/lead-fields'

/**
 * Client-side validation for immediate feedback. Mirrors the server schema
 * (packages/contracts) but the server remains authoritative.
 */
export interface LeadFormValues {
  name: string
  phone: string
  email: string
  location: string
  service: string
  message: string
  privacyAccepted: boolean
}

export function validateLeadForm(values: LeadFormValues): Partial<Record<LeadFieldName, string>> {
  const errors: Partial<Record<LeadFieldName, string>> = {}
  const name = values.name.trim()
  if (name.length < LEAD_LIMITS.name.min || name.length > LEAD_LIMITS.name.max) errors.name = LEAD_FIELD_MESSAGES.name
  if (!isPlausiblePhone(values.phone)) errors.phone = LEAD_FIELD_MESSAGES.phone
  const email = values.email.trim()
  if (email && (email.length > LEAD_LIMITS.email.max || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)))
    errors.email = LEAD_FIELD_MESSAGES.email
  const location = values.location.trim()
  if (location.length < LEAD_LIMITS.location.min || location.length > LEAD_LIMITS.location.max)
    errors.location = LEAD_FIELD_MESSAGES.location
  if (!(LEAD_SERVICE_VALUES as readonly string[]).includes(values.service)) errors.service = LEAD_FIELD_MESSAGES.service
  if (values.message.length > LEAD_LIMITS.message.max) errors.message = LEAD_FIELD_MESSAGES.message
  if (!values.privacyAccepted) errors.privacyAccepted = LEAD_FIELD_MESSAGES.privacyAccepted
  return errors
}
