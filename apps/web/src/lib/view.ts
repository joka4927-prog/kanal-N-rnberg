import { contactEmail, townContactEmail, type City, type SiteModel } from '@nsp/domain'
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
 * index the site (no placeholder in Google, and no address before its mailbox works). With a place,
 * that place's own address comes first (townContactEmail).
 */
export function emailView(
  site: SiteModel,
  city?: Pick<City, 'email'>,
): { href?: string; display: string; isPlaceholder: boolean } | undefined {
  const email = city ? townContactEmail(city, site.content.settings) : contactEmail(site.content.settings)
  if (email) return { href: `mailto:${email}`, display: email, isPlaceholder: false }
  return site.indexing ? undefined : { display: '[E-MAIL]', isPlaceholder: true }
}

export function isPreview(site: SiteModel): boolean {
  return site.env !== 'production'
}

/**
 * Notes for editors („Redaktion: …“, „Platz für …“) appear only where search engines
 * do not index the site – the same rule as the example reviews. The preview on the real domain is
 * indexed since 2026-12-06, and an SEO audit (2026-12-08) found such notes in Google's copy.
 */
export function showEditorNotes(site: Pick<SiteModel, 'indexing'>): boolean {
  return !site.indexing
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

/**
 * The callback form sends data only with a configured lead API. Until then no button or link
 * invites a callback and the form's place shows the phone number instead (SEO audit 2026-12-08:
 * buttons led to a form that could not send).
 */
export function callbackActive(): boolean {
  return Boolean(leadFormConfig().endpoint)
}

/** Splits plain-text answers into paragraphs. */
export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
}

export const CURRENT_YEAR = new Date().getFullYear()
