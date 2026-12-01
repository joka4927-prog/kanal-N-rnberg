/**
 * Shares one pending load between all callers. With `refreshMs` the value is
 * reloaded on the first call after that many milliseconds (used by `astro dev`
 * so CMS edits appear on reload); without it the value is loaded exactly once
 * (production builds).
 */
export function memoizeLoad<T>(load: () => Promise<T>, options: { refreshMs?: number; now?: () => number } = {}): () => Promise<T> {
  const now = options.now ?? Date.now
  let cached: Promise<T> | undefined
  let loadedAt = 0
  return () => {
    if (options.refreshMs !== undefined && now() - loadedAt > options.refreshMs) cached = undefined
    if (!cached) {
      loadedAt = now()
      cached = load()
    }
    return cached
  }
}
