import { createHmac } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { DEFAULT_TOLERANCE_MS, SIGNATURE_HEADER, computeSignature, parseSignatureHeader, verifySignature } from '../src/signature'
import { BODY, NOW, SECRET, sign } from './support'

describe('signature header parsing', () => {
  it('uses the header name Sanity sends', () => {
    expect(SIGNATURE_HEADER).toBe('sanity-webhook-signature')
  })

  it('ignores whitespace around the header value', () => {
    expect(parseSignatureHeader('  t=1700000000000,v1=abc \n')).toEqual({ timestamp: 1700000000000, signature: 'abc' })
  })

  it('rejects headers with extra content before or after the expected format', () => {
    expect(parseSignatureHeader('x t=1700000000000,v1=abc')).toBeNull()
    expect(parseSignatureHeader('xt=1700000000000,v1=abc')).toBeNull()
    expect(parseSignatureHeader('t=1700000000000,v1=abc,v1=def')).toBeNull()
    expect(parseSignatureHeader('t=1700000000000,v1=abc extra')).toBeNull()
    expect(parseSignatureHeader('')).toBeNull()
  })

  it('rejects timestamps outside the safe integer range', () => {
    expect(parseSignatureHeader(`t=${Number.MAX_SAFE_INTEGER},v1=abc`)).toEqual({ timestamp: Number.MAX_SAFE_INTEGER, signature: 'abc' })
    expect(parseSignatureHeader('t=9007199254740993,v1=abc')).toBeNull()
    expect(parseSignatureHeader('t=99999999999999999999,v1=abc')).toBeNull()
  })
})

describe('signature computation', () => {
  it('signs the UTF-8 bytes of the body like the reference implementation', async () => {
    const body = JSON.stringify({ _id: 'city-fuerth', title: 'Rohrreinigung Fürth – Straße' })
    const expected = createHmac('sha256', SECRET).update(`${NOW}.${body}`, 'utf8').digest('base64url')
    expect(await computeSignature(body, SECRET, NOW)).toBe(expected)
  })

  it('binds the signature to the timestamp, so a replayed signature with a fresh timestamp fails', async () => {
    const original = sign(BODY, NOW - 60 * 60_000)
    const signature = original.split('v1=')[1] ?? ''
    expect(await verifySignature(BODY, `t=${NOW},v1=${signature}`, SECRET, NOW)).toEqual({ valid: false, reason: 'mismatch' })
  })
})

describe('replay window', () => {
  it('is five minutes by default', () => {
    expect(DEFAULT_TOLERANCE_MS).toBe(300_000)
  })

  it('accepts timestamps up to exactly the tolerance in both directions', async () => {
    for (const timestamp of [NOW - 4 * 60_000, NOW - DEFAULT_TOLERANCE_MS, NOW + DEFAULT_TOLERANCE_MS]) {
      expect(await verifySignature(BODY, sign(BODY, timestamp), SECRET, NOW)).toEqual({ valid: true })
    }
  })

  it('rejects timestamps one millisecond beyond the tolerance as expired', async () => {
    for (const timestamp of [NOW - DEFAULT_TOLERANCE_MS - 1, NOW + DEFAULT_TOLERANCE_MS + 1]) {
      expect(await verifySignature(BODY, sign(BODY, timestamp), SECRET, NOW)).toEqual({ valid: false, reason: 'expired' })
    }
  })

  it('honours a custom tolerance', async () => {
    expect(await verifySignature(BODY, sign(BODY, NOW - 1000), SECRET, NOW, 1000)).toEqual({ valid: true })
    expect(await verifySignature(BODY, sign(BODY, NOW - 1001), SECRET, NOW, 1000)).toEqual({ valid: false, reason: 'expired' })
  })
})
