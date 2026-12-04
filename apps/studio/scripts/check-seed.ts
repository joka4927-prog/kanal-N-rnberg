/**
 * Content checks for the seeded dataset (run after `pnpm --filter @nsp/studio seed`):
 *
 *   pnpm --filter @nsp/studio exec sanity exec scripts/check-seed.ts --with-user-token
 *
 * - document counts per type
 * - every reference resolves to an existing document
 * - SEO title / meta description lengths
 * - word counts of city landing pages and pairwise near-duplicate similarity
 *   (same algorithm as the website's ContentQualityValidator)
 * - ContentQualityValidator results for services, posts, pages and city pages
 */
import {
  type CityLandingPage,
  type City,
  type RichText,
  findNearDuplicates,
  landingPageEditorialText,
  richTextToPlain,
  validateBlogPost,
  validateCityLandingPage,
  validateService,
  validateStaticPage,
  wordCount,
} from '@nsp/domain'
import { getCliClient } from 'sanity/cli'

const client = getCliClient({ apiVersion: '2025-02-19' })

type Doc = Record<string, unknown> & { _id: string; _type: string }

function collectRefs(value: unknown, out: string[]): void {
  if (Array.isArray(value)) value.forEach((v) => collectRefs(v, out))
  else if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>
    if (typeof obj._ref === 'string') out.push(obj._ref)
    Object.values(obj).forEach((v) => collectRefs(v, out))
  }
}

const refIds = (value: unknown): string[] => (Array.isArray(value) ? value.map((r) => (r as { _ref: string })._ref) : [])

async function main() {
  const docs = await client.fetch<Doc[]>('*[!(_id in path("_.**")) && !(_id in path("drafts.**"))]')
  const ids = new Set(docs.map((d) => d._id))

  const counts = new Map<string, number>()
  for (const d of docs) counts.set(d._type, (counts.get(d._type) ?? 0) + 1)
  console.log('Dokumente je Typ:', Object.fromEntries([...counts].sort()))

  const broken: string[] = []
  for (const d of docs) {
    const refs: string[] = []
    collectRefs(d, refs)
    for (const r of refs) if (!ids.has(r)) broken.push(`${d._type} ${d._id} → ${r}`)
  }
  console.log(broken.length === 0 ? 'Referenzen: alle aufgelöst' : `Defekte Referenzen:\n${broken.join('\n')}`)

  for (const d of docs) {
    const title = d.seoTitle as string | undefined
    const desc = d.metaDescription as string | undefined
    if (title !== undefined || desc !== undefined)
      console.log(
        `SEO ${d._type.padEnd(16)} ${String((d.slug as { current?: string })?.current ?? d._id).padEnd(46)} title=${title?.length ?? '-'} desc=${desc?.length ?? '-'}`,
      )
  }

  // City landing pages mapped to the domain model
  const cityDocs = docs.filter((d) => d._type === 'city')
  const cities: City[] = cityDocs.map((c) => ({
    id: c._id,
    name: c.name as string,
    slug: (c.slug as { current: string }).current,
    state: c.state as string,
    regionId: (c.region as { _ref?: string })?._ref,
    postalCodes: (c.postalCodes as string[]) ?? [],
    postalCodesVerified: Boolean(c.postalCodesVerified),
    coverage: c.coverage as City['coverage'],
    rolloutPhase: c.rolloutPhase as 1 | 2 | 3,
    isPrimary: Boolean(c.isPrimary),
    // districts are separate documents and irrelevant for these page checks
    districtLabel: 'Stadtteile',
    districtGroups: [],
    districtsStatistical: false,
    serviceIds: refIds(c.services),
    nearbyCityIds: refIds(c.nearbyCities),
  }))
  const pages: CityLandingPage[] = docs
    .filter((d) => d._type === 'cityLandingPage')
    .map((p) => ({
      id: p._id,
      cityId: (p.city as { _ref: string })._ref,
      seoTitle: p.seoTitle as string,
      metaDescription: p.metaDescription as string,
      h1: p.h1 as string,
      intro: (p.intro as RichText) ?? [],
      localServiceInfo: (p.localServiceInfo as RichText) ?? [],
      sections: ((p.sections as { _key: string; heading: string; body: RichText }[]) ?? []).map((s) => ({
        key: s._key,
        heading: s.heading,
        body: s.body,
      })),
      serviceIds: refIds(p.services),
      articleIds: refIds(p.relatedPosts),
      faqs: ((p.faqs as { question: string; answer: string }[]) ?? []).map((f) => ({ question: f.question, answer: f.answer })),
      nearbyCityIds: refIds(p.nearbyCities),
      status: p.status as CityLandingPage['status'],
      indexingAllowed: Boolean(p.indexingAllowed),
      updatedAt: p._updatedAt as string,
    }))
  const cityName = (id: string) => cities.find((c) => c.id === id)?.name ?? id
  const pageName = (id: string) => cityName(pages.find((p) => p.id === id)?.cityId ?? id)

  console.log('\nOrtsseiten – Wortzahlen:')
  for (const page of pages) {
    console.log(
      `  ${pageName(page.id).padEnd(22)} gesamt=${wordCount(landingPageEditorialText(page))} intro=${wordCount(richTextToPlain(page.intro))} ` +
        `abschnitte=[${page.sections.map((s) => wordCount(richTextToPlain(s.body))).join(', ')}] faqs=${page.faqs.length}`,
    )
  }
  console.log('\nOrtsseiten – paarweise Ähnlichkeit (Schwelle 0,45):')
  for (const match of findNearDuplicates(pages, cities, 0)) {
    console.log(`  ${pageName(match.pageId)} ↔ ${pageName(match.otherPageId)}: ${match.similarity.toFixed(3)}`)
  }

  const serviceDocs = docs.filter((d) => d._type === 'service')
  const publishedServiceIds = new Set(serviceDocs.map((s) => s._id))
  const dupes = findNearDuplicates(pages, cities)
  console.log('\nQualitätsprüfung Ortsseiten (Fehler):')
  for (const page of pages) {
    const result = validateCityLandingPage(page, {
      city: cities.find((c) => c.id === page.cityId),
      publishedServiceIds,
      duplicates: dupes.filter((d) => d.pageId === page.id || d.otherPageId === page.id),
      describePage: pageName,
    })
    console.log(`  ${pageName(page.id)}: ${result.issues.map((i) => `${i.severity === 'error' ? 'E' : 'W'}:${i.code}`).join(', ') || 'ok'}`)
  }

  console.log('\nQualitätsprüfung Leistungen / Beiträge / Seiten:')
  for (const s of serviceDocs) {
    const r = validateService({
      id: s._id,
      slug: (s.slug as { current: string }).current,
      title: s.title as string,
      shortTitle: s.shortTitle as string,
      summary: s.summary as string,
      icon: s.icon as 'pipe',
      heroTitle: s.heroTitle as string,
      heroIntro: s.heroIntro as string,
      symptoms: (s.symptoms as string[]) ?? [],
      sections: ((s.sections as { _key: string; heading: string; body: RichText }[]) ?? []).map((x) => ({
        key: x._key,
        heading: x.heading,
        body: x.body,
      })),
      faqs: (s.faqs as { question: string; answer: string }[]) ?? [],
      relatedServiceIds: refIds(s.relatedServices),
      isEmergency: Boolean(s.isEmergency),
      order: s.order as number,
      seoTitle: s.seoTitle as string,
      metaDescription: s.metaDescription as string,
      status: s.status as 'in_review',
      updatedAt: s._updatedAt as string,
    })
    const sectionWords = ((s.sections as { body: RichText }[]) ?? []).map((x) => wordCount(richTextToPlain(x.body)))
    console.log(
      `  ${r.entity.padEnd(30)} abschnitte=[${sectionWords.join(', ')}] ${r.issues.map((i) => `${i.severity[0]}:${i.code}`).join(', ') || 'ok'}`,
    )
  }
  for (const p of docs.filter((d) => d._type === 'blogPost')) {
    const r = validateBlogPost({
      id: p._id,
      slug: (p.slug as { current: string }).current,
      title: p.title as string,
      excerpt: p.excerpt as string,
      categoryId: (p.category as { _ref?: string })?._ref,
      authorId: (p.author as { _ref?: string })?._ref,
      publishedAt: p.publishedAt as string,
      updatedAt: p._updatedAt as string,
      body: (p.body as RichText) ?? [],
      faqs: (p.faqs as { question: string; answer: string }[] | undefined) ?? [],
      serviceIds: refIds(p.relatedServices),
      cityIds: refIds(p.relatedCities),
      seoTitle: p.seoTitle as string,
      metaDescription: p.metaDescription as string,
      status: p.status as 'in_review',
    })
    const body = (p.body as RichText) ?? []
    console.log(
      `  ${r.entity.padEnd(58)} wörter=${wordCount(richTextToPlain(body))} h2=${body.filter((b) => b.style === 'h2').length} callout=${body.filter((b) => b._type === 'callout').length} ${r.issues.map((i) => `${i.severity[0]}:${i.code}`).join(', ') || 'ok'}`,
    )
  }
  for (const p of docs.filter((d) => d._type === 'page')) {
    const r = validateStaticPage({
      id: p._id,
      slug: (p.slug as { current: string }).current,
      kind: p.kind as 'legal',
      title: p.title as string,
      intro: p.intro as string,
      body: (p.body as RichText) ?? [],
      legalReviewCompleted: Boolean(p.legalReviewCompleted),
      status: p.status as 'in_review',
      updatedAt: p._updatedAt as string,
    })
    console.log(`  ${r.entity.padEnd(30)} ${r.issues.map((i) => `${i.severity[0]}:${i.code}`).join(', ') || 'ok'}`)
  }
}

main().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
