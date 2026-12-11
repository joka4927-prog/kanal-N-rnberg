/**
 * Domain model of the platform.
 *
 * These types are the contract between the CMS adapter (apps/web/src/infrastructure)
 * and every piece of business logic. They intentionally know nothing about Sanity,
 * GROQ, Astro or HTTP. The adapter maps raw CMS documents into these shapes after
 * validating them with Zod.
 */

/** Editorial workflow state, stored on every publishable document. */
export type PublicationStatus = 'draft' | 'in_review' | 'approved' | 'archived'

/** Whether the business has confirmed that it serves a municipality. */
export type CoverageStatus = 'unverified' | 'confirmed' | 'not_served'

/** How the operator delivers the work. Drives disclosure texts. */
export type BusinessModel = 'unconfirmed' | 'direct' | 'intermediary'

/**
 * Build environment.
 * - development: local `astro dev`, everything except archived content, never indexable
 * - preview: staging deployments for editors, same as development, never indexable
 * - production: only approved, quality-checked content; the only indexable environment
 */
export type SiteEnvironment = 'development' | 'preview' | 'production'

export interface GeoPoint {
  lat: number
  lng: number
}

/**
 * Portable Text blocks. The domain only needs to read plain text from them
 * (quality checks, descriptions), so the type stays structural.
 */
export type RichText = ReadonlyArray<RichTextBlock>

export interface RichTextBlock {
  _type: string
  _key?: string
  style?: string
  children?: ReadonlyArray<{ _type?: string; text?: string; marks?: string[] }>
  [key: string]: unknown
}

export interface ImageAsset {
  url: string
  width: number
  height: number
  alt: string
  /** Editor confirmed that the image may be used (own photo or licensed). */
  rightsConfirmed: boolean
  credit?: string
  lqip?: string
  /**
   * Generated with AI: an illustration, never a photo of a real job and never evidence (`beforeAfterPair`,
   * proof items). The visible label „KI-generiertes Symbolbild“ (`AiLabel`) follows SHOW_AI_IMAGE_LABEL in
   * apps/web/src/lib/aiImageMap.ts (owner 2026-12-11: off).
   */
  aiGenerated?: boolean
}

export interface FaqItem {
  question: string
  /** Plain text; paragraphs separated by a blank line. */
  answer: string
}

export interface ContentSection {
  key: string
  heading: string
  body: RichText
}

export interface Region {
  id: string
  name: string
  slug: string
  description?: string
  primaryCityId?: string
  status: PublicationStatus
  order: number
}

export interface City {
  id: string
  name: string
  slug: string
  state: string
  /** Landkreis or "kreisfreie Stadt", informational only. */
  district?: string
  regionId?: string
  postalCodes: string[]
  postalCodesVerified: boolean
  coverage: CoverageStatus
  location?: GeoPoint
  /** 1 = launch, 2 = regional expansion, 3 = extended market. */
  rolloutPhase: 1 | 2 | 3
  /** The primary city is served by the homepage, never by its own landing page. */
  isPrimary: boolean
  serviceIds: string[]
  nearbyCityIds: string[]
  /** What the place calls its subdivisions ("Stadtteile im Detail"). */
  districtLabel: DistrictLabel
  /** Official subdivisions; a group without name is a plain list. */
  districtGroups: DistrictGroup[]
  /** True when the list follows the statistical subdivision (statistische Bezirke), not everyday names. */
  districtsStatistical: boolean
  /** Official population with its reference date; shown only when both are known. */
  population?: { count: number; asOf: string }
  /** The company's own office in this place. Use branchAddress() to display it. */
  branch?: CityBranch
  /** E-mail address of this place (owner, 2026-12-10), shown on its contact card. Use townContactEmail(). */
  email?: string
}

export interface CityBranch {
  street: string
  postalCode: string
  /** The business confirmed that this is its own office (never a town hall or a letter box of someone else). */
  confirmed: boolean
}

export type DistrictLabel = 'Stadtteile' | 'Ortsteile' | 'Gemeindeteile'

export interface DistrictGroup {
  name?: string
  districts: string[]
}

export type ServiceIcon = 'pipe' | 'drain' | 'sewer' | 'camera' | 'toilet' | 'alert' | 'wrench' | 'jet' | 'calendar'

export interface Service {
  id: string
  slug: string
  title: string
  /** Short label for navigation and cards, e.g. "Kanalinspektion". */
  shortTitle: string
  summary: string
  icon: ServiceIcon
  heroTitle: string
  heroIntro: string
  heroImage?: ImageAsset
  /** Typical situations in which customers need the service. */
  symptoms: string[]
  sections: ContentSection[]
  faqs: FaqItem[]
  relatedServiceIds: string[]
  /** Emergency service lives at /notdienst/ and needs confirmed availability. */
  isEmergency: boolean
  order: number
  seoTitle?: string
  metaDescription?: string
  status: PublicationStatus
  updatedAt: string
}

export interface CityLandingPage {
  id: string
  cityId: string
  seoTitle: string
  metaDescription: string
  h1: string
  intro: RichText
  /** Who serves the location, how requests are handled, current availability. */
  localServiceInfo: RichText
  sections: ContentSection[]
  serviceIds: string[]
  articleIds: string[]
  faqs: FaqItem[]
  nearbyCityIds: string[]
  heroImage?: ImageAsset
  status: PublicationStatus
  indexingAllowed: boolean
  publishedAt?: string
  updatedAt: string
}

/**
 * One service in one town, e.g. „Kanalreinigung Fürth“ at /kanalreinigung-fuerth/ (owner, 2026-12-07).
 * Needs its own researched local text: pages that only swap the town or service name are doorway pages.
 */
export interface CityServicePage {
  id: string
  cityId: string
  serviceId: string
  seoTitle: string
  metaDescription: string
  h1: string
  intro: RichText
  /** What we do for this service in this town and what to tell us when calling. */
  localServiceInfo: RichText
  sections: ContentSection[]
  faqs: FaqItem[]
  status: PublicationStatus
  indexingAllowed: boolean
  publishedAt?: string
  updatedAt: string
}

export interface BlogCategory {
  id: string
  title: string
  slug: string
  description?: string
  order: number
}

export interface Author {
  id: string
  name: string
  role?: string
  bio?: string
  /** True for "Redaktion …" style authors that are not a natural person. */
  isOrganization: boolean
}

export interface BlogPost {
  id: string
  slug: string
  title: string
  excerpt: string
  categoryId?: string
  authorId?: string
  publishedAt?: string
  updatedAt: string
  heroImage?: ImageAsset
  body: RichText
  faqs: FaqItem[]
  serviceIds: string[]
  cityIds: string[]
  seoTitle?: string
  metaDescription?: string
  status: PublicationStatus
}

export interface CaseStudy {
  id: string
  title: string
  serviceId?: string
  cityId?: string
  /** Street-free location detail such as a district name. */
  locationDetail?: string
  date?: string
  description: RichText
  photos: ImageAsset[]
  /** Own photos of the same job before and after the work; shown only as a pair. */
  beforeImage?: ImageAsset
  afterImage?: ImageAsset
  publicationAuthorized: boolean
  status: PublicationStatus
}

/** Kinds of real evidence about the business (owner 2026-12-10: prepared, shown only once real items exist). */
export type ProofKind = 'team' | 'vehicle' | 'equipment' | 'qualification' | 'certificate'

/** One piece of real evidence: a team photo, a vehicle, a machine, a qualification or a certificate. */
export interface ProofItem {
  id: string
  kind: ProofKind
  title: string
  description?: string
  image?: ImageAsset
  /** Qualifications and certificates: who issued them (e.g. a chamber or an association). */
  issuer?: string
  /** ISO date; an expired certificate is never shown. */
  validUntil?: string
  /** The owner confirmed that it is real and the company's own (vehicle, machine, document). */
  verified: boolean
  /** Everyone recognisable in the photo agreed to its publication (team photos, § 22 KUG). */
  consentGiven: boolean
  /** AI-generated images are never evidence. */
  aiGenerated: boolean
  order: number
  status: PublicationStatus
}

export type StaticPageKind = 'company' | 'contact' | 'legal'

export interface StaticPage {
  id: string
  slug: string
  kind: StaticPageKind
  title: string
  intro?: string
  body: RichText
  seoTitle?: string
  metaDescription?: string
  /** Legal texts must be reviewed by a qualified person before going live. */
  legalReviewCompleted: boolean
  status: PublicationStatus
  updatedAt: string
}

export interface TrustPoint {
  title: string
  text: string
  icon: string
}

export type FeatureVisual = 'equipment' | 'pricing' | 'region'

/** Alternating image/text row ("Warum …" section). */
export interface FeatureRow {
  title: string
  text: string
  points: string[]
  image?: ImageAsset
  /** Illustration shown while no approved photo exists. */
  visual: FeatureVisual
}

export type ReviewCustomerType = 'owner' | 'landlord' | 'property_manager' | 'tenant' | 'business'

/**
 * A real customer review. Only reviews that were matched to an actual job
 * (verified) and whose author agreed to publication (consent) may appear.
 */
export interface Review {
  id: string
  authorName: string
  customerType?: ReviewCustomerType
  locationLabel?: string
  cityId?: string
  rating: number
  text: string
  date?: string
  source: 'direct' | 'google' | 'other'
  sourceUrl?: string
  verified: boolean
  consentGiven: boolean
  status: PublicationStatus
}

export interface ProcessStep {
  title: string
  text: string
}

export interface HomePage {
  seoTitle: string
  metaDescription: string
  heroEyebrow?: string
  heroTitle: string
  heroIntro: string
  heroPoints: string[]
  heroImage?: ImageAsset
  /** Short reasons directly below the hero (equipment, people, availability). */
  highlights: TrustPoint[]
  servicesHeading: string
  servicesIntro: string
  trustHeading: string
  trustIntro: string
  trustPoints: TrustPoint[]
  featuresHeading: string
  featuresIntro: string
  featureRows: FeatureRow[]
  reviewsHeading: string
  processHeading: string
  processIntro?: string
  processSteps: ProcessStep[]
  areasHeading: string
  areasIntro: string
  articlesHeading: string
  featuredPostIds: string[]
  /** Surrounding places previewed on the homepage ("Nürnberg und Umgebung"), editorial order. */
  featuredCityIds: string[]
  /** Local articles shown as two large cards („Nürnberg vor Ort“). */
  localPostIds: string[]
  faqHeading: string
  faqs: FaqItem[]
  contactHeading: string
  contactIntro: string
  /** Homepage texts contain business commitments, so they need approval too. */
  status: PublicationStatus
}

export interface PostalAddress {
  street: string
  postalCode: string
  city: string
}

export interface OpeningHours {
  label: string
  hours: string
}

export interface SiteSettings {
  /** Public brand. Empty until the business confirms it. */
  brandName: string
  legalName: string
  /** Name in the copyright line of the footer if it is not the operator of the business. */
  copyrightHolder?: string
  phoneDisplay?: string
  phoneE164?: string
  email?: string
  address?: PostalAddress
  addressVerified: boolean
  openingHours: OpeningHours[]
  openingHoursVerified: boolean
  businessModel: BusinessModel
  /** Text naming the contractual partner when the operator is an intermediary. */
  intermediaryDisclosure?: string
  emergencyServiceConfirmed: boolean
  serviceAreaStatement?: string
  socialLinks: { label: string; url: string }[]
  defaultMetaDescription: string
  defaultOgImage?: ImageAsset
}

export type RedirectStatus = 301 | 302 | 307 | 308

export interface Redirect {
  id: string
  from: string
  to: string
  statusCode: RedirectStatus
}

/** Everything the site needs for one build, already validated and mapped. */
export interface SiteContent {
  settings: SiteSettings
  home: HomePage
  regions: Region[]
  cities: City[]
  services: Service[]
  landingPages: CityLandingPage[]
  cityServicePages: CityServicePage[]
  categories: BlogCategory[]
  authors: Author[]
  posts: BlogPost[]
  caseStudies: CaseStudy[]
  proofItems: ProofItem[]
  reviews: Review[]
  pages: StaticPage[]
  redirects: Redirect[]
}
