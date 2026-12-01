import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import {
  LEAD_ERROR_CODES,
  LEAD_ERROR_MESSAGES,
  LEAD_FIELD_MESSAGES,
  LEAD_LIMITS,
  LEAD_SERVICE_VALUES,
  isPlausiblePhone,
  leadResponseSchema,
  leadSubmissionSchema,
  toFieldErrors,
} from '../src'

const valid = {
  name: 'Erika Mustermann',
  phone: '+49 911 123456',
  email: 'erika@example.org',
  location: '91052 Erlangen',
  service: 'kanalinspektion',
  message: 'Bitte um Rückruf wegen einer Kamerainspektion.',
  privacyAccepted: true,
}

function fieldErrors(input: Record<string, unknown>) {
  const result = leadSubmissionSchema.safeParse(input)
  expect(result.success).toBe(false)
  return result.success ? {} : toFieldErrors(result.error)
}

describe('leadSubmissionSchema', () => {
  it('accepts a complete submission and trims values', () => {
    const result = leadSubmissionSchema.parse({ ...valid, name: '  Erika Mustermann  ' })
    expect(result.name).toBe('Erika Mustermann')
    expect(result.website).toBe('')
  })

  it('treats email and message as optional (empty string defaults)', () => {
    const { email: _email, message: _message, ...rest } = valid
    const result = leadSubmissionSchema.parse(rest)
    expect(result.email).toBe('')
    expect(result.message).toBe('')
    expect(leadSubmissionSchema.parse({ ...valid, email: '' }).email).toBe('')
  })

  it('returns the shared German messages for invalid fields', () => {
    const errors = fieldErrors({ ...valid, name: 'A', email: 'keine-mail', location: 'X', message: 'x'.repeat(2001) })
    expect(errors.name).toEqual([LEAD_FIELD_MESSAGES.name])
    expect(errors.email).toEqual([LEAD_FIELD_MESSAGES.email])
    expect(errors.location).toEqual([LEAD_FIELD_MESSAGES.location])
    expect(errors.message).toEqual([LEAD_FIELD_MESSAGES.message])
  })

  it('requires the privacy acknowledgment to be exactly true', () => {
    expect(fieldErrors({ ...valid, privacyAccepted: false }).privacyAccepted).toEqual([LEAD_FIELD_MESSAGES.privacyAccepted])
    expect(fieldErrors({ ...valid, privacyAccepted: 'true' }).privacyAccepted).toEqual([LEAD_FIELD_MESSAGES.privacyAccepted])
  })

  it('only accepts known services', () => {
    for (const service of LEAD_SERVICE_VALUES) expect(leadSubmissionSchema.safeParse({ ...valid, service }).success).toBe(true)
    expect(fieldErrors({ ...valid, service: 'gartenpflege' }).service).toEqual([LEAD_FIELD_MESSAGES.service])
  })

  it('validates idempotency keys as UUIDs and page URLs as URLs', () => {
    expect(leadSubmissionSchema.safeParse({ ...valid, idempotencyKey: '3f1d2c4b-5a6e-4f70-8a9b-0c1d2e3f4a5b' }).success).toBe(true)
    expect(leadSubmissionSchema.safeParse({ ...valid, idempotencyKey: 'abc' }).success).toBe(false)
    expect(leadSubmissionSchema.safeParse({ ...valid, pageUrl: 'not a url' }).success).toBe(false)
  })
})

describe('isPlausiblePhone', () => {
  it.each(['0911 123456', '+49 (0)911 / 12 34-56', '0151-12345678'])('accepts %s', (phone) => {
    expect(isPlausiblePhone(phone)).toBe(true)
  })

  it.each(['12345', 'abc defg', '0911 12345a', '+'.repeat(41), '(((((('])('rejects %s', (phone) => {
    expect(isPlausiblePhone(phone)).toBe(false)
  })
})

describe('leadResponseSchema', () => {
  it('accepts success and error responses', () => {
    expect(leadResponseSchema.safeParse({ ok: true, leadId: 'x', status: 'accepted', mode: 'production' }).success).toBe(true)
    expect(leadResponseSchema.safeParse({ ok: false, error: 'rate_limited', message: 'x' }).success).toBe(true)
    expect(leadResponseSchema.safeParse({ ok: false, error: 'unknown', message: 'x' }).success).toBe(false)
  })

  it('has a German message for every error code', () => {
    for (const code of LEAD_ERROR_CODES) expect(LEAD_ERROR_MESSAGES[code].length).toBeGreaterThan(10)
  })
})

describe('leadSubmissionSchema field limits', () => {
  it.each([
    { field: 'name', ...LEAD_LIMITS.name },
    { field: 'location', ...LEAD_LIMITS.location },
  ] as const)('accepts $field from $min to $max characters and rejects one less or more', ({ field, min, max }) => {
    const message = LEAD_FIELD_MESSAGES[field]
    expect(leadSubmissionSchema.parse({ ...valid, [field]: 'x'.repeat(min) })[field]).toBe('x'.repeat(min))
    expect(leadSubmissionSchema.parse({ ...valid, [field]: 'x'.repeat(max) })[field]).toBe('x'.repeat(max))
    expect(fieldErrors({ ...valid, [field]: 'x'.repeat(min - 1) })[field]).toEqual([message])
    expect(fieldErrors({ ...valid, [field]: 'x'.repeat(max + 1) })[field]).toEqual([message])
  })

  it.each(['name', 'location'] as const)('trims %s before checking its length', (field) => {
    expect(fieldErrors({ ...valid, [field]: '   X   ' })[field]).toEqual([LEAD_FIELD_MESSAGES[field]])
    expect(leadSubmissionSchema.parse({ ...valid, [field]: `  ${'x'.repeat(100)}  ` })[field]).toBe('x'.repeat(100))
  })

  it('trims the phone number and rejects implausible ones with the phone message', () => {
    expect(leadSubmissionSchema.parse({ ...valid, phone: '  0911 123456  ' }).phone).toBe('0911 123456')
    expect(fieldErrors({ ...valid, phone: '0'.repeat(LEAD_LIMITS.phone.max + 1) }).phone).toEqual([LEAD_FIELD_MESSAGES.phone])
    expect(fieldErrors({ ...valid, phone: '0911 1' }).phone).toEqual([LEAD_FIELD_MESSAGES.phone])
  })

  it('accepts e-mail addresses up to 254 characters, trimmed, and treats blank input as empty', () => {
    const local = 'a'.repeat(LEAD_LIMITS.email.max - '@example.org'.length)
    expect(leadSubmissionSchema.parse({ ...valid, email: `${local}@example.org` }).email).toHaveLength(254)
    expect(fieldErrors({ ...valid, email: `a${local}@example.org` }).email).toEqual([LEAD_FIELD_MESSAGES.email])
    expect(leadSubmissionSchema.parse({ ...valid, email: '  erika@example.org  ' }).email).toBe('erika@example.org')
    expect(leadSubmissionSchema.parse({ ...valid, email: '   ' }).email).toBe('')
  })

  it('accepts a message of exactly 2000 characters after trimming', () => {
    const text = 'x'.repeat(LEAD_LIMITS.message.max)
    expect(leadSubmissionSchema.parse({ ...valid, message: `  ${text}  ` }).message).toBe(text)
    expect(leadSubmissionSchema.parse({ ...valid, message: '  Bitte um Rückruf  ' }).message).toBe('Bitte um Rückruf')
  })

  it('caps the honeypot at 200 characters but keeps short values for the bot check', () => {
    expect(leadSubmissionSchema.parse({ ...valid, website: 'https://spam.example' }).website).toBe('https://spam.example')
    expect(leadSubmissionSchema.safeParse({ ...valid, website: 'x'.repeat(200) }).success).toBe(true)
    expect(Object.keys(fieldErrors({ ...valid, website: 'x'.repeat(201) }))).toEqual(['website'])
  })

  it('accepts Turnstile tokens up to 2048 characters', () => {
    expect(leadSubmissionSchema.parse({ ...valid, turnstileToken: 'XXXX.token' }).turnstileToken).toBe('XXXX.token')
    expect(leadSubmissionSchema.safeParse({ ...valid, turnstileToken: 'x'.repeat(2048) }).success).toBe(true)
    expect(Object.keys(fieldErrors({ ...valid, turnstileToken: 'x'.repeat(2049) }))).toEqual(['turnstileToken'])
  })

  it('accepts page URLs up to 500 characters', () => {
    const base = 'https://example.org/'
    expect(leadSubmissionSchema.parse({ ...valid, pageUrl: `${base}rohrreinigung-fuerth/` }).pageUrl).toBe(`${base}rohrreinigung-fuerth/`)
    expect(leadSubmissionSchema.safeParse({ ...valid, pageUrl: `${base}${'a'.repeat(500 - base.length)}` }).success).toBe(true)
    expect(Object.keys(fieldErrors({ ...valid, pageUrl: `${base}${'a'.repeat(501 - base.length)}` }))).toEqual(['pageUrl'])
  })

  it('accepts only non-negative whole numbers as start time', () => {
    for (const startedAt of [0, 1_764_504_000_000]) expect(leadSubmissionSchema.parse({ ...valid, startedAt }).startedAt).toBe(startedAt)
    for (const startedAt of [-1, 1.5, '1764504000000']) expect(Object.keys(fieldErrors({ ...valid, startedAt }))).toEqual(['startedAt'])
  })
})

describe('leadSubmissionSchema required and optional fields', () => {
  it('requires name, phone, location, service and the privacy acknowledgment', () => {
    expect(Object.keys(fieldErrors({})).sort()).toEqual(['location', 'name', 'phone', 'privacyAccepted', 'service'])
  })

  it('answers an empty website form with the German message of every required field', () => {
    const empty = { name: '', phone: '', email: '', location: '', service: '', message: '', privacyAccepted: false }
    expect(fieldErrors(empty)).toEqual({
      name: [LEAD_FIELD_MESSAGES.name],
      phone: [LEAD_FIELD_MESSAGES.phone],
      location: [LEAD_FIELD_MESSAGES.location],
      service: [LEAD_FIELD_MESSAGES.service],
      privacyAccepted: [LEAD_FIELD_MESSAGES.privacyAccepted],
    })
  })

  it('leaves the bot and routing fields undefined when they are not sent', () => {
    const result = leadSubmissionSchema.parse(valid)
    expect(result.startedAt).toBeUndefined()
    expect(result.turnstileToken).toBeUndefined()
    expect(result.pageUrl).toBeUndefined()
    expect(result.idempotencyKey).toBeUndefined()
  })
})

describe('toFieldErrors', () => {
  it('groups messages by top-level field and files issues without a path under "form"', () => {
    const error = new z.ZodError([
      { code: 'custom', path: ['name'], message: 'eins', input: '' },
      { code: 'custom', path: ['name'], message: 'zwei', input: '' },
      { code: 'custom', path: ['address', 'zip'], message: 'drei', input: '' },
      { code: 'custom', path: [], message: 'vier', input: '' },
    ])
    expect(toFieldErrors(error)).toEqual({ name: ['eins', 'zwei'], address: ['drei'], form: ['vier'] })
  })

  it('reports a body that is not an object as a form error', () => {
    const result = leadSubmissionSchema.safeParse('kein Objekt')
    expect(result.success).toBe(false)
    if (!result.success) expect(Object.keys(toFieldErrors(result.error))).toEqual(['form'])
  })
})

describe('lead response contract', () => {
  it('accepts both success statuses in both modes and rejects unknown ones', () => {
    for (const status of ['accepted', 'duplicate']) {
      for (const mode of ['production', 'development']) {
        expect(leadResponseSchema.safeParse({ ok: true, leadId: 'lead-1', status, mode }).success).toBe(true)
      }
    }
    expect(leadResponseSchema.safeParse({ ok: true, leadId: 'lead-1', status: 'rejected', mode: 'production' }).success).toBe(false)
    expect(leadResponseSchema.safeParse({ ok: true, leadId: 'lead-1', status: 'accepted', mode: 'staging' }).success).toBe(false)
  })

  it('accepts field errors as lists of messages per field', () => {
    const base = { ok: false, error: 'validation_failed', message: LEAD_ERROR_MESSAGES.validation_failed }
    expect(leadResponseSchema.safeParse({ ...base, fieldErrors: { name: [LEAD_FIELD_MESSAGES.name] } }).success).toBe(true)
    expect(leadResponseSchema.safeParse({ ...base, fieldErrors: { name: LEAD_FIELD_MESSAGES.name } }).success).toBe(false)
  })
})
