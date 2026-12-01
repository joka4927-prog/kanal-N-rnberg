/**
 * Verification of Sanity GROQ-powered webhook signatures.
 *
 * Header format: `sanity-webhook-signature: t=<timestamp ms>,v1=<signature>`
 * where signature = base64url(HMAC-SHA256(secret, `${timestamp}.${rawBody}`)), unpadded.
 * Mirrors @sanity/webhook (webhook-toolkit), plus a replay window and a
 * constant-time comparison, both of which the toolkit does not provide.
 */

export const SIGNATURE_HEADER = 'sanity-webhook-signature'
export const DEFAULT_TOLERANCE_MS = 5 * 60_000

const HEADER_PATTERN = /^t=(\d+)[, ]+v1=([^, ]+)$/

export interface ParsedSignature {
  timestamp: number
  signature: string
}

export function parseSignatureHeader(header: string | null | undefined): ParsedSignature | null {
  if (!header) return null
  const match = HEADER_PATTERN.exec(header.trim())
  if (!match) return null
  const timestamp = Number(match[1])
  if (!Number.isSafeInteger(timestamp)) return null
  return { timestamp, signature: match[2] as string }
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export async function computeSignature(rawBody: string, secret: string, timestamp: number): Promise<string> {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const mac = await crypto.subtle.sign('HMAC', key, encoder.encode(`${timestamp}.${rawBody}`))
  return toBase64Url(new Uint8Array(mac))
}

/** Compares two strings in time independent of where they first differ. */
export function timingSafeEqual(a: string, b: string): boolean {
  const length = Math.max(a.length, b.length)
  let diff = a.length ^ b.length
  for (let i = 0; i < length; i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0)
  return diff === 0
}

export type SignatureCheck = { valid: true } | { valid: false; reason: 'missing' | 'malformed' | 'expired' | 'mismatch' }

export async function verifySignature(
  rawBody: string,
  header: string | null,
  secret: string,
  nowMs: number,
  toleranceMs: number = DEFAULT_TOLERANCE_MS,
): Promise<SignatureCheck> {
  if (!header) return { valid: false, reason: 'missing' }
  const parsed = parseSignatureHeader(header)
  if (!parsed) return { valid: false, reason: 'malformed' }
  if (Math.abs(nowMs - parsed.timestamp) > toleranceMs) return { valid: false, reason: 'expired' }
  const expected = await computeSignature(rawBody, secret, parsed.timestamp)
  return timingSafeEqual(expected, parsed.signature) ? { valid: true } : { valid: false, reason: 'mismatch' }
}
