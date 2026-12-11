import { describe, expect, it } from 'vitest'
import {
  customerSender,
  escapeHtml,
  formatLeadEmail,
  formatReceivedAt,
  leadReference,
  senderAddress,
  senderName,
  telHref,
} from '../src/adapters/leadEmail'
import type { NewLead } from '../src/application/ports'

const lead: NewLead = {
  id: '98186078-17bf-49d5-b6ef-f7dd8840669a',
  createdAt: '2026-12-11T14:50:13.959Z',
  dedupeKey: 'k',
  name: 'Erika Mustermann',
  phone: '0911 123456',
  email: 'erika@example.org',
  location: '90513 Zirndorf',
  service: 'wc-verstopfung',
  message: 'WC läuft über.\nSeit heute Morgen.',
  pageUrl: 'https://kanalreinigung-zentrale.de/rohrreinigung-zirndorf/',
  ipHash: null,
  userAgent: null,
}

const FROM = 'Kanalreinigung Zentrale <kontakt@kanalreinigung-zentrale.de>'

describe('leadReference', () => {
  it('is the German date of arrival plus the first four characters of the id', () => {
    expect(leadReference(lead)).toBe('20261211-9818')
  })

  it('uses the German day, not the UTC day, around midnight', () => {
    expect(leadReference({ id: 'abcd', createdAt: '2026-12-11T23:30:00.000Z' })).toBe('20261212-ABCD')
    expect(leadReference({ id: 'abcd', createdAt: '2026-06-30T22:30:00.000Z' })).toBe('20260701-ABCD')
    expect(leadReference({ id: 'abcd', createdAt: '2026-06-30T21:30:00.000Z' })).toBe('20260630-ABCD')
  })

  it('skips separators in the id and writes letters in capitals', () => {
    expect(leadReference({ id: 'a-b_c.d-e', createdAt: '2026-01-02T08:00:00.000Z' })).toBe('20260102-ABCD')
  })

  it('falls back to the full id when the stored date is unreadable', () => {
    expect(leadReference({ id: 'lead-7', createdAt: 'gestern' })).toBe('lead-7')
  })
})

describe('formatReceivedAt', () => {
  it('shows weekday, date and time in German winter time', () => {
    expect(formatReceivedAt('2026-12-11T14:50:13.959Z')).toBe('Fr., 11.12.2026, 15:50 Uhr')
  })

  it('shows German summer time and a 24-hour clock', () => {
    expect(formatReceivedAt('2026-07-01T20:05:00.000Z')).toBe('Mi., 01.07.2026, 22:05 Uhr')
    expect(formatReceivedAt('2026-07-01T22:05:00.000Z')).toBe('Do., 02.07.2026, 00:05 Uhr')
  })

  it('returns the stored value when it is no date', () => {
    expect(formatReceivedAt('gestern')).toBe('gestern')
  })
})

describe('telHref', () => {
  it('keeps digits and one leading plus, drops the (0) after the country code', () => {
    expect(telHref('+49 (0) 911 / 123-456')).toBe('tel:+49911123456')
    expect(telHref('0911 123456')).toBe('tel:0911123456')
    expect(telHref('0911+123+456')).toBe('tel:0911123456')
  })

  it('gives no link without at least three digits', () => {
    expect(telHref('12')).toBeNull()
    expect(telHref('+')).toBeNull()
    expect(telHref('123')).toBe('tel:123')
  })
})

describe('senderName and escapeHtml', () => {
  it('reads the display name of the sender address', () => {
    expect(senderName(FROM)).toBe('Kanalreinigung Zentrale')
    expect(senderName('"Kanalreinigung Zentrale" <kontakt@example.de>')).toBe('Kanalreinigung Zentrale')
    expect(senderName('Kanalreinigung Zentrale<kontakt@example.de>')).toBe('Kanalreinigung Zentrale')
    expect(senderName('kontakt@example.de')).toBe('Website')
    expect(senderName('<kontakt@example.de>')).toBe('Website')
    expect(senderName('')).toBe('Website')
  })

  it('escapes every character that could open markup or an attribute', () => {
    expect(escapeHtml(`<a href="x" title='y'>&</a>`)).toBe('&#60;a href=&#34;x&#34; title=&#39;y&#39;&#62;&#38;&#60;/a&#62;')
    expect(escapeHtml('Zirndorf')).toBe('Zirndorf')
  })
})

describe('customerSender', () => {
  const SITE = 'Kanalreinigung Zentrale <website@kanalreinigung-zentrale.de>'

  it('shows the customer as sender at the site address, so the inbox does not say „me“', () => {
    expect(customerSender('Suzie McKenna', SITE)).toBe('"Suzie McKenna" <website@kanalreinigung-zentrale.de>')
    expect(customerSender('Jörg Weiß', SITE)).toBe('"Jörg Weiß" <website@kanalreinigung-zentrale.de>')
  })

  it('removes quotes, brackets, backslashes and control characters that could break the header', () => {
    expect(customerSender('Eve" <evil@example.org>\r\nBcc: x@example.org', SITE)).toBe(
      '"Eve evil@example.org Bcc: x@example.org" <website@kanalreinigung-zentrale.de>',
    )
    expect(customerSender('A\\B\u0000\tC', SITE)).toBe('"A B C" <website@kanalreinigung-zentrale.de>')
  })

  it('caps the name at 60 characters without a trailing space', () => {
    const sender = customerSender(`${'x'.repeat(59)} yyyy`, SITE)
    expect(sender).toBe(`"${'x'.repeat(59)}" <website@kanalreinigung-zentrale.de>`)
    // leading characters that are removed do not count towards the 60
    expect(customerSender(` "${'x'.repeat(60)}`, SITE)).toBe(`"${'x'.repeat(60)}" <website@kanalreinigung-zentrale.de>`)
  })

  it('falls back to the brand when nothing of the name is left', () => {
    expect(customerSender(' "<>" ', SITE)).toBe('"Kanalreinigung Zentrale" <website@kanalreinigung-zentrale.de>')
    expect(customerSender('', 'website@example.de')).toBe('"Website" <website@example.de>')
  })

  it('reads the sending address with or without display name', () => {
    expect(senderAddress(SITE)).toBe('website@kanalreinigung-zentrale.de')
    expect(senderAddress('"A <b>" <c@example.de> ')).toBe('c@example.de')
    expect(senderAddress(' website@example.de ')).toBe('website@example.de')
    expect(senderAddress('Website < website@example.de >')).toBe('website@example.de')
  })
})

describe('formatLeadEmail – HTML version', () => {
  it('names brand, service and customer, with call and reply buttons', () => {
    const { html, subject } = formatLeadEmail(lead, FROM)
    expect(subject).toBe('Neue Anfrage: WC verstopft – 90513 Zirndorf (Nr. 20261211-9818)')
    expect(html.startsWith('<!DOCTYPE html>')).toBe(true)
    expect(html).toContain('<html lang="de">')
    expect(html).toContain('>Kanalreinigung Zentrale</div>')
    expect(html).toContain('>WC verstopft</div>')
    expect(html).toContain('>Erika Mustermann</div>')
    expect(html).toContain('href="tel:0911123456"')
    expect(html).toContain('>Anrufen: 0911 123456</a>')
    expect(html).toContain('href="mailto:erika@example.org?subject=Ihre%20Anfrage%20bei%20Kanalreinigung%20Zentrale"')
    expect(html).toContain('>Per E-Mail antworten</a>')
    expect(html).toContain('Fr., 11.12.2026, 15:50 Uhr')
    expect(html).toContain('<strong style="color:#15283a;">20261211-9818</strong>')
    expect(html).toContain('WC läuft über.<br>Seit heute Morgen.')
    expect(html).toContain('href="https://kanalreinigung-zentrale.de/rohrreinigung-zirndorf/"')
    expect(html).toContain('>kanalreinigung-zentrale.de/rohrreinigung-zirndorf/</a>')
    expect(html).toContain('Bitte melden Sie sich zeitnah beim Kunden.')
  })

  it('names the homepage as Startseite', () => {
    const { html } = formatLeadEmail({ ...lead, pageUrl: 'https://kanalreinigung-zentrale.de/' }, FROM)
    expect(html).toContain('>kanalreinigung-zentrale.de (Startseite)</a>')
  })

  it('never renders what a visitor typed as markup', () => {
    const hostile: NewLead = {
      ...lead,
      name: '<script>alert(1)</script>',
      location: '<img src=x onerror=alert(2)>',
      message: '"><a href="https://evil.example">Klick</a>',
      phone: '0911 <b>1</b>',
    }
    const { html } = formatLeadEmail(hostile, FROM)
    expect(html).not.toContain('<script>')
    expect(html).not.toContain('<img')
    expect(html).not.toContain('href="https://evil.example"')
    expect(html).not.toContain('<b>1</b>')
    expect(html).toContain('&#60;script&#62;alert(1)&#60;/script&#62;')
  })

  it('escapes the brand and keeps it on one line', () => {
    const { html } = formatLeadEmail(lead, '"A&B\r\nC" <x@example.de>')
    expect(html).toContain('>A&#38;B C</div>')
  })

  it('links the page only for http(s) addresses', () => {
    const script = formatLeadEmail({ ...lead, pageUrl: 'javascript:alert(1)' }, FROM).html
    expect(script).not.toContain('href="javascript:')
    expect(script).toContain('javascript:alert(1)')

    const broken = formatLeadEmail({ ...lead, pageUrl: 'not a url' }, FROM).html
    expect(broken).toContain('>not a url</td>')

    const http = formatLeadEmail({ ...lead, pageUrl: 'http://localhost:4321/kontakt/' }, FROM).html
    expect(http).toContain('href="http://localhost:4321/kontakt/"')
  })

  it('leaves out the reply button and links without e-mail, page or a dialable number', () => {
    const { html } = formatLeadEmail({ ...lead, email: '', pageUrl: null, message: '', phone: '12' }, FROM)
    expect(html).not.toContain('mailto:')
    expect(html).not.toContain('Per E-Mail antworten')
    expect(html).not.toContain('tel:')
    expect(html).not.toContain('Anrufen:')
    expect(html).toContain('>12</td>')
    expect(html).toMatch(/>E-Mail<\/td><td [^>]*>–<\/td>/)
    expect(html).toMatch(/>Seite<\/td><td [^>]*>–<\/td>/)
    expect(html).toMatch(/border-left:4px solid #087e86;[^>]*>–<\/div>/)
  })

  it('encodes unusual characters of the e-mail address in the mailto link', () => {
    const { html } = formatLeadEmail({ ...lead, email: "o'neil+info@example.org" }, FROM)
    expect(html).toContain('href="mailto:o&#39;neil%2Binfo@example.org?subject=')
    expect(html).not.toContain("o'neil+info@example.org?")
  })

  it('shows name, phone and place as the inbox preview line', () => {
    const { html } = formatLeadEmail({ ...lead, location: 'Zirndorf\r\nOst' }, FROM)
    expect(html).toContain('opacity:0;">Erika Mustermann · 0911 123456 · Zirndorf Ost</div>')
  })

  it('uses „Website“ as the brand when the sender has no display name', () => {
    expect(formatLeadEmail(lead).html).toContain('>Website</div>')
  })
})
