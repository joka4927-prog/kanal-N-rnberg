import type { PublicationStatus, SiteEnvironment } from './model'

/**
 * Publication policy (fail-safe).
 *
 * Production is the only environment that can produce indexable pages, and it
 * only routes content whose editorial status is "approved". Every other
 * environment shows drafts for review but is never indexable.
 */

export const STATUS_LABELS: Record<PublicationStatus, string> = {
  draft: 'Entwurf',
  in_review: 'In Prüfung',
  approved: 'Freigegeben',
  archived: 'Archiviert',
}

export function isStatusVisible(status: PublicationStatus, env: SiteEnvironment): boolean {
  if (status === 'archived') return false
  return env === 'production' ? status === 'approved' : true
}

/** Unknown or misspelled values fall back to the most restrictive environment's opposite: never indexable. */
export function parseEnvironment(value: string | undefined): SiteEnvironment {
  if (value === 'production' || value === 'preview' || value === 'development') return value
  return 'development'
}

export function environmentAllowsIndexing(env: SiteEnvironment): boolean {
  return env === 'production'
}

export class ProductionReadinessError extends Error {
  constructor(readonly problems: readonly string[]) {
    super(`Produktions-Build abgebrochen – die Website ist nicht veröffentlichungsbereit:\n${problems.map((p) => `  • ${p}`).join('\n')}`)
    this.name = 'ProductionReadinessError'
  }
}
