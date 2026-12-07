import { contactEmail, type SiteModel } from '@nsp/domain'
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

/**
 * The real address; a visible placeholder while there is none; nothing at all where search engines
 * index the site (no placeholder in Google, and no address before its mailbox works).
 */
export function emailView(site: SiteModel): { href?: string; display: string; isPlaceholder: boolean } | undefined {
  const email = contactEmail(site.content.settings)
  if (email) return { href: `mailto:${email}`, display: email, isPlaceholder: false }
  return site.indexing ? undefined : { display: '[E-MAIL]', isPlaceholder: true }
}

export function isPreview(site: SiteModel): boolean {
  return site.env !== 'production'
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
