import { STATUS_LABELS, type PublicationStatus, type SiteModel } from '@nsp/domain'
import { PUBLIC_LEAD_API_URL, PUBLIC_TURNSTILE_SITE_KEY } from 'astro:env/client'

/** Small view helpers shared by templates. No business rules live here. */

export interface PhoneView {
  /** tel: link when a verified number exists, otherwise the contact page. */
  href: string
  display: string
  isPlaceholder: boolean
}

export function phoneView(site: SiteModel): PhoneView {
  const { phoneE164, phoneDisplay } = site.content.settings
  if (phoneE164) return { href: `tel:${phoneE164}`, display: phoneDisplay || phoneE164, isPlaceholder: false }
  return { href: '/kontakt/#rueckruf', display: '[TELEFONNUMMER]', isPlaceholder: true }
}

export function emailView(site: SiteModel): { href?: string; display: string; isPlaceholder: boolean } {
  const { email } = site.content.settings
  return email ? { href: `mailto:${email}`, display: email, isPlaceholder: false } : { display: '[E-MAIL]', isPlaceholder: true }
}

export function isPreview(site: SiteModel): boolean {
  return site.env !== 'production'
}

export function statusLabel(status: PublicationStatus): string {
  return STATUS_LABELS[status]
}

export interface LeadFormConfig {
  endpoint?: string
  turnstileSiteKey?: string
}

export function leadFormConfig(): LeadFormConfig {
  const base = PUBLIC_LEAD_API_URL?.trim().replace(/\/+$/, '')
  return {
    endpoint: base ? `${base}/v1/leads` : undefined,
    turnstileSiteKey: PUBLIC_TURNSTILE_SITE_KEY?.trim() || undefined,
  }
}

/** Splits plain-text answers into paragraphs. */
export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
}

export const CURRENT_YEAR = new Date().getFullYear()
