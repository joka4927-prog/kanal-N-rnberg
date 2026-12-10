import { describe, expect, it } from 'vitest'
import { CALL_CLICK_LIMITS, CALL_CLICK_PATH, CALL_CLICK_REPORT_PATH, CALL_PLACEMENTS, callClickSchema } from '../src'

const accepts = (input: unknown) => callClickSchema.safeParse(input).success

describe('callClickSchema', () => {
  it('accepts the root, one segment and nested paths with every placement', () => {
    for (const placement of CALL_PLACEMENTS) expect(accepts({ path: '/', placement })).toBe(true)
    expect(accepts({ path: '/rohrreinigung-fuerth/', placement: 'call-bar' })).toBe(true)
    expect(accepts({ path: '/ratgeber/toilette-verstopft-was-tun/', placement: 'main' })).toBe(true)
    expect(accepts({ path: '/a/b/c/', placement: 'footer' })).toBe(true)
  })

  it('rejects paths that are not clean, lower-case site paths', () => {
    for (const path of [
      '',
      'kontakt/', // no leading slash
      '/kontakt', // no trailing slash
      '/kontakt/?utm_source=x', // query string
      '/kontakt/#rueckruf', // fragment
      '/Kontakt/', // upper case
      '/kontakt//', // empty segment
      '/kontakt/index.html',
      'https://kanalreinigung-zentrale.de/',
      '/ü/',
    ]) {
      expect(accepts({ path, placement: 'main' }), path).toBe(false)
    }
  })

  it('limits the path to maxPathLength characters', () => {
    const exact = `/${'a'.repeat(CALL_CLICK_LIMITS.maxPathLength - 2)}/`
    expect(exact).toHaveLength(CALL_CLICK_LIMITS.maxPathLength)
    expect(accepts({ path: exact, placement: 'main' })).toBe(true)
    expect(accepts({ path: `/${'a'.repeat(CALL_CLICK_LIMITS.maxPathLength - 1)}/`, placement: 'main' })).toBe(false)
  })

  it('accepts only the known placements and no further fields', () => {
    expect(accepts({ path: '/', placement: 'sidebar' })).toBe(false)
    expect(accepts({ path: '/' })).toBe(false)
    expect(accepts({ placement: 'main' })).toBe(false)
    expect(accepts({ path: '/', placement: 'main', visitorId: 'x' })).toBe(false)
    expect(accepts({ path: '/', placement: 'main', referrer: 'https://example.org/' })).toBe(false)
  })
})

describe('call-click routes', () => {
  it('are versioned API paths, the report below the click endpoint', () => {
    expect(CALL_CLICK_PATH).toMatch(/^\/v1\/[a-z/-]+[a-z]$/)
    expect(CALL_CLICK_REPORT_PATH.startsWith(`${CALL_CLICK_PATH}/`)).toBe(true)
    expect(CALL_CLICK_REPORT_PATH.length).toBeGreaterThan(CALL_CLICK_PATH.length + 1)
  })
})
