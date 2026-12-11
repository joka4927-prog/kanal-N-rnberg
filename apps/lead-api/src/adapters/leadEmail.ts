import { LEAD_SERVICE_OPTIONS } from '@nsp/contracts'
import type { NewLead } from '../application/ports'

/**
 * The notification e-mail the business receives for every lead (owner, 2026-12-11: „make this better“, „the mail
 * looks better“). Plain text plus an HTML version with call and reply buttons. Every value from the form is
 * escaped: the e-mail must never run or render what a visitor typed as markup.
 */

const TIME_ZONE = 'Europe/Berlin'
const SUBJECT_MAX = 180
const FALLBACK_BRAND = 'Website'

const COLORS = {
  ink: '#15283a',
  muted: '#5b6b7a',
  line: '#e2e8f0',
  page: '#f1f5f9',
  soft: '#f8fafc',
  teal: '#087e86',
  tealDark: '#066a71',
  tealSoft: '#e7f4f5',
  tealLight: '#7cc6cb',
  orange: '#f97332',
} as const

function serviceLabel(value: string): string {
  return LEAD_SERVICE_OPTIONS.find((o) => o.value === value)?.label ?? value
}

/** Removes line breaks so user input can never break a header line. */
function singleLine(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim()
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
}

/** Display name of a sender like `Kanalreinigung Zentrale <kontakt@…>`; `Website` without one. */
export function senderName(from: string): string {
  const name = /^\s*"?([^"<]*?)"?\s*</.exec(from)?.[1]?.trim()
  return name || FALLBACK_BRAND
}

/** Address part of a sender like `Name <addr>`; the whole value when it has no brackets. */
export function senderAddress(from: string): string {
  return /<([^<>]+)>\s*$/.exec(from)?.[1]?.trim() ?? from.trim()
}

/**
 * Sender as the inbox shows it: the customer's name at the site's sending address (owner, 2026-12-11: the
 * requests arrive at kontakt@ „sent by people“; sending from kontakt@ itself made Gmail show „me“). Quotes,
 * angle brackets, backslashes and control characters are removed so a name can never break the header.
 * The customer's own address cannot be the sender (their provider's DMARC rejects it); replies reach them
 * through `reply_to`.
 */
export function customerSender(name: string, from: string): string {
  const display = name
    .replace(/[\p{Cc}"\\<>]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60)
    .trim()
  return `"${display || senderName(from)}" <${senderAddress(from)}>`
}

interface BerlinTime {
  weekday: string
  day: string
  month: string
  year: string
  hour: string
  minute: string
}

function berlinTime(iso: string): BerlinTime | null {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  const parts = new Intl.DateTimeFormat('de-DE', {
    timeZone: TIME_ZONE,
    weekday: 'short',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? ''
  return {
    weekday: part('weekday'),
    day: part('day'),
    month: part('month'),
    year: part('year'),
    hour: part('hour'),
    minute: part('minute'),
  }
}

/**
 * Short reference for phone calls and the inbox: the day the lead arrived (German time) and the first four
 * characters of its id, e.g. `20261211-9818`. The full id stays in the database (`id LIKE '9818%'`).
 */
export function leadReference(lead: Pick<NewLead, 'id' | 'createdAt'>): string {
  const time = berlinTime(lead.createdAt)
  const suffix = lead.id
    .replace(/[^0-9a-z]/gi, '')
    .slice(0, 4)
    .toUpperCase()
  return time ? `${time.year}${time.month}${time.day}-${suffix}` : lead.id
}

/** „Fr., 11.12.2026, 15:50 Uhr“ in German time; the stored value if it is no date. */
export function formatReceivedAt(iso: string): string {
  const time = berlinTime(iso)
  return time ? `${time.weekday}, ${time.day}.${time.month}.${time.year}, ${time.hour}:${time.minute} Uhr` : iso
}

/** `tel:` link of a phone number as typed („+49 (0) 911 / 123-456“ → `tel:+49911123456`); null without digits. */
export function telHref(phone: string): string | null {
  const cleaned = phone.replace(/\(0\)/g, '').replace(/[^\d+]/g, '')
  const number = (cleaned.startsWith('+') ? '+' : '') + cleaned.replace(/\+/g, '')
  return /\d{3}/.test(number) ? `tel:${number}` : null
}

function mailtoHref(email: string, subject: string): string {
  const address = email.split('@').map(encodeURIComponent).join('@')
  return `mailto:${address}?subject=${encodeURIComponent(subject)}`
}

/** The page the form was sent from, as a link target: only http(s) addresses (no page → `new URL('')` throws). */
function pageLink(pageUrl: string | null): { href: string; label: string } | null {
  try {
    const url = new URL(pageUrl ?? '')
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
    return { href: url.href, label: url.pathname === '/' ? `${url.host} (Startseite)` : `${url.host}${url.pathname}` }
  } catch {
    return null
  }
}

function subjectLine(lead: NewLead, reference: string): string {
  const tail = ` (Nr. ${reference})`
  const head = singleLine(`Neue Anfrage: ${serviceLabel(lead.service)} – ${lead.location}`)
  return head.slice(0, SUBJECT_MAX - tail.length) + tail
}

const HANDLING_NOTE = 'Bitte melden Sie sich zeitnah beim Kunden. Personenbezogene Daten nur für die Bearbeitung dieser Anfrage verwenden.'

function textBody(lead: NewLead, reference: string, receivedAt: string): string {
  return [
    'Neue Anfrage über das Kontaktformular der Website',
    '',
    `Anliegen:    ${serviceLabel(lead.service)}`,
    `Name:        ${lead.name}`,
    `Telefon:     ${lead.phone}`,
    `E-Mail:      ${lead.email || '–'}`,
    `Ort / PLZ:   ${lead.location}`,
    '',
    'Nachricht:',
    lead.message || '–',
    '',
    `Eingang:     ${receivedAt}`,
    `Seite:       ${lead.pageUrl ?? '–'}`,
    `Vorgangsnr.: ${reference}`,
    '',
    HANDLING_NOTE,
  ].join('\n')
}

function button(href: string, label: string, primary: boolean): string {
  const look = primary
    ? `background:${COLORS.teal};color:#ffffff;border:2px solid ${COLORS.teal};`
    : `background:#ffffff;color:${COLORS.teal};border:2px solid ${COLORS.teal};`
  return `<a href="${escapeHtml(href)}" style="display:inline-block;${look}text-decoration:none;font-weight:bold;font-size:16px;line-height:20px;padding:11px 20px;border-radius:10px;margin:0 8px 8px 0;">${label}</a>`
}

function row(label: string, valueHtml: string): string {
  const cell = `padding:11px 0;border-top:1px solid ${COLORS.line};vertical-align:top;`
  return `<tr><td style="${cell}width:118px;color:${COLORS.muted};font-size:14px;">${label}</td><td style="${cell}color:${COLORS.ink};font-size:15px;overflow-wrap:anywhere;word-break:break-word;">${valueHtml}</td></tr>`
}

function link(href: string, label: string): string {
  return `<a href="${escapeHtml(href)}" style="color:${COLORS.teal};font-weight:bold;text-decoration:underline;">${label}</a>`
}

function htmlBody(lead: NewLead, brand: string, subject: string, reference: string, receivedAt: string): string {
  const e = escapeHtml
  const service = e(serviceLabel(lead.service))
  const tel = telHref(lead.phone)
  const page = pageLink(lead.pageUrl)
  const replySubject = `Ihre Anfrage bei ${brand}`

  const buttons = [
    tel ? button(tel, `Anrufen: ${e(lead.phone)}`, true) : '',
    lead.email ? button(mailtoHref(lead.email, replySubject), 'Per E-Mail antworten', false) : '',
  ].join('')

  const rows = [
    row('Telefon', tel ? link(tel, e(lead.phone)) : e(lead.phone)),
    row('E-Mail', lead.email ? link(mailtoHref(lead.email, replySubject), e(lead.email)) : '–'),
    row('Ort / PLZ', e(lead.location)),
    row('Eingang', e(receivedAt)),
    row('Seite', page ? link(page.href, e(page.label)) : e(lead.pageUrl ?? '–')),
  ].join('')

  const message = lead.message ? e(lead.message).replace(/\r?\n/g, '<br>') : '–'
  const preheader = e(singleLine(`${lead.name} · ${lead.phone} · ${lead.location}`))

  return `<!DOCTYPE html>
<html lang="de">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>${e(subject)}</title></head>
<body style="margin:0;padding:0;background:${COLORS.page};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORS.page};"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;font-family:Arial,Helvetica,sans-serif;">
<tr><td style="background:${COLORS.ink};padding:20px 28px;border-bottom:4px solid ${COLORS.orange};">
<div style="color:${COLORS.tealLight};font-size:13px;font-weight:bold;letter-spacing:0.04em;text-transform:uppercase;">${e(brand)}</div>
<div style="color:#ffffff;font-size:22px;font-weight:bold;margin-top:4px;">Neue Anfrage über die Website</div>
</td></tr>
<tr><td style="padding:24px 28px 4px;">
<div style="display:inline-block;background:${COLORS.tealSoft};color:${COLORS.tealDark};font-size:13px;font-weight:bold;padding:5px 12px;border-radius:999px;">${service}</div>
<div style="color:${COLORS.ink};font-size:24px;font-weight:bold;margin-top:12px;">${e(lead.name)}</div>
</td></tr>
<tr><td style="padding:16px 28px 4px;">${buttons}</td></tr>
<tr><td style="padding:4px 28px 8px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr>
<tr><td style="padding:8px 28px 24px;">
<div style="color:${COLORS.muted};font-size:14px;margin-bottom:6px;">Nachricht</div>
<div style="background:${COLORS.soft};border-left:4px solid ${COLORS.teal};border-radius:8px;padding:14px 16px;color:${COLORS.ink};font-size:15px;line-height:1.5;">${message}</div>
</td></tr>
<tr><td style="background:${COLORS.soft};border-top:1px solid ${COLORS.line};padding:16px 28px;color:${COLORS.muted};font-size:12px;line-height:1.5;">
Vorgangsnummer <strong style="color:${COLORS.ink};">${e(reference)}</strong><br>${HANDLING_NOTE}
</td></tr>
</table>
</td></tr></table>
</body>
</html>`
}

export function formatLeadEmail(lead: NewLead, from = ''): { subject: string; text: string; html: string } {
  const brand = singleLine(senderName(from))
  const reference = leadReference(lead)
  const receivedAt = formatReceivedAt(lead.createdAt)
  const subject = subjectLine(lead, reference)
  return { subject, text: textBody(lead, reference, receivedAt), html: htmlBody(lead, brand, subject, reference, receivedAt) }
}
