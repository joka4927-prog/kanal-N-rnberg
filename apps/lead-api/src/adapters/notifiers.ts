import type { Logger, NewLead, Notifier } from '../application/ports'
import { customerSender, formatLeadEmail } from './leadEmail'

export { formatLeadEmail }

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>

/** Sends the notification e-mail through the Resend HTTP API. */
export class ResendNotifier implements Notifier {
  constructor(
    private readonly options: { apiKey: string; from: string; to: string[] },
    private readonly fetchImpl: FetchLike = (input, init) => fetch(input, init),
  ) {}

  async notify(lead: NewLead): Promise<void> {
    const { subject, text, html } = formatLeadEmail(lead, this.options.from)
    const body: Record<string, unknown> = { from: customerSender(lead.name, this.options.from), to: this.options.to, subject, text, html }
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
