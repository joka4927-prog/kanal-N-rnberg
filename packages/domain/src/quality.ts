import type { BlogPost, City, CityLandingPage, CityServicePage, ImageAsset, Service, SiteSettings, StaticPage } from './model'
import { paths } from './routing'
import { SERP_LIMITS, descriptionWidthPx, titleWidthPx } from './serp'
import { faqsToPlain, findPlaceholder, richTextToPlain, sectionsToPlain, wordCount, words } from './text'

/**
 * ContentQualityValidator
 *
 * Checks objective, machine-testable publication requirements. It cannot judge
 * whether content is genuinely helpful – that remains an editorial decision –
 * but it blocks the most common failure modes of multi-location sites:
 * missing metadata, placeholder text, unconfirmed coverage, unlicensed images
 * and city pages that only swap the city name.
 *
 * Messages are German because editors read them in the Studio and build log.
 */

export type IssueSeverity = 'error' | 'warning'

export interface QualityIssue {
  code: string
  severity: IssueSeverity
  message: string
}

export interface QualityReport {
  entity: string
  issues: QualityIssue[]
  /** True when no error-level issue exists. Warnings never block publication. */
  passes: boolean
}

export const QUALITY_LIMITS = {
  seoTitle: { min: 25, max: 65 },
  metaDescription: { min: 70, max: 160 },
  cityIntroMinWords: 40,
  localSectionMinWords: 50,
  minLocalSections: 1,
  minFaqs: 2,
  faqAnswerMinWords: 12,
  serviceMinSections: 1,
  postMinWords: 300,
  /** Shingle similarity at or above this value marks two city pages as near-duplicates. */
  nearDuplicateThreshold: 0.45,
  shingleSize: 3,
} as const

function report(entity: string, issues: QualityIssue[]): QualityReport {
  return { entity, issues, passes: !issues.some((i) => i.severity === 'error') }
}

const error = (code: string, message: string): QualityIssue => ({ code, severity: 'error', message })
const warning = (code: string, message: string): QualityIssue => ({ code, severity: 'warning', message })

function checkSeo(issues: QualityIssue[], seoTitle: string | undefined, metaDescription: string | undefined) {
  const title = seoTitle?.trim() ?? ''
  const description = metaDescription?.trim() ?? ''
  if (!title) issues.push(error('seo_title_missing', 'SEO-Titel fehlt.'))
  else if (title.length < QUALITY_LIMITS.seoTitle.min)
    issues.push(warning('seo_title_length', `SEO-Titel ist mit ${title.length} Zeichen sehr kurz.`))
  else if (titleWidthPx(title) > SERP_LIMITS.titlePx)
    issues.push(
      warning(
        'seo_title_length',
        `SEO-Titel ist ca. ${titleWidthPx(title)} px breit – Google kürzt ab etwa ${SERP_LIMITS.titlePx} px („…“).`,
      ),
    )
  if (!description) issues.push(error('meta_description_missing', 'Meta-Beschreibung fehlt.'))
  else if (description.length < QUALITY_LIMITS.metaDescription.min)
    issues.push(warning('meta_description_length', `Meta-Beschreibung ist mit ${description.length} Zeichen sehr kurz.`))
  else if (descriptionWidthPx(description) > SERP_LIMITS.descriptionPx)
    issues.push(
      warning(
        'meta_description_length',
        `Meta-Beschreibung ist ca. ${descriptionWidthPx(description)} px breit – Google kürzt am Desktop ab etwa ${SERP_LIMITS.descriptionPx} px.`,
      ),
    )
}

function checkPlaceholders(issues: QualityIssue[], text: string) {
  const placeholder = findPlaceholder(text)
  if (placeholder) issues.push(error('placeholder_text', `Platzhalter im Text gefunden: „${placeholder}“.`))
}

function checkImages(issues: QualityIssue[], images: readonly (ImageAsset | undefined)[]) {
  for (const image of images) {
    if (!image) continue
    if (!image.alt.trim()) issues.push(error('image_alt_missing', 'Ein Bild hat keinen Alternativtext.'))
    if (!image.rightsConfirmed) issues.push(error('image_rights_unconfirmed', 'Für ein Bild sind die Nutzungsrechte nicht bestätigt.'))
  }
}

// ---------------------------------------------------------------------------
// Near-duplicate detection
// ---------------------------------------------------------------------------

/** Replaces every known city name with a neutral token, so name-swapped texts compare as equal. */
export function neutralizeCityNames(text: string, cityNames: readonly string[]): string {
  let result = text.toLowerCase()
  const sorted = [...cityNames].sort((a, b) => b.length - a.length)
  for (const name of sorted) {
    if (!name.trim()) continue
    result = result.split(name.toLowerCase()).join(' ortsname ')
  }
  return result
}

export function shingles(text: string, size: number = QUALITY_LIMITS.shingleSize): Set<string> {
  const tokens = words(text)
  const result = new Set<string>()
  for (let i = 0; i + size <= tokens.length; i++) result.add(tokens.slice(i, i + size).join(' '))
  return result
}

export function jaccard(a: ReadonlySet<string>, b: ReadonlySet<string>): number {
  if (a.size === 0 && b.size === 0) return 0
  let intersection = 0
  const [small, large] = a.size <= b.size ? [a, b] : [b, a]
  for (const item of small) if (large.has(item)) intersection++
  return intersection / (a.size + b.size - intersection)
}

/** The parts of a town page or a service page of a town that must be its own. */
export type LocalPageText = Pick<CityLandingPage, 'intro' | 'localServiceInfo' | 'sections' | 'faqs'>

/** The text that makes a city page unique: intro, local information, local sections and FAQs. */
export function landingPageEditorialText(page: LocalPageText): string {
  return [richTextToPlain(page.intro), richTextToPlain(page.localServiceInfo), sectionsToPlain(page.sections), faqsToPlain(page.faqs)].join(
    '\n\n',
  )
}

export interface DuplicateMatch {
  pageId: string
  otherPageId: string
  similarity: number
}

interface Fingerprint {
  id: string
  shingles: Set<string>
}

const fingerprints = (pages: readonly (LocalPageText & { id: string })[], names: readonly string[]): Fingerprint[] =>
  pages.map((page) => ({ id: page.id, shingles: shingles(neutralizeCityNames(landingPageEditorialText(page), names)) }))

/**
 * Pairs at or above the threshold: every pair of candidates, and every candidate against every reference.
 * A reference is never reported as `pageId`, so it does not fail because of a candidate.
 */
function similarPairs(candidates: readonly Fingerprint[], references: readonly Fingerprint[], threshold: number): DuplicateMatch[] {
  const matches: DuplicateMatch[] = []
  candidates.forEach((a, i) => {
    for (const b of [...candidates.slice(i + 1), ...references]) {
      const similarity = jaccard(a.shingles, b.shingles)
      if (similarity >= threshold) matches.push({ pageId: a.id, otherPageId: b.id, similarity })
    }
  })
  return matches
}

/** Pairwise similarity of all city pages after neutralizing city names. */
export function findNearDuplicates(
  pages: readonly CityLandingPage[],
  cities: readonly City[],
  threshold: number = QUALITY_LIMITS.nearDuplicateThreshold,
): DuplicateMatch[] {
  return similarPairs(
    fingerprints(
      pages,
      cities.map((c) => c.name),
    ),
    [],
    threshold,
  )
}

/**
 * Service pages of towns compared with each other and with the town pages, after neutralizing town
 * and service names (a page that only swaps „Kanalreinigung“ for „Abflussreinigung“ is caught).
 * Only service pages are reported: a copied service page fails, its town page does not.
 */
export function findCityServiceDuplicates(
  pages: readonly CityServicePage[],
  townPages: readonly CityLandingPage[],
  names: { cities: readonly City[]; services: readonly Service[] },
  threshold: number = QUALITY_LIMITS.nearDuplicateThreshold,
): DuplicateMatch[] {
  const neutral = [...names.cities.map((c) => c.name), ...names.services.map((s) => s.shortTitle)]
  return similarPairs(fingerprints(pages, neutral), fingerprints(townPages, neutral), threshold)
}

// ---------------------------------------------------------------------------
// Entity validators
// ---------------------------------------------------------------------------

export interface CityPageContext {
  city: City | undefined
  /** Ids of services that are published in the current environment. */
  publishedServiceIds: ReadonlySet<string>
  /** Near-duplicate matches involving this page (from findNearDuplicates). */
  duplicates: readonly DuplicateMatch[]
  /** Resolves a page id to its city name for duplicate messages. */
  describePage?: (pageId: string) => string
}

type LocalPage = LocalPageText & Pick<CityLandingPage, 'seoTitle' | 'metaDescription' | 'h1'>

/** Rules for every page about one town: metadata, H1 with the town, own text, local questions, no copies. */
function checkLocalPage(
  issues: QualityIssue[],
  page: LocalPage,
  city: City,
  duplicates: readonly DuplicateMatch[],
  pageId: string,
  describePage?: (pageId: string) => string,
) {
  if (city.coverage !== 'confirmed')
    issues.push(error('coverage_unconfirmed', `Das Einsatzgebiet ${city.name} ist vom Betrieb nicht als bedient bestätigt.`))

  checkSeo(issues, page.seoTitle, page.metaDescription)

  if (!page.h1.trim()) issues.push(error('h1_missing', 'H1-Überschrift fehlt.'))
  else if (!page.h1.toLowerCase().includes(city.name.toLowerCase()))
    issues.push(error('h1_without_city', `Die H1 nennt den Ort „${city.name}“ nicht.`))

  const introWords = wordCount(richTextToPlain(page.intro))
  if (introWords < QUALITY_LIMITS.cityIntroMinWords)
    issues.push(error('intro_too_short', `Einleitung hat ${introWords} Wörter (mindestens ${QUALITY_LIMITS.cityIntroMinWords}).`))

  if (wordCount(richTextToPlain(page.localServiceInfo)) === 0)
    issues.push(error('local_service_info_missing', 'Angaben zur Verfügbarkeit vor Ort fehlen.'))

  if (page.sections.length < QUALITY_LIMITS.minLocalSections)
    issues.push(error('local_context_missing', 'Es fehlt mindestens ein Abschnitt mit örtlichem Bezug.'))
  for (const section of page.sections) {
    const count = wordCount(richTextToPlain(section.body))
    if (count < QUALITY_LIMITS.localSectionMinWords)
      issues.push(warning('local_section_short', `Abschnitt „${section.heading}“ ist mit ${count} Wörtern sehr kurz.`))
  }

  if (page.faqs.length < QUALITY_LIMITS.minFaqs)
    issues.push(error('faq_too_few', `Mindestens ${QUALITY_LIMITS.minFaqs} ortsbezogene Fragen sind erforderlich.`))
  const questions = new Set<string>()
  for (const faq of page.faqs) {
    const key = faq.question.trim().toLowerCase()
    if (questions.has(key)) issues.push(error('faq_duplicate', `Frage doppelt: „${faq.question}“.`))
    questions.add(key)
    if (wordCount(faq.answer) < QUALITY_LIMITS.faqAnswerMinWords)
      issues.push(error('faq_answer_too_short', `Antwort auf „${faq.question}“ ist zu kurz.`))
  }

  for (const match of duplicates) {
    const other = match.pageId === pageId ? match.otherPageId : match.pageId
    issues.push(
      error(
        'near_duplicate',
        `Text ist zu ${Math.round(match.similarity * 100)} % identisch mit ${describePage?.(other) ?? other} (nach Austausch der Ortsnamen).`,
      ),
    )
  }

  checkPlaceholders(issues, [page.seoTitle, page.metaDescription, page.h1, landingPageEditorialText(page)].join('\n'))
}

export function validateCityLandingPage(page: CityLandingPage, ctx: CityPageContext): QualityReport {
  const issues: QualityIssue[] = []
  const { city } = ctx

  if (!city) {
    issues.push(error('city_missing', 'Die Seite ist mit keinem existierenden Ort verknüpft.'))
    return report(`cityLandingPage:${page.id}`, issues)
  }
  if (city.isPrimary)
    issues.push(
      error('primary_city', `${city.name} ist der Hauptort und wird über die Startseite abgedeckt – keine eigene Ortsseite anlegen.`),
    )
  checkLocalPage(issues, page, city, ctx.duplicates, page.id, ctx.describePage)

  const linkedServices = page.serviceIds.filter((id) => ctx.publishedServiceIds.has(id))
  if (linkedServices.length === 0) issues.push(error('services_missing', 'Keine veröffentlichte Leistung ist mit der Seite verknüpft.'))
  checkImages(issues, [page.heroImage])

  return report(`cityLandingPage:${city.slug}`, issues)
}

export interface CityServicePageContext {
  city: City | undefined
  /** The service if it is published in the current environment. */
  service: Service | undefined
  /** Near-duplicate matches involving this page (from findCityServiceDuplicates). */
  duplicates: readonly DuplicateMatch[]
  describePage?: (pageId: string) => string
}

export function validateCityServicePage(page: CityServicePage, ctx: CityServicePageContext): QualityReport {
  const issues: QualityIssue[] = []
  const { city, service } = ctx
  if (!city || !service) {
    if (!city) issues.push(error('city_missing', 'Die Seite ist mit keinem existierenden Ort verknüpft.'))
    if (!service) issues.push(error('service_unpublished', 'Die Leistung der Seite ist nicht veröffentlicht.'))
    return report(`cityServicePage:${page.id}`, issues)
  }
  if (city.isPrimary)
    issues.push(
      error('primary_city', `${city.name} ist der Hauptort; seine Leistungen stehen auf den Leistungsseiten – keine eigene Seite anlegen.`),
    )
  if (paths.cityService(service.slug, city.slug) === paths.city(city.slug))
    issues.push(
      error('service_is_town_page', `„${service.shortTitle} ${city.name}“ ist die Ortsseite selbst – keine eigene Seite anlegen.`),
    )
  checkLocalPage(issues, page, city, ctx.duplicates, page.id, ctx.describePage)
  return report(`cityServicePage:${paths.cityService(service.slug, city.slug).slice(1, -1)}`, issues)
}

export function validateService(service: Service): QualityReport {
  const issues: QualityIssue[] = []
  checkSeo(issues, service.seoTitle, service.metaDescription)
  if (!service.summary.trim()) issues.push(error('summary_missing', 'Kurzbeschreibung fehlt.'))
  if (!service.heroIntro.trim()) issues.push(error('hero_intro_missing', 'Einleitung fehlt.'))
  if (service.sections.length < QUALITY_LIMITS.serviceMinSections)
    issues.push(error('sections_missing', 'Mindestens ein fachlicher Abschnitt ist erforderlich.'))
  checkPlaceholders(
    issues,
    [
      service.title,
      service.summary,
      service.heroTitle,
      service.heroIntro,
      sectionsToPlain(service.sections),
      faqsToPlain(service.faqs),
    ].join('\n'),
  )
  checkImages(issues, [service.heroImage])
  return report(`service:${service.slug}`, issues)
}

export function validateBlogPost(post: BlogPost): QualityReport {
  const issues: QualityIssue[] = []
  checkSeo(issues, post.seoTitle ?? post.title, post.metaDescription ?? post.excerpt)
  if (!post.excerpt.trim()) issues.push(error('excerpt_missing', 'Kurzfassung fehlt.'))
  if (!post.publishedAt) issues.push(error('published_at_missing', 'Veröffentlichungsdatum fehlt.'))
  if (!post.authorId) issues.push(error('author_missing', 'Autor bzw. Redaktion fehlt.'))
  if (!post.categoryId) issues.push(warning('category_missing', 'Keine Kategorie gewählt.'))
  const bodyWords = wordCount(richTextToPlain(post.body))
  if (bodyWords < QUALITY_LIMITS.postMinWords)
    issues.push(error('body_too_short', `Artikel hat ${bodyWords} Wörter (mindestens ${QUALITY_LIMITS.postMinWords}).`))
  checkPlaceholders(issues, [post.title, post.excerpt, richTextToPlain(post.body), faqsToPlain(post.faqs)].join('\n'))
  checkImages(issues, [post.heroImage])
  return report(`blogPost:${post.slug}`, issues)
}

export function validateStaticPage(page: StaticPage): QualityReport {
  const issues: QualityIssue[] = []
  if (!page.title.trim()) issues.push(error('title_missing', 'Titel fehlt.'))
  if (page.kind === 'legal' && !page.legalReviewCompleted)
    issues.push(error('legal_review_pending', 'Die rechtliche Prüfung des Textes ist nicht bestätigt.'))
  if (page.kind === 'legal' && wordCount(richTextToPlain(page.body)) < 50)
    issues.push(error('legal_text_missing', 'Der Rechtstext ist unvollständig.'))
  checkPlaceholders(issues, [page.title, page.intro ?? '', richTextToPlain(page.body)].join('\n'))
  return report(`page:${page.slug}`, issues)
}

/**
 * Business identity required before anything may be indexed. Returning issues
 * here makes a production build fail – the site must not go live with demo data.
 */
/**
 * Stand-in brand and contact details shown until the owner provides real ones. The phone
 * number and e-mail are deliberately unreachable (German subscriber numbers never start
 * with 0; example.com is reserved for examples). None of them is accepted for production.
 */
export const PLACEHOLDER_IDENTITY = {
  brandName: 'Noris Rohrservice',
  phoneDisplay: '0911 0123 4567',
  phoneE164: '+4991101234567',
  email: 'kontakt@example.com',
} as const

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** The address visitors may write to: undefined while it is missing, invalid or still the placeholder. */
export function contactEmail(settings: Pick<SiteSettings, 'email'>): string | undefined {
  const email = settings.email?.trim()
  return email && EMAIL_PATTERN.test(email) && email.toLowerCase() !== PLACEHOLDER_IDENTITY.email ? email : undefined
}

/**
 * E-mail on the contact card of one place (owner, 2026-12-10: one address per town, e.g.
 * zirndorf@…): the town's own address when it is a valid one, otherwise the company address.
 */
export function townContactEmail(city: Pick<City, 'email'>, settings: Pick<SiteSettings, 'email'>): string | undefined {
  return townOwnEmail(city) ?? contactEmail(settings)
}

/** The town's own e-mail address (e.g. erlangen@…) when it is a valid one; no fallback. */
export function townOwnEmail(city: Pick<City, 'email'>): string | undefined {
  const own = city.email?.trim()
  return own && EMAIL_PATTERN.test(own) ? own : undefined
}

export function validateBusinessIdentity(settings: SiteSettings): QualityReport {
  const issues: QualityIssue[] = []
  if (!settings.brandName.trim() || findPlaceholder(settings.brandName))
    issues.push(error('brand_missing', 'Markenname ist nicht festgelegt.'))
  else if (settings.brandName.trim() === PLACEHOLDER_IDENTITY.brandName)
    issues.push(
      error(
        'brand_placeholder',
        `Markenname ist noch der Platzhalter „${PLACEHOLDER_IDENTITY.brandName}“ – echten Namen eintragen oder bestätigen.`,
      ),
    )
  if (!settings.legalName.trim() || findPlaceholder(settings.legalName))
    issues.push(error('legal_name_missing', 'Rechtlicher Firmenname fehlt.'))
  if (!settings.phoneE164 || !/^\+[1-9]\d{6,14}$/.test(settings.phoneE164))
    issues.push(error('phone_missing', 'Telefonnummer (E.164) fehlt oder ist ungültig.'))
  else if (settings.phoneE164 === PLACEHOLDER_IDENTITY.phoneE164)
    issues.push(
      error('phone_placeholder', `Telefonnummer ist noch der Platzhalter ${PLACEHOLDER_IDENTITY.phoneDisplay} – echte Nummer eintragen.`),
    )
  if (!settings.email || !EMAIL_PATTERN.test(settings.email)) issues.push(error('email_missing', 'E-Mail-Adresse fehlt oder ist ungültig.'))
  else if (settings.email.toLowerCase() === PLACEHOLDER_IDENTITY.email)
    issues.push(
      error('email_placeholder', `E-Mail-Adresse ist noch der Platzhalter ${PLACEHOLDER_IDENTITY.email} – echte Adresse eintragen.`),
    )
  if (settings.businessModel === 'unconfirmed')
    issues.push(error('business_model_unconfirmed', 'Geschäftsmodell (selbst ausführend oder vermittelnd) ist nicht bestätigt.'))
  if (settings.businessModel === 'intermediary' && !settings.intermediaryDisclosure?.trim())
    issues.push(error('intermediary_disclosure_missing', 'Hinweis auf die Vermittlerrolle fehlt.'))
  if (!settings.openingHoursVerified && settings.openingHours.length > 0)
    issues.push(warning('opening_hours_unverified', 'Öffnungszeiten sind nicht bestätigt und werden nicht angezeigt.'))
  return report('siteSettings', issues)
}
