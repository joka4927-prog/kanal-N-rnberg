import type {
  CaseStudy,
  City,
  CityBranch,
  ImageAsset,
  PostalAddress,
  ProofItem,
  ProofKind,
  PublicationStatus,
  SiteEnvironment,
  SiteSettings,
} from './model'
import { contactEmail, townOwnEmail } from './quality'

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

/**
 * The office address a visitor may see. A wrong business address misleads customers, so a
 * build that search engines index (production, an opened preview) shows only addresses the
 * business confirmed as its own office; closed builds show the others too.
 */
export function branchAddress(city: City, indexed: boolean): CityBranch | undefined {
  return city.branch?.confirmed || !indexed ? city.branch : undefined
}

/**
 * The company's own office (`siteSettings.address`; owner 2026-12-09: Katzwanger Straße 150, Nürnberg,
 * shown once the contractual right to use it is confirmed = `addressVerified`). Same rule as branches:
 * an indexed build shows it only when confirmed, closed builds show it for review.
 */
export function officeAddress(settings: Pick<SiteSettings, 'address' | 'addressVerified'>, indexed: boolean): PostalAddress | undefined {
  return settings.address && (settings.addressVerified || !indexed) ? settings.address : undefined
}

/** Address on the contact card of a place: the company office for the primary city, otherwise the town's branch. */
export function contactAddress(
  city: City,
  settings: Pick<SiteSettings, 'address' | 'addressVerified'>,
  indexed: boolean,
): (PostalAddress & { office: boolean }) | undefined {
  const office = city.isPrimary ? officeAddress(settings, indexed) : undefined
  if (office) return { ...office, office: true }
  const branch = branchAddress(city, indexed)
  return branch && { street: branch.street, postalCode: branch.postalCode, city: city.name, office: false }
}

/**
 * Contact block of a town in the footer of its pages (owner, 2026-12-11: on the Erlangen page the footer shows
 * Erlangen's address with map link and e-mail, „the same for other cities“, and the company block – office,
 * phone, kontakt@ – „stay too“). The town's shown branch address and its own e-mail; none for Nürnberg (its page is
 * the homepage, the company block names the office), for pages without a town, or when the town has neither.
 */
export function townFooterContact(
  city: City | undefined,
  settings: Pick<SiteSettings, 'email'>,
  indexed: boolean,
): { name: string; address?: PostalAddress; email?: string } | undefined {
  if (!city || city.isPrimary) return undefined
  const branch = branchAddress(city, indexed)
  const address = branch && { street: branch.street, postalCode: branch.postalCode, city: city.name }
  const own = townOwnEmail(city)
  const email = own && own.toLowerCase() !== contactEmail(settings)?.toLowerCase() ? own : undefined
  return address || email ? { name: city.name, ...(address && { address }), ...(email && { email }) } : undefined
}

/** Google Maps search for an address (contact cards and footer). */
export function mapsSearchUrl(address: PostalAddress): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${address.street}, ${address.postalCode} ${address.city}`)}`
}

/**
 * Real evidence that may be shown (team photos, vehicles, machines, qualifications, certificates).
 * Nothing is invented and nothing empty is shown: an item needs the owner's confirmation that it is
 * real (`verified`), never an AI image, an image only with confirmed rights, a team photo only with
 * the consent of the people in it, vehicles, machines and team only with a photo, and a certificate
 * only while it is valid. Status as everywhere: production shows approved items, previews all but archived.
 */
export function publishableProof(
  items: readonly ProofItem[],
  options: { env: SiteEnvironment; today: string; kinds?: readonly ProofKind[] },
): ProofItem[] {
  return items
    .filter((item) => !options.kinds || options.kinds.includes(item.kind))
    .filter((item) => isStatusVisible(item.status, options.env) && item.verified && !item.aiGenerated)
    .filter((item) => !item.image || item.image.rightsConfirmed)
    .filter((item) => (PHOTO_KINDS.has(item.kind) ? Boolean(item.image) : true))
    .filter((item) => item.kind !== 'team' || item.consentGiven)
    .filter((item) => !item.validUntil || item.validUntil >= options.today)
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, 'de'))
}

/** Evidence that is only meaningful as a photo. */
const PHOTO_KINDS: ReadonlySet<ProofKind> = new Set(['team', 'vehicle', 'equipment'])

/**
 * Before/after photos of a job: only as a pair, only with confirmed rights for both, and never an AI
 * image (an illustration shows no real result, even with its label).
 */
export function beforeAfterPair(
  study: Pick<CaseStudy, 'beforeImage' | 'afterImage'>,
): { before: ImageAsset; after: ImageAsset } | undefined {
  const { beforeImage: before, afterImage: after } = study
  const real = (image: ImageAsset | undefined): image is ImageAsset => Boolean(image?.rightsConfirmed && !image.aiGenerated)
  return real(before) && real(after) ? { before, after } : undefined
}

/** Unknown or misspelled values fall back to the most restrictive environment's opposite: never indexable. */
export function parseEnvironment(value: string | undefined): SiteEnvironment {
  if (value === 'production' || value === 'preview' || value === 'development') return value
  return 'development'
}

/** Production is always indexable; a preview only when the owner opened it to search engines; development never. */
export function environmentAllowsIndexing(env: SiteEnvironment, previewIndexing = false): boolean {
  return env === 'production' || (env === 'preview' && previewIndexing)
}

export class ProductionReadinessError extends Error {
  constructor(readonly problems: readonly string[]) {
    super(`Produktions-Build abgebrochen – die Website ist nicht veröffentlichungsbereit:\n${problems.map((p) => `  • ${p}`).join('\n')}`)
    this.name = 'ProductionReadinessError'
  }
}
