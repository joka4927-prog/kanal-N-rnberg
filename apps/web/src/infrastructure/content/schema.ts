import type {
  BlogPost,
  CaseStudy,
  ProofItem,
  City,
  DistrictGroup,
  DistrictLabel,
  CityLandingPage,
  CityServicePage,
  FaqItem,
  HomePage,
  ImageAsset,
  RichText,
  Service,
  ServiceIcon,
  SiteContent,
  SiteSettings,
  StaticPage,
} from '@nsp/domain'
import { createImageUrlBuilder } from '@sanity/image-url'
import { z } from 'zod'

/**
 * Application boundary: raw GROQ results are validated here and mapped into
 * domain types. Anything malformed fails the build with a precise message
 * instead of rendering a broken page. Missing optional values (GROQ returns
 * null) become safe defaults; missing required values are errors.
 */

const str = z.string()
const optStr = z
  .string()
  .nullish()
  .transform((v) => v ?? undefined)
const strDefault = (fallback = '') =>
  z
    .string()
    .nullish()
    .transform((v) => v ?? fallback)
const bool = z
  .boolean()
  .nullish()
  .transform((v) => v ?? false)
const ids = z
  .array(z.string())
  .nullish()
  .transform((v) => v ?? [])
const statusSchema = z
  .enum(['draft', 'in_review', 'approved', 'archived'])
  .nullish()
  .transform((v) => v ?? 'draft')

const richTextSchema = z
  .array(z.looseObject({ _type: z.string(), _key: z.string().optional() }))
  .nullish()
  .transform((v) => (v ?? []) as unknown as RichText)

const rawImageSchema = z
  .object({
    alt: optStr,
    credit: optStr,
    rightsConfirmed: bool,
    aiGenerated: bool,
    crop: z.unknown().optional(),
    hotspot: z.unknown().optional(),
    asset: z
      .object({ _id: str, url: str, originalFilename: optStr, width: z.number().nullish(), height: z.number().nullish(), lqip: optStr })
      .nullish(),
  })
  .nullish()

/**
 * The uploaded file name, kept in the image URL (`…/abc-1448x1086.webp/hochdruck-kanalreinigung-symbolbild.webp`)
 * when it is a clean German slug. Camera or Wikimedia names („IMG_0042.JPG“, „Nuernberg_Hufelandstr.JPG“) are left out.
 */
export function vanityFilename(name: string | undefined): string | undefined {
  return name && /^[a-z0-9]+(?:-[a-z0-9]+)*\.(?:webp|jpe?g|png|avif)$/.test(name) ? name : undefined
}

const trustPointsSchema = z.array(z.object({ title: strDefault(), text: strDefault(), icon: strDefault('document') })).nullish()
const faqSchema = z.array(z.object({ question: strDefault(), answer: strDefault() })).nullish()
const sectionsSchema = z
  .array(z.object({ key: str, heading: strDefault(), body: richTextSchema }))
  .nullish()
  .transform((v) => v ?? [])

export const rawContentSchema = z.object({
  settings: z
    .object({
      brandName: strDefault(),
      legalName: strDefault(),
      copyrightHolder: optStr,
      phoneDisplay: optStr,
      phoneE164: optStr,
      email: optStr,
      address: z.object({ street: optStr, postalCode: optStr, city: optStr }).nullish(),
      addressVerified: bool,
      openingHours: z.array(z.object({ label: strDefault(), hours: strDefault() })).nullish(),
      openingHoursVerified: bool,
      businessModel: z.enum(['unconfirmed', 'direct', 'intermediary']).nullish(),
      intermediaryDisclosure: optStr,
      emergencyServiceConfirmed: bool,
      serviceAreaStatement: optStr,
      socialLinks: z.array(z.object({ label: strDefault(), url: strDefault() })).nullish(),
      defaultMetaDescription: strDefault(),
      defaultOgImage: rawImageSchema,
    })
    .nullable(),
  home: z
    .object({
      seoTitle: strDefault(),
      metaDescription: strDefault(),
      heroEyebrow: optStr,
      heroTitle: str,
      heroIntro: strDefault(),
      heroPoints: z.array(z.string()).nullish(),
      heroImage: rawImageSchema,
      highlights: trustPointsSchema,
      servicesHeading: strDefault('Leistungen'),
      servicesIntro: strDefault(),
      trustHeading: strDefault(),
      trustIntro: strDefault(),
      trustPoints: trustPointsSchema,
      featuresHeading: strDefault(),
      featuresIntro: strDefault(),
      featureRows: z
        .array(
          z.object({
            title: strDefault(),
            text: strDefault(),
            points: z.array(z.string()).nullish(),
            visual: z.enum(['equipment', 'pricing', 'region']).nullish(),
            image: rawImageSchema,
          }),
        )
        .nullish(),
      reviewsHeading: strDefault(),
      processHeading: strDefault('Ablauf'),
      processIntro: optStr,
      processSteps: z.array(z.object({ title: strDefault(), text: strDefault() })).nullish(),
      areasHeading: strDefault('Einsatzgebiete'),
      areasIntro: strDefault(),
      articlesHeading: strDefault('Ratgeber'),
      featuredPostIds: ids,
      featuredCityIds: ids,
      localPostIds: ids,
      faqHeading: strDefault('Häufige Fragen'),
      faqs: faqSchema,
      contactHeading: strDefault('Kontakt'),
      contactIntro: strDefault(),
      status: statusSchema,
    })
    .nullable(),
  regions: z.array(
    z.object({
      id: str,
      name: str,
      slug: str,
      description: optStr,
      primaryCityId: optStr,
      status: statusSchema,
      order: z.number().nullish(),
    }),
  ),
  cities: z.array(
    z.object({
      id: str,
      name: str,
      slug: str,
      state: strDefault('Bayern'),
      district: optStr,
      regionId: optStr,
      postalCodes: z.array(z.string()).nullish(),
      postalCodesVerified: bool,
      coverage: z.enum(['unverified', 'confirmed', 'not_served']).nullish(),
      location: z.object({ lat: z.number(), lng: z.number() }).nullish(),
      rolloutPhase: z.number().int().min(1).max(3).nullish(),
      isPrimary: bool,
      population: z.number().int().positive().nullish(),
      populationAsOf: optStr,
      branchStreet: optStr,
      branchPostalCode: z
        .string()
        .regex(/^\d{5}$/)
        .nullish(),
      branchConfirmed: bool,
      email: optStr,
      districts: z
        .array(
          z.object({ name: str, group: optStr, kind: z.enum(['stadtteil', 'ortsteil', 'gemeindeteil', 'statistischer_bezirk']).nullish() }),
        )
        .nullish(),
      servicesIds: ids,
      nearbyCitiesIds: ids,
    }),
  ),
  services: z.array(
    z.object({
      id: str,
      slug: str,
      title: str,
      shortTitle: optStr,
      summary: strDefault(),
      icon: z.enum(['pipe', 'drain', 'sewer', 'camera', 'toilet', 'alert', 'wrench', 'jet', 'calendar']).nullish(),
      heroTitle: optStr,
      heroIntro: strDefault(),
      heroImage: rawImageSchema,
      symptoms: z.array(z.string()).nullish(),
      sections: sectionsSchema,
      faqs: faqSchema,
      relatedServicesIds: ids,
      isEmergency: bool,
      order: z.number().nullish(),
      seoTitle: optStr,
      metaDescription: optStr,
      status: statusSchema,
      updatedAt: str,
    }),
  ),
  landingPages: z.array(
    z.object({
      id: str,
      cityId: str,
      seoTitle: strDefault(),
      metaDescription: strDefault(),
      h1: strDefault(),
      intro: richTextSchema,
      localServiceInfo: richTextSchema,
      sections: sectionsSchema,
      faqs: faqSchema,
      heroImage: rawImageSchema,
      servicesIds: ids,
      relatedPostsIds: ids,
      nearbyCitiesIds: ids,
      status: statusSchema,
      indexingAllowed: bool,
      publishedAt: optStr,
      updatedAt: str,
    }),
  ),
  cityServicePages: z
    .array(
      z.object({
        id: str,
        cityId: str,
        serviceId: str,
        seoTitle: strDefault(),
        metaDescription: strDefault(),
        h1: strDefault(),
        intro: richTextSchema,
        localServiceInfo: richTextSchema,
        sections: sectionsSchema,
        faqs: faqSchema,
        status: statusSchema,
        indexingAllowed: bool,
        publishedAt: optStr,
        updatedAt: str,
      }),
    )
    .nullish(),
  categories: z.array(z.object({ id: str, title: str, slug: str, description: optStr, order: z.number().nullish() })),
  authors: z.array(z.object({ id: str, name: str, role: optStr, bio: optStr, isOrganization: z.boolean().nullish() })),
  posts: z.array(
    z.object({
      id: str,
      slug: str,
      title: str,
      excerpt: strDefault(),
      categoryId: optStr,
      authorId: optStr,
      publishedAt: optStr,
      updatedAt: str,
      heroImage: rawImageSchema,
      body: richTextSchema,
      faqs: faqSchema,
      relatedServicesIds: ids,
      relatedCitiesIds: ids,
      seoTitle: optStr,
      metaDescription: optStr,
      status: statusSchema,
    }),
  ),
  caseStudies: z.array(
    z.object({
      id: str,
      title: strDefault(),
      serviceId: optStr,
      cityId: optStr,
      locationDetail: optStr,
      date: optStr,
      description: richTextSchema,
      photos: z.array(rawImageSchema).nullish(),
      beforeImage: rawImageSchema,
      afterImage: rawImageSchema,
      publicationAuthorized: bool,
      status: statusSchema,
    }),
  ),
  // Recorded snapshots before 2026-12-10 have no proof items.
  proofItems: z
    .array(
      z.object({
        id: str,
        kind: z.enum(['team', 'vehicle', 'equipment', 'qualification', 'certificate']),
        title: strDefault(),
        description: optStr,
        image: rawImageSchema,
        issuer: optStr,
        validUntil: optStr,
        verified: bool,
        consentGiven: bool,
        aiGenerated: bool,
        order: z.number().nullish(),
        status: statusSchema,
      }),
    )
    .nullish(),
  reviews: z
    .array(
      z.object({
        id: str,
        authorName: strDefault(),
        customerType: z.enum(['owner', 'landlord', 'property_manager', 'tenant', 'business']).nullish(),
        locationLabel: optStr,
        cityId: optStr,
        rating: z.number().nullish(),
        text: strDefault(),
        date: optStr,
        source: z.enum(['direct', 'google', 'other']).nullish(),
        sourceUrl: optStr,
        verified: bool,
        consentGiven: bool,
        status: statusSchema,
      }),
    )
    .nullish(),
  pages: z.array(
    z.object({
      id: str,
      slug: str,
      kind: z.enum(['company', 'contact', 'legal']).nullish(),
      title: str,
      intro: optStr,
      body: richTextSchema,
      seoTitle: optStr,
      metaDescription: optStr,
      legalReviewCompleted: bool,
      status: statusSchema,
      updatedAt: str,
    }),
  ),
  redirects: z.array(
    z.object({
      id: str,
      from: str,
      to: str,
      statusCode: z.union([z.literal(301), z.literal(302), z.literal(307), z.literal(308)]).nullish(),
    }),
  ),
})

export type RawContent = z.input<typeof rawContentSchema>
type ParsedContent = z.output<typeof rawContentSchema>
type RawImage = z.output<typeof rawImageSchema>

export class ContentValidationError extends Error {
  constructor(readonly issues: z.core.$ZodIssue[]) {
    super(
      `CMS-Inhalte entsprechen nicht dem erwarteten Format:\n${issues
        .slice(0, 20)
        .map((i) => `  • ${i.path.join('.')}: ${i.message}`)
        .join('\n')}`,
    )
    this.name = 'ContentValidationError'
  }
}

export interface MapOptions {
  projectId: string
  dataset: string
}

function toFaqs(faqs: { question: string; answer: string }[] | null | undefined): FaqItem[] {
  return (faqs ?? []).filter((f) => f.question.trim() && f.answer.trim())
}

/** Maps a validated snapshot into domain types. */
type DistrictKind = 'stadtteil' | 'ortsteil' | 'gemeindeteil' | 'statistischer_bezirk'
const DISTRICT_LABEL: Record<Exclude<DistrictKind, 'statistischer_bezirk'>, DistrictLabel> = {
  stadtteil: 'Stadtteile',
  ortsteil: 'Ortsteile',
  gemeindeteil: 'Gemeindeteile',
}

/** District documents → ordered groups (by their "group" value), label and statistical flag for a city. */
export function toDistricts(rows: { name: string; group?: string; kind?: DistrictKind | null }[]) {
  const groups = new Map<string, DistrictGroup>()
  for (const row of rows) {
    const name = row.name.trim()
    if (!name) continue
    const key = row.group?.trim() ?? ''
    if (!groups.has(key)) groups.set(key, { name: key || undefined, districts: [] })
    groups.get(key)!.districts.push(name)
  }
  const statistical = rows.some((r) => r.kind === 'statistischer_bezirk')
  const counts = new Map<DistrictLabel, number>()
  for (const r of rows)
    if (r.kind && r.kind !== 'statistischer_bezirk') counts.set(DISTRICT_LABEL[r.kind], (counts.get(DISTRICT_LABEL[r.kind]) ?? 0) + 1)
  const label = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'Stadtteile'
  return {
    districtGroups: [...groups.values()],
    districtLabel: statistical ? ('Stadtteile' as const) : label,
    districtsStatistical: statistical,
  }
}

export function mapContent(raw: unknown, options: MapOptions): SiteContent {
  const parsed = rawContentSchema.safeParse(raw)
  if (!parsed.success) throw new ContentValidationError(parsed.error.issues)
  const data: ParsedContent = parsed.data
  if (!data.settings)
    throw new ContentValidationError([
      { code: 'custom', path: ['settings'], message: 'Dokument „Firmendaten“ (siteSettings) fehlt.', input: null } as z.core.$ZodIssue,
    ])
  if (!data.home)
    throw new ContentValidationError([
      { code: 'custom', path: ['home'], message: 'Dokument „Startseite“ (homePage) fehlt.', input: null } as z.core.$ZodIssue,
    ])

  const builder = createImageUrlBuilder({ projectId: options.projectId, dataset: options.dataset })
  const image = (img: RawImage): ImageAsset | undefined => {
    if (!img?.asset) return undefined
    const source = builder.image({ asset: { _ref: img.asset._id }, crop: img.crop as never, hotspot: img.hotspot as never }).auto('format')
    const vanity = vanityFilename(img.asset.originalFilename)
    const url = (vanity ? source.vanityName(vanity) : source).url()
    return {
      url,
      width: img.asset.width ?? 1600,
      height: img.asset.height ?? 900,
      alt: img.alt ?? '',
      rightsConfirmed: img.rightsConfirmed,
      credit: img.credit,
      lqip: img.asset.lqip,
      ...(img.aiGenerated ? { aiGenerated: true } : {}),
    }
  }

  const s = data.settings
  const address =
    s.address?.street && s.address.postalCode && s.address.city
      ? { street: s.address.street, postalCode: s.address.postalCode, city: s.address.city }
      : undefined
  const settings: SiteSettings = {
    brandName: s.brandName,
    legalName: s.legalName,
    copyrightHolder: s.copyrightHolder,
    phoneDisplay: s.phoneDisplay,
    phoneE164: s.phoneE164,
    email: s.email,
    address,
    addressVerified: s.addressVerified && Boolean(address),
    openingHours: (s.openingHours ?? []).filter((h) => h.label && h.hours),
    openingHoursVerified: s.openingHoursVerified,
    businessModel: s.businessModel ?? 'unconfirmed',
    intermediaryDisclosure: s.intermediaryDisclosure,
    emergencyServiceConfirmed: s.emergencyServiceConfirmed,
    serviceAreaStatement: s.serviceAreaStatement,
    socialLinks: (s.socialLinks ?? []).filter((l) => l.url),
    defaultMetaDescription: s.defaultMetaDescription,
    defaultOgImage: image(s.defaultOgImage),
  }

  const h = data.home
  const home: HomePage = {
    seoTitle: h.seoTitle,
    metaDescription: h.metaDescription,
    heroEyebrow: h.heroEyebrow,
    heroTitle: h.heroTitle,
    heroIntro: h.heroIntro,
    heroPoints: h.heroPoints ?? [],
    heroImage: image(h.heroImage),
    highlights: h.highlights ?? [],
    servicesHeading: h.servicesHeading,
    servicesIntro: h.servicesIntro,
    trustHeading: h.trustHeading,
    trustIntro: h.trustIntro,
    trustPoints: h.trustPoints ?? [],
    featuresHeading: h.featuresHeading,
    featuresIntro: h.featuresIntro,
    featureRows: (h.featureRows ?? [])
      .filter((row) => row.title.trim())
      .map((row) => ({
        title: row.title,
        text: row.text,
        points: row.points ?? [],
        visual: row.visual ?? 'equipment',
        image: image(row.image),
      })),
    reviewsHeading: h.reviewsHeading,
    processHeading: h.processHeading,
    processIntro: h.processIntro,
    processSteps: h.processSteps ?? [],
    areasHeading: h.areasHeading,
    areasIntro: h.areasIntro,
    articlesHeading: h.articlesHeading,
    featuredPostIds: h.featuredPostIds,
    featuredCityIds: h.featuredCityIds,
    localPostIds: h.localPostIds,
    faqHeading: h.faqHeading,
    faqs: toFaqs(h.faqs),
    contactHeading: h.contactHeading,
    contactIntro: h.contactIntro,
    status: h.status,
  }

  const cities: City[] = data.cities.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    state: c.state,
    district: c.district,
    regionId: c.regionId,
    postalCodes: c.postalCodes ?? [],
    postalCodesVerified: c.postalCodesVerified,
    coverage: c.coverage ?? 'unverified',
    location: c.location ?? undefined,
    rolloutPhase: (c.rolloutPhase ?? 3) as City['rolloutPhase'],
    isPrimary: c.isPrimary,
    serviceIds: c.servicesIds,
    nearbyCityIds: c.nearbyCitiesIds,
    ...toDistricts(c.districts ?? []),
    population: c.population && c.populationAsOf ? { count: c.population, asOf: c.populationAsOf } : undefined,
    branch:
      c.branchStreet && c.branchPostalCode
        ? { street: c.branchStreet, postalCode: c.branchPostalCode, confirmed: c.branchConfirmed }
        : undefined,
    email: c.email ?? undefined,
  }))

  const services: Service[] = data.services.map((svc) => ({
    id: svc.id,
    slug: svc.slug,
    title: svc.title,
    shortTitle: svc.shortTitle ?? svc.title,
    summary: svc.summary,
    icon: (svc.icon ?? 'pipe') as ServiceIcon,
    heroTitle: svc.heroTitle ?? svc.title,
    heroIntro: svc.heroIntro,
    heroImage: image(svc.heroImage),
    symptoms: svc.symptoms ?? [],
    sections: svc.sections,
    faqs: toFaqs(svc.faqs),
    relatedServiceIds: svc.relatedServicesIds,
    isEmergency: svc.isEmergency,
    order: svc.order ?? 100,
    seoTitle: svc.seoTitle,
    metaDescription: svc.metaDescription,
    status: svc.status,
    updatedAt: svc.updatedAt,
  }))

  const landingPages: CityLandingPage[] = data.landingPages.map((p) => ({
    id: p.id,
    cityId: p.cityId,
    seoTitle: p.seoTitle,
    metaDescription: p.metaDescription,
    h1: p.h1,
    intro: p.intro,
    localServiceInfo: p.localServiceInfo,
    sections: p.sections,
    serviceIds: p.servicesIds,
    articleIds: p.relatedPostsIds,
    faqs: toFaqs(p.faqs),
    nearbyCityIds: p.nearbyCitiesIds,
    heroImage: image(p.heroImage),
    status: p.status,
    indexingAllowed: p.indexingAllowed,
    publishedAt: p.publishedAt,
    updatedAt: p.updatedAt,
  }))

  const cityServicePages: CityServicePage[] = (data.cityServicePages ?? []).map((p) => ({
    id: p.id,
    cityId: p.cityId,
    serviceId: p.serviceId,
    seoTitle: p.seoTitle,
    metaDescription: p.metaDescription,
    h1: p.h1,
    intro: p.intro,
    localServiceInfo: p.localServiceInfo,
    sections: p.sections,
    faqs: toFaqs(p.faqs),
    status: p.status,
    indexingAllowed: p.indexingAllowed,
    publishedAt: p.publishedAt,
    updatedAt: p.updatedAt,
  }))

  const posts: BlogPost[] = data.posts.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    categoryId: p.categoryId,
    authorId: p.authorId,
    publishedAt: p.publishedAt,
    updatedAt: p.updatedAt,
    heroImage: image(p.heroImage),
    body: p.body,
    faqs: toFaqs(p.faqs),
    serviceIds: p.relatedServicesIds,
    cityIds: p.relatedCitiesIds,
    seoTitle: p.seoTitle,
    metaDescription: p.metaDescription,
    status: p.status,
  }))

  const caseStudies: CaseStudy[] = data.caseStudies.map((c) => ({
    id: c.id,
    title: c.title,
    serviceId: c.serviceId,
    cityId: c.cityId,
    locationDetail: c.locationDetail,
    date: c.date,
    description: c.description,
    photos: (c.photos ?? []).map(image).filter((i): i is ImageAsset => Boolean(i)),
    beforeImage: image(c.beforeImage),
    afterImage: image(c.afterImage),
    publicationAuthorized: c.publicationAuthorized,
    status: c.status,
  }))

  const proofItems: ProofItem[] = (data.proofItems ?? []).map((p) => ({
    id: p.id,
    kind: p.kind,
    title: p.title,
    description: p.description,
    image: image(p.image),
    issuer: p.issuer,
    validUntil: p.validUntil,
    verified: p.verified,
    consentGiven: p.consentGiven,
    aiGenerated: p.aiGenerated,
    order: p.order ?? 10,
    status: p.status,
  }))

  const pages: StaticPage[] = data.pages.map((p) => ({
    id: p.id,
    slug: p.slug,
    kind: p.kind ?? 'company',
    title: p.title,
    intro: p.intro,
    body: p.body,
    seoTitle: p.seoTitle,
    metaDescription: p.metaDescription,
    legalReviewCompleted: p.legalReviewCompleted,
    status: p.status,
    updatedAt: p.updatedAt,
  }))

  return {
    settings,
    home,
    regions: data.regions.map((r) => ({ ...r, order: r.order ?? 100 })),
    cities,
    services,
    landingPages,
    cityServicePages,
    categories: data.categories.map((c) => ({ ...c, order: c.order ?? 100 })),
    authors: data.authors.map((a) => ({ ...a, isOrganization: a.isOrganization ?? true })),
    posts,
    caseStudies,
    proofItems,
    reviews: (data.reviews ?? []).map((r) => ({
      id: r.id,
      authorName: r.authorName,
      customerType: r.customerType ?? undefined,
      locationLabel: r.locationLabel,
      cityId: r.cityId,
      rating: r.rating ?? 0,
      text: r.text,
      date: r.date,
      source: r.source ?? 'direct',
      sourceUrl: r.sourceUrl,
      verified: r.verified,
      consentGiven: r.consentGiven,
      status: r.status,
    })),
    pages,
    redirects: data.redirects.map((r) => ({ id: r.id, from: r.from, to: r.to, statusCode: r.statusCode ?? 301 })),
  }
}
