import type {
  BlogPost,
  City,
  CityLandingPage,
  CityServicePage,
  HomePage,
  RichText,
  Service,
  SiteContent,
  SiteSettings,
  StaticPage,
} from '../src/model'

/** Deterministic factories for domain tests. */

let keyCounter = 0
export function paragraph(text: string): RichText {
  keyCounter += 1
  return [{ _type: 'block', _key: `k${keyCounter}`, style: 'normal', children: [{ _type: 'span', text }] }]
}

export const lorem = (seed: string, count: number) =>
  Array.from({ length: count }, (_, i) => `${seed}${i % 7 === 0 ? '.' : ''} wort${i}`).join(' ')

/** Exactly `count` distinct words (`seed0 seed1 …`), for word-count boundaries. */
export const countedWords = (count: number, seed = 'wort') => Array.from({ length: count }, (_, i) => `${seed}${i}`).join(' ')

export function settings(overrides: Partial<SiteSettings> = {}): SiteSettings {
  return {
    brandName: 'Testbetrieb Rohrtechnik',
    legalName: 'Testbetrieb Rohrtechnik GmbH',
    phoneDisplay: '0911 000000',
    phoneE164: '+49911000000',
    email: 'kontakt@example.org',
    addressVerified: false,
    openingHours: [],
    openingHoursVerified: false,
    businessModel: 'direct',
    emergencyServiceConfirmed: false,
    socialLinks: [],
    defaultMetaDescription: 'Rohrreinigung in Nürnberg und Umgebung.',
    ...overrides,
  }
}

export function home(): HomePage {
  return {
    seoTitle: 'Rohrreinigung Nürnberg',
    metaDescription: 'Beschreibung',
    heroTitle: 'Rohrreinigung in Nürnberg und Umgebung',
    heroIntro: 'Intro',
    heroPoints: [],
    highlights: [],
    servicesHeading: 'Leistungen',
    servicesIntro: '',
    trustHeading: '',
    trustIntro: '',
    trustPoints: [],
    featuresHeading: '',
    featuresIntro: '',
    featureRows: [],
    reviewsHeading: '',
    processHeading: '',
    processSteps: [],
    areasHeading: '',
    areasIntro: '',
    articlesHeading: '',
    featuredPostIds: [],
    featuredCityIds: [],
    localPostIds: [],
    faqHeading: '',
    faqs: [],
    contactHeading: '',
    contactIntro: '',
    status: 'approved',
  }
}

export function city(id: string, name: string, overrides: Partial<City> = {}): City {
  return {
    id,
    name,
    slug: id,
    state: 'Bayern',
    regionId: 'west',
    postalCodes: [],
    postalCodesVerified: false,
    coverage: 'confirmed',
    rolloutPhase: 1,
    isPrimary: false,
    serviceIds: ['svc-rohr'],
    nearbyCityIds: [],
    districtLabel: 'Stadtteile',
    districtGroups: [],
    districtsStatistical: false,
    ...overrides,
  }
}

export function service(id: string, slug: string, overrides: Partial<Service> = {}): Service {
  return {
    id,
    slug,
    title: `${slug} in Nürnberg`,
    shortTitle: slug,
    summary: `Kurzbeschreibung ${slug}`,
    icon: 'pipe',
    heroTitle: slug,
    heroIntro: `Einleitung zu ${slug}`,
    symptoms: [],
    sections: [{ key: 's1', heading: 'Verfahren', body: paragraph(lorem(slug, 90)) }],
    faqs: [],
    relatedServiceIds: [],
    isEmergency: false,
    order: 10,
    seoTitle: `${slug} Nürnberg – fachgerecht und verständlich`,
    metaDescription: `Alles zu ${slug} in Nürnberg: Ablauf, Verfahren und worauf es bei der Beauftragung ankommt – sachlich erklärt.`,
    status: 'approved',
    updatedAt: '2026-11-20T10:00:00Z',
    ...overrides,
  }
}

/** A landing page that passes every quality rule, with text unique to the seed. */
export function landingPage(
  id: string,
  cityId: string,
  cityName: string,
  seed: string,
  overrides: Partial<CityLandingPage> = {},
): CityLandingPage {
  return {
    id,
    cityId,
    seoTitle: `Rohrreinigung ${cityName} – Abfluss und Kanal`,
    metaDescription: `Rohrreinigung in ${cityName}: wie Anfragen ablaufen, welche Verfahren passen und was vor Ort zu beachten ist – sachlich erklärt.`,
    h1: `Rohrreinigung ${cityName}`,
    intro: paragraph(lorem(`${seed}intro`, 70)),
    localServiceInfo: paragraph(lorem(`${seed}info`, 40)),
    sections: [{ key: 'a', heading: `Bebauung in ${cityName}`, body: paragraph(lorem(`${seed}local`, 90)) }],
    serviceIds: ['svc-rohr'],
    articleIds: [],
    faqs: [
      { question: `Wie schnell geht es in ${cityName}?`, answer: lorem(`${seed}faqa`, 20) },
      { question: `Wer ist in ${cityName} zuständig?`, answer: lorem(`${seed}faqb`, 20) },
    ],
    nearbyCityIds: [],
    status: 'approved',
    indexingAllowed: true,
    updatedAt: '2026-11-21T10:00:00Z',
    ...overrides,
  }
}

/** A service page of a town that passes every quality rule, with text unique to the seed. */
export function cityServicePage(
  id: string,
  serviceId: string,
  cityId: string,
  h1: string,
  seed: string,
  overrides: Partial<CityServicePage> = {},
): CityServicePage {
  return {
    id,
    cityId,
    serviceId,
    seoTitle: `${h1} – Grundleitung und Hausanschluss`,
    metaDescription: `${h1}: was vor Ort gilt, wer für den Kanal zuständig ist und wie eine Anfrage abläuft – sachlich erklärt.`,
    h1,
    intro: paragraph(lorem(`${seed}intro`, 60)),
    localServiceInfo: paragraph(lorem(`${seed}info`, 40)),
    sections: [{ key: 'a', heading: `Vor Ort: ${h1}`, body: paragraph(lorem(`${seed}local`, 90)) }],
    faqs: [
      { question: `Was gilt für ${h1}?`, answer: lorem(`${seed}faqa`, 20) },
      { question: `Wer ist zuständig (${h1})?`, answer: lorem(`${seed}faqb`, 20) },
    ],
    status: 'approved',
    indexingAllowed: true,
    updatedAt: '2026-12-07T10:00:00Z',
    ...overrides,
  }
}

export function post(id: string, slug: string, overrides: Partial<BlogPost> = {}): BlogPost {
  return {
    id,
    slug,
    title: `Ratgeber ${slug}`,
    excerpt: `Kurzfassung ${slug}`,
    categoryId: 'cat',
    authorId: 'author',
    publishedAt: '2026-11-10T08:00:00Z',
    updatedAt: '2026-11-10T08:00:00Z',
    body: paragraph(lorem(slug, 320)),
    faqs: [],
    serviceIds: [],
    cityIds: [],
    seoTitle: `Ratgeber ${slug}: Ursachen, Lösungen, Tipps`,
    metaDescription: `Ratgeber ${slug}: verständlich erklärt, welche Ursachen es gibt, was Sie selbst tun können und wann Fachleute nötig sind.`,
    status: 'approved',
    ...overrides,
  }
}

export function legalPage(slug: string, overrides: Partial<StaticPage> = {}): StaticPage {
  return {
    id: `page-${slug}`,
    slug,
    kind: 'legal',
    title: slug,
    body: paragraph(lorem(`${slug}text`, 80)),
    legalReviewCompleted: true,
    status: 'approved',
    updatedAt: '2026-11-01T00:00:00Z',
    ...overrides,
  }
}

/** A complete, production-ready content set: Nürnberg (primary), Fürth, Zirndorf, Erlangen. */
export function content(overrides: Partial<SiteContent> = {}): SiteContent {
  return {
    settings: settings(),
    home: home(),
    regions: [
      { id: 'nbg', name: 'Nürnberg', slug: 'nuernberg', status: 'approved', order: 0 },
      { id: 'west', name: 'Westlich von Nürnberg', slug: 'west', status: 'approved', order: 10 },
      { id: 'north', name: 'Nördlich von Nürnberg', slug: 'nord', status: 'approved', order: 20 },
    ],
    cities: [
      city('nuernberg', 'Nürnberg', { isPrimary: true, regionId: 'nbg', location: { lat: 49.4521, lng: 11.0767 } }),
      city('fuerth', 'Fürth', { location: { lat: 49.4771, lng: 10.9887 }, nearbyCityIds: ['nuernberg', 'zirndorf', 'erlangen'] }),
      city('zirndorf', 'Zirndorf', { location: { lat: 49.4425, lng: 10.9541 } }),
      city('erlangen', 'Erlangen', { regionId: 'north', location: { lat: 49.5897, lng: 11.012 } }),
      city('stein', 'Stein', { location: { lat: 49.4167, lng: 11.0167 }, coverage: 'unverified' }),
      city('bamberg', 'Bamberg', { regionId: 'north', location: { lat: 49.8988, lng: 10.9028 }, rolloutPhase: 3, coverage: 'unverified' }),
    ],
    services: [service('svc-rohr', 'rohrreinigung'), service('svc-notdienst', 'notdienst', { isEmergency: true, order: 90 })],
    landingPages: [
      landingPage('lp-fuerth', 'fuerth', 'Fürth', 'alpha'),
      landingPage('lp-zirndorf', 'zirndorf', 'Zirndorf', 'beta'),
      landingPage('lp-erlangen', 'erlangen', 'Erlangen', 'gamma'),
    ],
    cityServicePages: [],
    categories: [{ id: 'cat', title: 'Rohrreinigung', slug: 'rohrreinigung', order: 10 }],
    authors: [{ id: 'author', name: 'Redaktion', isOrganization: true }],
    posts: [
      post('post-a', 'abfluss-verstopft'),
      post('post-b', 'kanalinspektion', { serviceIds: ['svc-rohr'], publishedAt: '2026-11-12T08:00:00Z' }),
    ],
    caseStudies: [],
    proofItems: [],
    reviews: [],
    pages: [legalPage('impressum'), legalPage('datenschutz')],
    redirects: [],
    ...overrides,
  }
}
