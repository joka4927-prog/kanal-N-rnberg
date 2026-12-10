/**
 * Deterministic test scenario applied on top of the recorded content snapshot.
 *
 * The snapshot (content.snapshot.json) is real CMS output recorded with
 * `pnpm --filter @nsp/web fixtures:snapshot`. This scenario turns it into a
 * production-capable data set for CI and Playwright:
 * - a clearly fictitious test identity (never deployed, see scripts/build-fixtures.ts)
 * - Fürth, Erlangen and Zirndorf approved, confirmed and indexable
 * - every other city page is reset to "in_review" and every other city to "unverified" → must NOT be routed
 * - service pages of towns (/kanalreinigung-fuerth/): approved and indexable for the three approved towns,
 *   all others "in_review" → must NOT be routed
 *   (the scenario is independent of what the editors have approved in the live dataset)
 * - branch addresses: Fürth confirmed (shown), Erlangen unconfirmed (must stay hidden), all others none;
 *   the company office (Nürnberg card, footer, Impressum, LocalBusiness) is confirmed
 * - town e-mail: Fürth and Nürnberg have their own address (town card, homepage card), all others none;
 *   Kontakt, Über uns and Ratgeber keep the company address
 * - one blog post kept "in_review" → must NOT be routed
 * - the emergency service stays unconfirmed → /notdienst/ must NOT exist
 * - one CMS redirect (old URL scheme → city page) to prove the _redirects pipeline
 * - clearly labelled TEST reviews: four verified + consented (shown, average 4,8), one unverified (must stay hidden)
 * - evidence (proofItem): a confirmed machine photo and a confirmed qualification are shown on „Über uns“;
 *   an unconfirmed qualification, an expired certificate and an AI image are not; no team photo, so the
 *   AI symbol image keeps its visible label
 * - the AI symbol images where the owner wants them (owner 2026-12-10; src/lib/aiImageMap.ts): service
 *   pages, two article headers, the Schlauchliner picture in one article text – each with its label
 */

import {
  AI_IMAGES,
  AI_POST_HEADERS,
  AI_POST_INLINE,
  AI_SERVICE_IMAGES,
  insertAfterListItem,
  type AiImageKey,
  type Crop,
} from '../src/lib/aiImageMap'

type Doc = Record<string, unknown>
type Snapshot = Record<string, unknown> & {
  settings: Doc
  home: Doc
  regions: Doc[]
  cities: Doc[]
  services: Doc[]
  landingPages: Doc[]
  cityServicePages?: Doc[]
  posts: Doc[]
  pages: Doc[]
}

export const SCENARIO = {
  approvedCities: ['fuerth', 'erlangen', 'zirndorf'],
  confirmedCities: ['nuernberg', 'fuerth', 'erlangen', 'zirndorf', 'oberasbach', 'stein'],
  unpublishedPostIndex: -1,
} as const

const block = (key: string, text: string, style = 'normal') => ({
  _type: 'block',
  _key: key,
  style,
  markDefs: [],
  children: [{ _type: 'span', _key: `${key}s`, text, marks: [] }],
})

const LEGAL_TEXT =
  'Dies ist ein Testtext für automatisierte Prüfungen. Er enthält keine echten Angaben und wird niemals veröffentlicht. Die Website wird in der Testumgebung mit fiktiven Daten erzeugt, damit Seitenaufbau, Verlinkung und Metadaten reproduzierbar geprüft werden können. Verantwortlich für diese Testdaten ist niemand Reales.'

export function applyScenario(input: unknown): Snapshot {
  const data = structuredClone(input) as Snapshot
  const cityIdBySlug = new Map(data.cities.map((c) => [c.slug as string, c.id as string]))

  data.settings = {
    ...data.settings,
    brandName: 'Testbetrieb Rohrtechnik',
    legalName: 'Testbetrieb Rohrtechnik GmbH (Testdaten)',
    copyrightHolder: 'Testagentur Limited (Testdaten)',
    phoneDisplay: '0911 0000000',
    phoneE164: '+499110000000',
    email: 'kontakt@example.org',
    // company office, confirmed (tests the Nürnberg card, footer, Impressum row and LocalBusiness data)
    address: { street: 'Testweg 3', postalCode: '99999', city: 'Nürnberg' },
    addressVerified: true,
    businessModel: 'direct',
    emergencyServiceConfirmed: false,
    serviceAreaStatement: 'Testdaten: Einsatzgebiet Nürnberg, Fürth, Erlangen und Zirndorf.',
  }
  data.home = { ...data.home, status: 'approved' }
  for (const region of data.regions) region.status = 'approved'
  for (const city of data.cities) {
    city.coverage = (SCENARIO.confirmedCities as readonly string[]).includes(city.slug as string) ? 'confirmed' : 'unverified'
    const branch = { fuerth: 'Teststraße 1', erlangen: 'Ungeprüfte Teststraße 2' }[city.slug as string]
    city.branchStreet = branch ?? null
    city.branchPostalCode = branch ? '99999' : null
    city.branchConfirmed = city.slug === 'fuerth'
    city.email = { fuerth: 'fuerth@example.org', nuernberg: 'nuernberg@example.org' }[city.slug as string] ?? null
  }
  for (const service of data.services) if (!service.isEmergency) service.status = 'approved'

  const approvedIds = new Set(SCENARIO.approvedCities.map((slug) => cityIdBySlug.get(slug)))
  for (const page of data.landingPages) {
    const approved = approvedIds.has(page.cityId as string)
    page.status = approved ? 'approved' : 'in_review'
    page.indexingAllowed = approved
  }

  for (const page of data.cityServicePages ?? []) {
    const approved = approvedIds.has(page.cityId as string)
    page.status = approved ? 'approved' : 'in_review'
    page.indexingAllowed = approved
  }

  data.posts.forEach((post, index) => {
    post.status = index === data.posts.length - 1 ? 'in_review' : 'approved'
  })

  for (const page of data.pages) {
    page.status = 'approved'
    if (page.kind === 'legal') {
      page.legalReviewCompleted = true
      page.body = [
        block('t1', 'Testangaben', 'h2'),
        block('t2', LEGAL_TEXT),
        block('t3', 'Kontakt', 'h2'),
        block('t4', LEGAL_TEXT),
        block('t5', 'Hinweise', 'h2'),
        block('t6', LEGAL_TEXT),
      ]
      page.intro = 'Testfassung für automatisierte Prüfungen.'
    }
  }
  const testPhoto = (data.posts.find((p) => p.heroImage)?.heroImage ?? null) as Doc | null
  const proof = (id: string, over: Doc) => ({
    id,
    kind: 'qualification',
    title: 'Testnachweis (Testdaten)',
    description: null,
    image: null,
    issuer: null,
    validUntil: null,
    verified: true,
    consentGiven: false,
    aiGenerated: false,
    order: 10,
    status: 'approved',
    ...over,
  })
  data.proofItems = [
    proof('proof-test-equipment', {
      kind: 'equipment',
      title: 'Testgerät für Kamerabefahrungen (Testdaten)',
      description: 'Testeintrag für automatisierte Prüfungen.',
      image: testPhoto && { ...testPhoto, rightsConfirmed: true, alt: 'Testfoto eines Geräts' },
    }),
    proof('proof-test-qualification', { title: 'Testnachweis Sachkunde (Testdaten)', issuer: 'Testkammer', validUntil: '2099-12-31' }),
    proof('proof-test-unverified', { title: 'Unbestätigter Testnachweis', verified: false }),
    proof('proof-test-expired', { kind: 'certificate', title: 'Abgelaufenes Testzertifikat', validUntil: '2020-01-01' }),
    proof('proof-test-ai', {
      kind: 'equipment',
      title: 'KI-Testbild',
      image: testPhoto && { ...testPhoto, rightsConfirmed: true },
      aiGenerated: true,
    }),
  ]
  data.reviews = [
    {
      id: 'review-test-verified',
      authorName: 'Test A.',
      customerType: 'owner',
      locationLabel: null,
      cityId: cityIdBySlug.get('fuerth'),
      rating: 5,
      text: 'Testbewertung für automatisierte Prüfungen – geprüft und mit Einwilligung.',
      date: '2026-11-20',
      source: 'direct',
      sourceUrl: null,
      verified: true,
      consentGiven: true,
      status: 'approved',
    },
    ...[4, 5, 5].map((rating, index) => ({
      id: `review-test-verified-${index + 2}`,
      authorName: `Test ${'CDE'[index]}.`,
      customerType: 'landlord',
      locationLabel: null,
      cityId: null,
      rating,
      text: `Weitere Testbewertung ${index + 2} für automatisierte Prüfungen – geprüft und mit Einwilligung.`,
      date: `2026-11-1${index}`,
      source: 'direct',
      sourceUrl: null,
      verified: true,
      consentGiven: true,
      status: 'approved',
    })),
    {
      id: 'review-test-unverified',
      authorName: 'Test B.',
      customerType: 'tenant',
      locationLabel: null,
      cityId: null,
      rating: 1,
      text: 'Ungeprüfte Testbewertung – darf nicht erscheinen.',
      date: '2026-11-21',
      source: 'direct',
      sourceUrl: null,
      verified: false,
      consentGiven: true,
      status: 'approved',
    },
  ]
  data.redirects = [{ id: 'redirect-fixture', from: '/fuerth/', to: '/rohrreinigung-fuerth/', statusCode: 301 }]
  applyAiImages(data)
  return data
}

/**
 * The AI symbol images where the owner wants them (src/lib/aiImageMap.ts), with the asset ids and
 * URLs Sanity gives the files: service pages, article headers and the Schlauchliner picture inside
 * „Wurzeln im Abwasserrohr“. A post that is not in the snapshot (yet) is skipped.
 */
function applyAiImages(data: Snapshot) {
  const image = (key: AiImageKey, crop?: Crop) => {
    const { sha1, width, height, filename, alt } = AI_IMAGES[key]
    return {
      alt,
      credit: null,
      rightsConfirmed: true,
      aiGenerated: true,
      crop: crop ? { _type: 'sanity.imageCrop', ...crop } : null,
      hotspot: null,
      asset: {
        _id: `image-${sha1}-${width}x${height}-webp`,
        url: `https://cdn.sanity.io/images/ooyooxhm/production/${sha1}-${width}x${height}.webp`,
        originalFilename: filename,
        width,
        height,
        lqip: null,
      },
    }
  }
  for (const service of data.services) {
    const key = AI_SERVICE_IMAGES[service.slug as string]
    if (key) service.heroImage = image(key)
  }
  for (const post of data.posts) {
    const header = AI_POST_HEADERS[post.slug as string]
    if (header) post.heroImage = image(header.image, header.crop)
    const inline = AI_POST_INLINE[post.slug as string]
    if (inline)
      post.body = insertAfterListItem(post.body as Doc[], inline.after, {
        _type: 'imageWithRights',
        _key: 'ai-inline',
        ...image(inline.image),
      }).body
  }
}
