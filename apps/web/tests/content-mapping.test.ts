import type { SiteContent } from '@nsp/domain'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ContentValidationError, mapContent, toDistricts, vanityFilename, type MapOptions } from '../src/infrastructure/content/schema'

/**
 * Field-level mapping of the GROQ result (Zod validation → domain types).
 * Every test works on a clone of the recorded snapshot and changes only the
 * fields it is about.
 */

type Doc = Record<string, unknown>
interface RawSnapshot {
  settings: Doc | null
  home: Doc | null
  regions: Doc[]
  cities: Doc[]
  services: Doc[]
  landingPages: Doc[]
  categories: Doc[]
  authors: Doc[]
  posts: Doc[]
  caseStudies: Doc[]
  reviews: Doc[] | null
  pages: Doc[]
  redirects: Doc[]
}

const snapshot: unknown = JSON.parse(readFileSync(join(import.meta.dirname, '..', 'fixtures', 'content.snapshot.json'), 'utf8'))
const options: MapOptions = { projectId: 'ooyooxhm', dataset: 'production' }

function clone(): RawSnapshot {
  return structuredClone(snapshot) as RawSnapshot
}

function mapPatched(patch: (raw: RawSnapshot) => void, mapOptions: MapOptions = options): SiteContent {
  const raw = clone()
  patch(raw)
  return mapContent(raw, mapOptions)
}

function at<T>(list: readonly T[], index: number): T {
  const item = list[index]
  if (item === undefined) throw new Error(`no entry at index ${index}`)
  return item
}

function first<T>(list: readonly T[]): T {
  return at(list, 0)
}

function settingsOf(raw: RawSnapshot): Doc {
  if (!raw.settings) throw new Error('snapshot has no settings')
  return raw.settings
}

function homeOf(raw: RawSnapshot): Doc {
  if (!raw.home) throw new Error('snapshot has no home page')
  return raw.home
}

function validationError(patch: (raw: RawSnapshot) => void): ContentValidationError {
  try {
    mapPatched(patch)
  } catch (error) {
    if (error instanceof ContentValidationError) return error
    throw error
  }
  throw new Error('expected a ContentValidationError')
}

const ASSET_ID = 'image-9d86fbc3099eb06bc59b79cfdb243ea4cb71eca0-1920x1440-jpg'
const CDN_FILE = '9d86fbc3099eb06bc59b79cfdb243ea4cb71eca0-1920x1440.jpg'
const IMAGE = {
  alt: 'Rohrreinigungsspirale auf Fliesenboden',
  credit: 'Foto: Test · Lizenz: CC BY-SA 4.0',
  rightsConfirmed: true,
  crop: null,
  hotspot: null,
  asset: {
    _id: ASSET_ID,
    url: `https://cdn.sanity.io/images/ooyooxhm/production/${CDN_FILE}`,
    width: 1920,
    height: 1440,
    lqip: 'data:lqip',
  },
}
const MAPPED_IMAGE = {
  url: `https://cdn.sanity.io/images/ooyooxhm/production/${CDN_FILE}?auto=format`,
  width: 1920,
  height: 1440,
  alt: IMAGE.alt,
  rightsConfirmed: true,
  credit: IMAGE.credit,
  lqip: 'data:lqip',
}

describe('missing singleton documents', () => {
  it('fails with a precise issue when the homepage document is missing', () => {
    const error = validationError((raw) => {
      raw.home = null
    })
    expect(error.issues.map((issue) => issue.path)).toEqual([['home']])
    expect(error.message).toMatch(/home: .*Startseite.*homePage/)
  })

  it('fails with a precise issue when the company settings document is missing', () => {
    const error = validationError((raw) => {
      raw.settings = null
    })
    expect(error.issues.map((issue) => issue.path)).toEqual([['settings']])
    expect(error.message).toMatch(/settings: .*siteSettings/)
  })
})

describe('ContentValidationError', () => {
  it('names itself and lists each issue with its path on its own line', () => {
    const error = validationError((raw) => {
      first(raw.cities).name = 42
      first(raw.services).slug = null
    })
    expect(error).toBeInstanceOf(Error)
    expect(error.name).toBe('ContentValidationError')
    const lines = error.message.split('\n')
    expect(lines[0]).toMatch(/^CMS-Inhalte/)
    expect(lines.slice(1)).toEqual([expect.stringMatching(/^ {2}• cities\.0\.name: /), expect.stringMatching(/^ {2}• services\.0\.slug: /)])
  })

  it('lists at most 20 issues in the message but keeps all of them', () => {
    const error = validationError((raw) => {
      for (const city of raw.cities) city.name = 42
    })
    expect(error.issues).toHaveLength(clone().cities.length)
    expect(clone().cities.length).toBeGreaterThan(20)
    expect(error.message.split('\n').filter((line) => line.startsWith('  • '))).toHaveLength(20)
  })
})

describe('rich text, sections and status', () => {
  it('rejects rich-text blocks without a _type', () => {
    const error = validationError((raw) => {
      first(raw.landingPages).intro = [{ _key: 'b1', children: [] }]
    })
    expect(error.message).toMatch(/landingPages\.0\.intro\.0\._type/)
  })

  it('maps missing rich text and sections to empty lists', () => {
    const content = mapPatched((raw) => {
      Object.assign(first(raw.landingPages), { intro: null, sections: null })
      first(raw.services).sections = null
    })
    expect(first(content.landingPages).intro).toEqual([])
    expect(first(content.landingPages).sections).toEqual([])
    expect(first(content.services).sections).toEqual([])
  })

  it('defaults a missing status to draft, keeps archived and rejects unknown values', () => {
    const content = mapPatched((raw) => {
      first(raw.posts).status = null
      first(raw.pages).status = 'archived'
    })
    expect(first(content.posts).status).toBe('draft')
    expect(first(content.pages).status).toBe('archived')
    expect(() =>
      mapPatched((raw) => {
        first(raw.posts).status = 'published'
      }),
    ).toThrow(/posts\.0\.status/)
  })
})

describe('image mapping', () => {
  it('builds the CDN URL and keeps rights, alt text, credit, dimensions and placeholder', () => {
    const content = mapPatched((raw) => {
      first(raw.posts).heroImage = IMAGE
    })
    expect(first(content.posts).heroImage).toEqual(MAPPED_IMAGE)
  })

  it('builds the URL from the configured project and dataset', () => {
    const content = mapPatched(
      (raw) => {
        first(raw.posts).heroImage = IMAGE
      },
      { projectId: 'abc123', dataset: 'staging' },
    )
    expect(first(content.posts).heroImage?.url).toBe(`https://cdn.sanity.io/images/abc123/staging/${CDN_FILE}?auto=format`)
  })

  it('applies the editor crop to the URL', () => {
    const content = mapPatched((raw) => {
      first(raw.posts).heroImage = { ...IMAGE, crop: { top: 0.25, bottom: 0.25, left: 0, right: 0 } }
    })
    expect(first(content.posts).heroImage?.url).toContain('rect=0,360,1920,720')
  })

  it('falls back to 1600×900, an empty alt text and unconfirmed rights when CMS values are missing', () => {
    const content = mapPatched((raw) => {
      first(raw.posts).heroImage = {
        alt: null,
        credit: null,
        rightsConfirmed: null,
        asset: { _id: ASSET_ID, url: IMAGE.asset.url, width: null, height: null, lqip: null },
      }
    })
    const image = first(content.posts).heroImage
    expect(image).toEqual({ url: MAPPED_IMAGE.url, width: 1600, height: 900, alt: '', rightsConfirmed: false })
    expect(image?.credit).toBeUndefined()
    expect(image?.lqip).toBeUndefined()
  })

  it('treats an image without an uploaded asset as missing', () => {
    const content = mapPatched((raw) => {
      first(raw.posts).heroImage = { alt: 'Nur Text', asset: null }
      first(raw.services).heroImage = null
    })
    expect(first(content.posts).heroImage).toBeUndefined()
    expect(first(content.services).heroImage).toBeUndefined()
  })

  it('maps the images of every document type', () => {
    const content = mapPatched((raw) => {
      settingsOf(raw).defaultOgImage = IMAGE
      homeOf(raw).heroImage = IMAGE
      first(raw.services).heroImage = IMAGE
      first(raw.landingPages).heroImage = IMAGE
    })
    expect(content.settings.defaultOgImage).toEqual(MAPPED_IMAGE)
    expect(content.home.heroImage).toEqual(MAPPED_IMAGE)
    expect(first(content.services).heroImage).toEqual(MAPPED_IMAGE)
    expect(first(content.landingPages).heroImage).toEqual(MAPPED_IMAGE)
  })

  it('marks AI images and leaves the flag out of every other image', () => {
    const content = mapPatched((raw) => {
      first(raw.services).heroImage = { ...IMAGE, aiGenerated: true }
      first(raw.posts).heroImage = { ...IMAGE, aiGenerated: false }
      first(raw.landingPages).heroImage = { ...IMAGE, aiGenerated: null }
    })
    expect(first(content.services).heroImage).toEqual({ ...MAPPED_IMAGE, aiGenerated: true })
    expect(first(content.posts).heroImage).toEqual(MAPPED_IMAGE)
    expect(first(content.posts).heroImage).not.toHaveProperty('aiGenerated')
    expect(first(content.landingPages).heroImage).not.toHaveProperty('aiGenerated')
  })

  it('keeps a clean German file name in the image URL, but no camera or Wikimedia names', () => {
    const named = (originalFilename: string | null) =>
      mapPatched((raw) => {
        first(raw.posts).heroImage = { ...IMAGE, asset: { ...IMAGE.asset, originalFilename } }
      })
    const url = (originalFilename: string | null) => first(named(originalFilename).posts).heroImage?.url
    expect(url('hochdruck-kanalreinigung-symbolbild.webp')).toBe(
      `https://cdn.sanity.io/images/ooyooxhm/production/${CDN_FILE}/hochdruck-kanalreinigung-symbolbild.webp?auto=format`,
    )
    for (const name of [
      null,
      'IMG_0042.JPG',
      'Nuernberg_Hufelandstr._10_001.JPG',
      'rohr reinigung.webp',
      'rohr--spirale.webp',
      'datei.gif',
    ])
      expect(url(name), String(name)).toBe(MAPPED_IMAGE.url)
  })
})

describe('vanity file names', () => {
  it('accepts lower-case words joined by single hyphens with an image extension', () => {
    for (const name of ['kanal-tv-untersuchung-symbolbild.webp', 'rohr.jpg', 'rohr-2.jpeg', 'a1.png', 'bild.avif'])
      expect(vanityFilename(name), name).toBe(name)
    for (const name of [
      undefined,
      '',
      'Rohr.jpg',
      '-rohr.jpg',
      'rohr-.jpg',
      'rohr_1.jpg',
      'rohr.webp.exe',
      'rohr',
      'x/rohr.jpg',
      'rohr.jpg ',
      'ümlaut.jpg',
    ])
      expect(vanityFilename(name), String(name)).toBeUndefined()
  })
})

describe('evidence items (proofItems)', () => {
  const withProof = (items: Doc[] | null | undefined) =>
    mapPatched((raw) => {
      ;(raw as RawSnapshot & { proofItems?: Doc[] | null }).proofItems = items
    })

  it('maps every field and keeps the given order', () => {
    const content = withProof([
      {
        id: 'proof-1',
        kind: 'certificate',
        title: 'Sachkundenachweis Dichtheitsprüfung',
        description: 'Lehrgang mit Prüfung',
        image: IMAGE,
        issuer: 'Prüfstelle',
        validUntil: '2027-12-31',
        verified: true,
        consentGiven: false,
        aiGenerated: false,
        order: 3,
        status: 'approved',
      },
    ])
    expect(content.proofItems).toEqual([
      {
        id: 'proof-1',
        kind: 'certificate',
        title: 'Sachkundenachweis Dichtheitsprüfung',
        description: 'Lehrgang mit Prüfung',
        image: MAPPED_IMAGE,
        issuer: 'Prüfstelle',
        validUntil: '2027-12-31',
        verified: true,
        consentGiven: false,
        aiGenerated: false,
        order: 3,
        status: 'approved',
      },
    ])
  })

  it('turns missing values into safe defaults: unverified, no consent, order 10, draft', () => {
    const content = withProof([{ id: 'proof-2', kind: 'team', title: 'Team', aiGenerated: true, image: null, order: null }])
    expect(first(content.proofItems)).toEqual({
      id: 'proof-2',
      kind: 'team',
      title: 'Team',
      description: undefined,
      image: undefined,
      issuer: undefined,
      validUntil: undefined,
      verified: false,
      consentGiven: false,
      aiGenerated: true,
      order: 10,
      status: 'draft',
    })
  })

  it('accepts the five kinds and rejects any other', () => {
    const kinds = ['team', 'vehicle', 'equipment', 'qualification', 'certificate']
    const content = withProof(kinds.map((kind, i) => ({ id: `p${i}`, kind, title: kind })))
    expect(content.proofItems.map((p) => p.kind)).toEqual(kinds)
    const error = validationError((raw) => {
      ;(raw as RawSnapshot & { proofItems?: Doc[] }).proofItems = [{ id: 'x', kind: 'drone', title: 'Drohne' }]
    })
    expect(error.issues.map((issue) => issue.path)).toEqual([['proofItems', 0, 'kind']])
  })

  it('reads snapshots without proof items as an empty list', () => {
    expect(withProof(undefined).proofItems).toEqual([])
    expect(withProof(null).proofItems).toEqual([])
  })
})

describe('company settings', () => {
  const address = { street: 'Musterstraße 1', postalCode: '90402', city: 'Nürnberg' }

  it('maps a complete, verified address', () => {
    const content = mapPatched((raw) => {
      Object.assign(settingsOf(raw), { address, addressVerified: true })
    })
    expect(content.settings.address).toEqual(address)
    expect(content.settings.addressVerified).toBe(true)
  })

  it('drops an incomplete address and never reports it as verified', () => {
    for (const missing of ['street', 'postalCode', 'city'] as const) {
      const content = mapPatched((raw) => {
        Object.assign(settingsOf(raw), { address: { ...address, [missing]: null }, addressVerified: true })
      })
      expect(content.settings.address, missing).toBeUndefined()
      expect(content.settings.addressVerified, missing).toBe(false)
    }
  })

  it('keeps a complete address unverified until the editor confirms it', () => {
    const content = mapPatched((raw) => {
      Object.assign(settingsOf(raw), { address, addressVerified: false })
    })
    expect(content.settings.address).toEqual(address)
    expect(content.settings.addressVerified).toBe(false)
  })

  it('keeps the copyright holder apart from the operator of the business', () => {
    const named = mapPatched((raw) => Object.assign(settingsOf(raw), { copyrightHolder: 'Agentur Limited', legalName: '' }))
    expect(named.settings).toMatchObject({ copyrightHolder: 'Agentur Limited', legalName: '' })
    expect(mapPatched((raw) => Object.assign(settingsOf(raw), { copyrightHolder: null })).settings.copyrightHolder).toBeUndefined()
  })

  it('keeps only complete opening hours and social links with a URL', () => {
    const content = mapPatched((raw) => {
      Object.assign(settingsOf(raw), {
        openingHours: [
          { label: 'Mo–Fr', hours: '7–18 Uhr' },
          { label: '', hours: '8–12 Uhr' },
          { label: 'Sa', hours: null },
        ],
        socialLinks: [
          { label: 'Google', url: 'https://g.example/profil' },
          { label: 'Ohne Link', url: null },
        ],
      })
    })
    expect(content.settings.openingHours).toEqual([{ label: 'Mo–Fr', hours: '7–18 Uhr' }])
    expect(content.settings.socialLinks).toEqual([{ label: 'Google', url: 'https://g.example/profil' }])
  })

  it('turns missing values into safe defaults', () => {
    const content = mapPatched((raw) => {
      Object.assign(settingsOf(raw), {
        brandName: null,
        legalName: null,
        phoneDisplay: null,
        address: null,
        addressVerified: null,
        openingHours: null,
        openingHoursVerified: null,
        businessModel: null,
        emergencyServiceConfirmed: null,
        socialLinks: null,
        defaultMetaDescription: null,
        defaultOgImage: null,
      })
    })
    expect(content.settings).toMatchObject({
      brandName: '',
      legalName: '',
      addressVerified: false,
      openingHours: [],
      openingHoursVerified: false,
      businessModel: 'unconfirmed',
      emergencyServiceConfirmed: false,
      socialLinks: [],
      defaultMetaDescription: '',
    })
    expect(content.settings.phoneDisplay).toBeUndefined()
    expect(content.settings.address).toBeUndefined()
    expect(content.settings.defaultOgImage).toBeUndefined()
  })

  it('accepts the known business models and rejects others', () => {
    for (const businessModel of ['direct', 'intermediary']) {
      expect(mapPatched((raw) => Object.assign(settingsOf(raw), { businessModel })).settings.businessModel).toBe(businessModel)
    }
    expect(() => mapPatched((raw) => Object.assign(settingsOf(raw), { businessModel: 'franchise' }))).toThrow(/settings\.businessModel/)
  })
})

describe('homepage', () => {
  it('falls back to default headings when the editor left them empty', () => {
    const content = mapPatched((raw) => {
      Object.assign(homeOf(raw), {
        servicesHeading: null,
        processHeading: null,
        areasHeading: null,
        articlesHeading: null,
        faqHeading: null,
        contactHeading: null,
        reviewsHeading: null,
      })
    })
    expect(content.home).toMatchObject({
      servicesHeading: 'Leistungen',
      processHeading: 'Ablauf',
      areasHeading: 'Einsatzgebiete',
      articlesHeading: 'Ratgeber',
      faqHeading: 'Häufige Fragen',
      contactHeading: 'Kontakt',
      reviewsHeading: '',
    })
  })

  it('maps hero points, trust points and process steps, with a default trust icon', () => {
    const content = mapPatched((raw) => {
      Object.assign(homeOf(raw), {
        heroPoints: ['Ohne Chemie'],
        trustPoints: [
          { title: 'Klar', text: 'Verständlich erklärt', icon: 'chat' },
          { title: 'Ablauf', text: 'Vorher besprochen', icon: null },
        ],
        highlights: [
          { title: 'Erfahrene Monteure', text: 'Sie erklären jeden Schritt.', icon: 'user' },
          { title: 'Rund um die Uhr', text: 'Sie sprechen mit uns.', icon: null },
        ],
        processSteps: [{ title: 'Anfrage', text: 'Rufen Sie an.' }],
      })
    })
    expect(content.home.heroPoints).toEqual(['Ohne Chemie'])
    expect(content.home.trustPoints).toEqual([
      { title: 'Klar', text: 'Verständlich erklärt', icon: 'chat' },
      { title: 'Ablauf', text: 'Vorher besprochen', icon: 'document' },
    ])
    expect(content.home.highlights).toEqual([
      { title: 'Erfahrene Monteure', text: 'Sie erklären jeden Schritt.', icon: 'user' },
      { title: 'Rund um die Uhr', text: 'Sie sprechen mit uns.', icon: 'document' },
    ])
    expect(content.home.processSteps).toEqual([{ title: 'Anfrage', text: 'Rufen Sie an.' }])
  })

  it('maps missing lists to empty lists', () => {
    const content = mapPatched((raw) => {
      Object.assign(homeOf(raw), {
        heroPoints: null,
        highlights: null,
        trustPoints: null,
        featureRows: null,
        processSteps: null,
        faqs: null,
        featuredPostIds: null,
        featuredCityIds: null,
        localPostIds: null,
      })
    })
    expect(content.home).toMatchObject({
      heroPoints: [],
      highlights: [],
      trustPoints: [],
      featureRows: [],
      processSteps: [],
      faqs: [],
      featuredPostIds: [],
      featuredCityIds: [],
      localPostIds: [],
    })
  })

  it('keeps only feature rows with a title and fills their defaults', () => {
    const content = mapPatched((raw) => {
      homeOf(raw).featureRows = [
        { title: '   ', text: 'ohne Titel', points: ['x'], visual: 'region', image: null },
        { title: 'Technik', text: 'Spirale und Kamera', points: null, visual: null, image: null },
        { title: 'Preise', text: 'Transparent', points: ['Vorab erklärt'], visual: 'pricing', image: IMAGE },
      ]
    })
    expect(content.home.featureRows).toEqual([
      { title: 'Technik', text: 'Spirale und Kamera', points: [], visual: 'equipment', image: undefined },
      { title: 'Preise', text: 'Transparent', points: ['Vorab erklärt'], visual: 'pricing', image: MAPPED_IMAGE },
    ])
  })

  it('drops FAQs whose question or answer is empty', () => {
    const content = mapPatched((raw) => {
      homeOf(raw).faqs = [
        { question: '   ', answer: 'Antwort ohne Frage' },
        { question: 'Frage ohne Antwort?', answer: '  ' },
        { question: null, answer: 'Antwort' },
        { question: 'Wie lange dauert es?', answer: 'Meist unter einer Stunde.' },
      ]
      first(raw.services).faqs = null
      first(raw.posts).faqs = null
      at(raw.posts, 1).faqs = [{ question: 'Wer zahlt?', answer: 'Meist der Vermieter.' }]
    })
    expect(content.home.faqs).toEqual([{ question: 'Wie lange dauert es?', answer: 'Meist unter einer Stunde.' }])
    expect(first(content.services).faqs).toEqual([])
    expect(first(content.posts).faqs).toEqual([])
    expect(at(content.posts, 1).faqs).toEqual([{ question: 'Wer zahlt?', answer: 'Meist der Vermieter.' }])
  })

  it('requires a hero title', () => {
    expect(() => mapPatched((raw) => Object.assign(homeOf(raw), { heroTitle: null }))).toThrow(/home\.heroTitle/)
  })
})

describe('cities', () => {
  it('maps location, coverage, state and rollout phase', () => {
    const content = mapPatched((raw) => {
      Object.assign(first(raw.cities), {
        location: { _type: 'geopoint', lat: 49.47, lng: 10.99 },
        coverage: 'not_served',
        state: null,
        rolloutPhase: null,
      })
    })
    const city = first(content.cities)
    expect(city.location).toEqual({ lat: 49.47, lng: 10.99 })
    expect(city.coverage).toBe('not_served')
    expect(city.state).toBe('Bayern')
    expect(city.rolloutPhase).toBe(3)
  })

  it('leaves a missing location undefined', () => {
    expect(first(mapPatched((raw) => Object.assign(first(raw.cities), { location: null })).cities).location).toBeUndefined()
  })

  it('rejects cities without slug and impossible rollout phases', () => {
    expect(() => mapPatched((raw) => Object.assign(first(raw.cities), { slug: null }))).toThrow(/cities\.0\.slug/)
    expect(() => mapPatched((raw) => Object.assign(first(raw.cities), { rolloutPhase: 4 }))).toThrow(/cities\.0\.rolloutPhase/)
  })
})

describe('services', () => {
  it('falls back to the title for short and hero title but keeps given ones', () => {
    const content = mapPatched((raw) => {
      Object.assign(at(raw.services, 0), { title: 'Rohrreinigung', shortTitle: null, heroTitle: null })
      Object.assign(at(raw.services, 1), { title: 'Abflussreinigung', shortTitle: 'Abfluss', heroTitle: 'Abfluss frei' })
    })
    const [a, b] = content.services
    expect(a).toMatchObject({ shortTitle: 'Rohrreinigung', heroTitle: 'Rohrreinigung' })
    expect(b).toMatchObject({ shortTitle: 'Abfluss', heroTitle: 'Abfluss frei' })
  })

  it('defaults icon, order and symptoms but keeps an order of 0', () => {
    const content = mapPatched((raw) => {
      Object.assign(at(raw.services, 0), { icon: null, order: null, symptoms: null })
      Object.assign(at(raw.services, 1), { icon: 'wrench', order: 0, symptoms: ['Gluckern'] })
      Object.assign(at(raw.services, 2), { order: 15 })
    })
    const [a, b, c] = content.services
    expect(a).toMatchObject({ icon: 'pipe', order: 100, symptoms: [] })
    expect(b).toMatchObject({ icon: 'wrench', order: 0, symptoms: ['Gluckern'] })
    expect(c?.order).toBe(15)
  })
})

describe('regions, categories and authors', () => {
  it('keeps region and category fields and orders missing positions last (100)', () => {
    const content = mapPatched((raw) => {
      Object.assign(first(raw.regions), { id: 'region-1', name: 'Nürnberger Land', slug: 'nuernberger-land', order: 5 })
      Object.assign(at(raw.regions, 1), { order: null })
      Object.assign(first(raw.categories), { id: 'cat-1', title: 'Kanaltechnik', slug: 'kanaltechnik', order: 7 })
      Object.assign(at(raw.categories, 1), { order: null })
    })
    expect(first(content.regions)).toMatchObject({ id: 'region-1', name: 'Nürnberger Land', slug: 'nuernberger-land', order: 5 })
    expect(at(content.regions, 1).order).toBe(100)
    expect(first(content.categories)).toMatchObject({ id: 'cat-1', title: 'Kanaltechnik', slug: 'kanaltechnik', order: 7 })
    expect(at(content.categories, 1).order).toBe(100)
  })

  it('treats authors as organisations unless the CMS says otherwise', () => {
    const author = (isOrganization: boolean | null) =>
      first(mapPatched((raw) => Object.assign(first(raw.authors), { name: 'Redaktion', isOrganization })).authors)
    expect(author(null)).toMatchObject({ name: 'Redaktion', isOrganization: true })
    expect(author(false).isOrganization).toBe(false)
  })
})

describe('case studies', () => {
  it('maps case studies with safe defaults and keeps only photos with an uploaded image', () => {
    const content = mapPatched((raw) => {
      raw.caseStudies = [
        {
          id: 'case-1',
          title: null,
          serviceId: 'service-1',
          cityId: null,
          locationDetail: 'Altbau',
          date: '2026-10-01',
          description: null,
          photos: [IMAGE, { alt: 'ohne Datei', asset: null }, null],
          publicationAuthorized: null,
          status: null,
        },
        { id: 'case-2', photos: null, publicationAuthorized: true, status: 'approved' },
      ]
    })
    expect(content.caseStudies).toEqual([
      {
        id: 'case-1',
        title: '',
        serviceId: 'service-1',
        locationDetail: 'Altbau',
        date: '2026-10-01',
        description: [],
        photos: [MAPPED_IMAGE],
        publicationAuthorized: false,
        status: 'draft',
      },
      { id: 'case-2', title: '', description: [], photos: [], publicationAuthorized: true, status: 'approved' },
    ])
  })
})

describe('reviews', () => {
  it('maps missing review values to safe defaults: unverified, without consent, draft', () => {
    const content = mapPatched((raw) => {
      raw.reviews = [{ id: 'review-1' }]
    })
    expect(content.reviews).toEqual([
      { id: 'review-1', authorName: '', rating: 0, text: '', source: 'direct', verified: false, consentGiven: false, status: 'draft' },
    ])
  })

  it('keeps the given review values', () => {
    const review = {
      id: 'review-2',
      authorName: 'M. K.',
      locationLabel: 'Fürth-Stadeln',
      cityId: 'city-fuerth',
      rating: 4,
      text: 'Schnell und sauber.',
      date: '2026-11-02',
      sourceUrl: 'https://g.example/review',
      verified: true,
      consentGiven: true,
      status: 'approved',
    }
    const customerTypes = ['owner', 'landlord', 'property_manager', 'tenant', 'business'] as const
    const sources = ['direct', 'google', 'other', 'google', 'other'] as const
    const content = mapPatched((raw) => {
      raw.reviews = customerTypes.map((customerType, i) => ({ ...review, id: `review-${i}`, customerType, source: sources[i] }))
    })
    expect(content.reviews).toEqual(
      customerTypes.map((customerType, i) => ({ ...review, id: `review-${i}`, customerType, source: sources[i] })),
    )
  })

  it('maps a missing reviews list to an empty list', () => {
    expect(mapPatched((raw) => (raw.reviews = null)).reviews).toEqual([])
  })
})

describe('static pages and redirects', () => {
  it('defaults the page kind to company and keeps given kinds', () => {
    const content = mapPatched((raw) => {
      Object.assign(first(raw.pages), { kind: null, legalReviewCompleted: null })
      Object.assign(at(raw.pages, 1), { kind: 'legal' })
    })
    expect(first(content.pages)).toMatchObject({ kind: 'company', legalReviewCompleted: false })
    expect(at(content.pages, 1).kind).toBe('legal')
  })

  it('maps redirects with 301 as default status', () => {
    const content = mapPatched((raw) => {
      raw.redirects = [
        { id: 'r1', from: '/einsatzgebiete/fuerth/', to: '/rohrreinigung-fuerth/', statusCode: null },
        { id: 'r2', from: '/alt/', to: '/neu/', statusCode: 302 },
      ]
    })
    expect(content.redirects).toEqual([
      { id: 'r1', from: '/einsatzgebiete/fuerth/', to: '/rohrreinigung-fuerth/', statusCode: 301 },
      { id: 'r2', from: '/alt/', to: '/neu/', statusCode: 302 },
    ])
  })

  it('rejects redirects without target or with an unsupported status code', () => {
    expect(() => mapPatched((raw) => (raw.redirects = [{ id: 'r1', from: '/alt/', to: null }]))).toThrow(/redirects\.0\.to/)
    expect(() => mapPatched((raw) => (raw.redirects = [{ id: 'r1', from: '/alt/', to: '/neu/', statusCode: 410 }]))).toThrow(
      /redirects\.0\.statusCode/,
    )
  })
})

describe('district labels', () => {
  it('labels a list of Gemeindeteile as such', () => {
    expect(toDistricts([{ name: 'Weiherhaus', kind: 'gemeindeteil' }]).districtLabel).toBe('Gemeindeteile')
  })

  it('uses the most frequent kind even when another kind comes first', () => {
    const mapped = toDistricts([
      { name: 'Weiherhaus', kind: 'gemeindeteil' },
      { name: 'Feucht', kind: 'ortsteil' },
      { name: 'Moosbach', kind: 'ortsteil' },
    ])
    expect(mapped.districtLabel).toBe('Ortsteile')
  })

  it('ignores districts without kind when choosing the label', () => {
    const mapped = toDistricts([
      { name: 'A', kind: null },
      { name: 'B', kind: null },
      { name: 'C', kind: null },
      { name: 'Feucht', kind: 'ortsteil' },
    ])
    expect(mapped.districtLabel).toBe('Ortsteile')
  })
})
