import { describe, expect, it } from 'vitest'
import { LEAD_FIELD_MESSAGES, LEAD_LIMITS, LEAD_SERVICE_OPTIONS, LEAD_SERVICE_VALUES, isPlausiblePhone } from '../src/lead-fields'

describe('isPlausiblePhone', () => {
  it('uses the shared phone limits of 6 to 40 characters', () => {
    expect(LEAD_LIMITS.phone).toEqual({ min: 6, max: 40 })
  })

  it('accepts exactly six digits, the minimum', () => {
    expect(isPlausiblePhone('123456')).toBe(true)
    expect(isPlausiblePhone('12 34 56')).toBe(true)
  })

  it('rejects fewer than six digits even when the value is long enough', () => {
    expect(isPlausiblePhone('1 2 3 4 5')).toBe(false)
    expect(isPlausiblePhone('(0911) - /')).toBe(false)
  })

  it('accepts 40 characters and rejects 41', () => {
    expect(isPlausiblePhone('0'.repeat(LEAD_LIMITS.phone.max))).toBe(true)
    expect(isPlausiblePhone('0'.repeat(LEAD_LIMITS.phone.max + 1))).toBe(false)
    expect(isPlausiblePhone(`+49 911 ${'1'.repeat(32)}`)).toBe(true)
    expect(isPlausiblePhone(`+49 911 ${'1'.repeat(33)}`)).toBe(false)
  })

  it('ignores surrounding whitespace for the format and the length', () => {
    expect(isPlausiblePhone('   0911 123456   ')).toBe(true)
    expect(isPlausiblePhone(`${' '.repeat(20)}0911 123456${' '.repeat(20)}`)).toBe(true)
    expect(isPlausiblePhone('      ')).toBe(false)
  })

  it.each(['Tel. 0911 123456', 'Tel 0911123456', '0911 123456 ext', '0911.123456', '0911_123456', '0911 123456#'])(
    'rejects other characters anywhere in the value (%s)',
    (phone) => {
      expect(isPlausiblePhone(phone)).toBe(false)
    },
  )
})

describe('lead form field definitions', () => {
  it('has a non-empty message for every form field', () => {
    expect(Object.keys(LEAD_FIELD_MESSAGES).sort()).toEqual(['email', 'location', 'message', 'name', 'phone', 'privacyAccepted', 'service'])
    for (const message of Object.values(LEAD_FIELD_MESSAGES)) expect(message.trim().length).toBeGreaterThan(10)
  })

  it('names the message limit in the message field text', () => {
    expect(LEAD_FIELD_MESSAGES.message).toContain(String(LEAD_LIMITS.message.max))
  })

  it('derives the accepted service values from the labelled options, without duplicates', () => {
    expect(LEAD_SERVICE_VALUES).toEqual(LEAD_SERVICE_OPTIONS.map((option) => option.value))
    expect(new Set(LEAD_SERVICE_VALUES).size).toBe(LEAD_SERVICE_VALUES.length)
    for (const option of LEAD_SERVICE_OPTIONS) expect(option.label.trim()).not.toBe('')
  })
})
