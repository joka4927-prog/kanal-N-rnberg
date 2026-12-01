import type { Review, SiteEnvironment } from './model'
import { findPlaceholder } from './text'

/**
 * Review publication rules. Reviews are never generated or estimated:
 * - consent of the author is always required,
 * - production additionally requires an approved status and a verified job,
 * - the rating summary is calculated only from the reviews that are shown.
 */
export function isReviewPublishable(review: Review, env: SiteEnvironment): boolean {
  if (review.status === 'archived' || !review.consentGiven) return false
  if (!review.text.trim() || !review.authorName.trim() || findPlaceholder(`${review.text} ${review.authorName}`)) return false
  if (!Number.isInteger(review.rating) || review.rating < 1 || review.rating > 5) return false
  if (env === 'production') return review.status === 'approved' && review.verified
  return true
}

export interface ReviewSummary {
  count: number
  /** Average rating rounded to one decimal, or undefined without reviews. */
  average?: number
}

export function summarizeReviews(reviews: readonly Review[]): ReviewSummary {
  if (reviews.length === 0) return { count: 0 }
  const sum = reviews.reduce((total, r) => total + r.rating, 0)
  return { count: reviews.length, average: Math.round((sum / reviews.length) * 10) / 10 }
}

/** "Kerstin W." → "KW" */
export function initials(name: string): string {
  return name
    .split(/[\s.-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}
