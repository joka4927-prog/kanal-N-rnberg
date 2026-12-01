import { LEAD_SERVICE_OPTIONS } from '@nsp/contracts'
import type { Logger, NewLead, Notifier } from '../application/ports'

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>

function serviceLabel(value: string): string {
  return LEAD_SERVICE_OPTIONS.find((o) => o.value === value)?.label ?? value
}

/** Removes line breaks so user input can never break the subject line. */
function singleLine(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim()
}

export function formatLeadEmail(lead: NewLead): { subject: string; text: string } {
  const subject = singleLine(`Neue Anfrage: ${serviceLabel(lead.service)} – ${lead.location}`).slice(0, 180)
  const text = [
    'Über das Kontaktformular der Website ist eine neue Anfrage eingegangen.',
    '',
    `Anliegen:   ${serviceLabel(lead.service)}`,
    `Name:       ${lead.name}`,
    `Telefon:    ${lead.phone}`,
    `E-Mail:     ${lead.email || '–'}`,
    `Ort / PLZ:  ${lead.location}`,
    `Eingang:    ${lead.createdAt}`,
    `Seite:      ${lead.pageUrl ?? '–'}`,
    '',
    'Nachricht:',
    lead.message || '–',
    '',
    `Vorgangsnummer: ${lead.id}`,
    'Bitte melden Sie sich zeitnah beim Kunden. Personenbezogene Daten nur für die Bearbeitung dieser Anfrage verwenden.',
  ].join('\n')
  return { subject, text }
}

/** Sends the notification e-mail through the Resend HTTP API. */
export class ResendNotifier implements Notifier {
  constructor(
    private readonly options: { apiKey: string; from: string; to: string[] },
    private readonly fetchImpl: FetchLike = (input, init) => fetch(input, init),
  ) {}

  async notify(lead: NewLead): Promise<void> {
    const { subject, text } = formatLeadEmail(lead)
    const body: Record<string, unknown> = { from: this.options.from, to: this.options.to, subject, text }
    if (lead.email) body.reply_to = lead.email
    const response = await this.fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${this.options.apiKey}`,
        'content-type': 'application/json',
        // Retries of the same lead must not send a second e-mail.
        'idempotency-key': `lead-${lead.id}`,
      },
      body: JSON.stringify(body),
    })
    if (!response.ok) throw new Error(`Resend responded with HTTP ${response.status}`)
  }
}

/**
 * Development notifier: logs that a lead arrived without any personal data.
 * Nobody is notified – the website shows the "development" mode explicitly.
 */
export class LogNotifier implements Notifier {
  constructor(private readonly logger: Logger) {}

  async notify(lead: NewLead): Promise<void> {
    this.logger.info('lead.notification.development', { leadId: lead.id, service: lead.service })
  }
}
