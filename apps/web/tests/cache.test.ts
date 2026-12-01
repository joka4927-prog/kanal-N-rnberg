import { describe, expect, it } from 'vitest'
import { memoizeLoad } from '../src/infrastructure/content/cache'

describe('content loading cache', () => {
  it('loads once and shares the pending load without a refresh interval (production build)', async () => {
    let loads = 0
    const get = memoizeLoad(async () => ++loads)
    const first = get()
    expect(get()).toBe(first)
    expect(await first).toBe(1)
    expect(await get()).toBe(1)
    expect(loads).toBe(1)
  })

  it('reloads after the refresh interval (astro dev)', async () => {
    let time = 0
    let loads = 0
    const get = memoizeLoad(async () => ++loads, { refreshMs: 5000, now: () => time })
    expect(await get()).toBe(1)
    time = 5000
    expect(await get()).toBe(1) // exactly at the limit: still cached
    time = 5001
    expect(await get()).toBe(2)
    time = 6000
    expect(await get()).toBe(2) // interval restarts after each reload
  })
})
