import { describe, expect, it } from 'vitest'
import {
  PLACEHOLDER_IDENTITY,
  QUALITY_LIMITS,
  SERP_LIMITS,
  descriptionWidthPx,
  findNearDuplicates,
  jaccard,
  landingPageEditorialText,
  neutralizeCityNames,
  shingles,
  titleWidthPx,
  validateBlogPost,
  validateBusinessIdentity,
  validateCityLandingPage,
  validateService,
  validateStaticPage,
  wordCount,
  type CityLandingPage,
  type CityPageContext,
  type ImageAsset,
  type QualityIssue,
  type QualityReport,
} from '../src'
import { city, countedWords, landingPage, legalPage, paragraph, post, service, settings } from './factories'

/** Issue codes of a report; every issue must explain itself to the editor. */
function codes(report: QualityReport): string[] {
  for (const issue of report.issues) expect(issue.message.trim(), `message of ${issue.code}`).not.toBe('')
  return report.issues.map((i) => i.code)
}

function issue(report: QualityReport, code: string): QualityIssue {
  const found = report.issues.find((i) => i.code === code)
  expect(found, code).toBeDefined()
  expect(found!.message.trim(), `message of ${code}`).not.toBe('')
  return found!
}

const fuerth = city('fuerth', 'Fürth')
const ctx: CityPageContext = { city: fuerth, publishedServiceIds: new Set(['svc-rohr']), duplicates: [] }
const page = (overrides: Partial<CityLandingPage> = {}) => landingPage('lp-fuerth', 'fuerth', 'Fürth', 'alpha', overrides)
const validatePage = (overrides: Partial<CityLandingPage> = {}, context: Partial<CityPageContext> = {}) =>
  validateCityLandingPage(page(overrides), { ...ctx, ...context })

const licensedImage: ImageAsset = { url: 'https://cdn.example/a.jpg', width: 1200, height: 800, alt: 'Kanalschacht', rightsConfirmed: true }

// Widths in Arial 20 px: "z" = 10 px, "f" = 5.56 px, "i" = 4.44 px; descriptions are scaled by 0.7.
const TITLE_AT_PX_LIMIT = 'z'.repeat(58) // 580 px
const TITLE_OVER_PX_LIMIT = `${'z'.repeat(57)}ff` // 581.12 px → 581
const DESCRIPTION_AT_PX_LIMIT = `${'z'.repeat(131)}i` // 1314.44 × 0.7 → 920 px
const DESCRIPTION_OVER_PX_LIMIT = `${'z'.repeat(131)}f` // 1315.56 × 0.7 → 921 px

describe('quality report', () => {
  it('a complete city page has no issue at all', () => {
    const report = validatePage()
    expect(report.issues).toEqual([])
    expect(report.passes).toBe(true)
    expect(report.entity).toBe('cityLandingPage:fuerth')
  })

  it('warnings never block publication, errors always do', () => {
    const warned = validatePage({ sections: [{ key: 's', heading: 'Altbau', body: paragraph(countedWords(49)) }] })
    expect(issue(warned, 'local_section_short').severity).toBe('warning')
    expect(warned.issues.every((i) => i.severity === 'warning')).toBe(true)
    expect(warned.passes).toBe(true)

    const failed = validatePage({ h1: 'Rohrreinigung vor Ort' })
    expect(issue(failed, 'h1_without_city').severity).toBe('error')
    expect(failed.passes).toBe(false)
  })
})

describe('SEO title and meta description', () => {
  const TITLE = 'Rohrreinigung Nürnberg – fachgerecht erklärt'
  const DESCRIPTION = service('x', 'x').metaDescription
  const seo = (seoTitle: string | undefined, metaDescription: string | undefined = DESCRIPTION) =>
    codes(validateService(service('svc', 'rohrreinigung', { seoTitle, metaDescription })))

  it('reports missing or blank values as errors', () => {
    for (const blank of [undefined, '', '   ']) {
      expect(codes(validateService(service('svc', 'x', { seoTitle: blank, metaDescription: DESCRIPTION })))).toEqual(['seo_title_missing'])
      expect(codes(validateService(service('svc', 'x', { seoTitle: TITLE, metaDescription: blank })))).toEqual(['meta_description_missing'])
    }
    const report = validateService(service('svc', 'rohrreinigung', { seoTitle: undefined, metaDescription: undefined }))
    expect(issue(report, 'seo_title_missing').severity).toBe('error')
    expect(issue(report, 'meta_description_missing').severity).toBe('error')
    expect(report.passes).toBe(false)
  })

  it('warns below 25 characters (after trimming), not at 25', () => {
    const at = 'Rohrreinigung '.padEnd(QUALITY_LIMITS.seoTitle.min, 'z')
    expect(at).toHaveLength(25)
    expect(seo(at)).not.toContain('seo_title_length')
    expect(seo(`  ${at}  `)).not.toContain('seo_title_length')
    const short = at.slice(0, 24)
    const report = validateService(service('svc', 'rohrreinigung', { seoTitle: `  ${short}  ` }))
    const warning = issue(report, 'seo_title_length')
    expect(warning.severity).toBe('warning')
    expect(warning.message).toContain('24')
    expect(report.passes).toBe(true)
  })

  it('warns above 580 px title width, not at 580 px', () => {
    expect(titleWidthPx(TITLE_AT_PX_LIMIT)).toBe(SERP_LIMITS.titlePx)
    expect(titleWidthPx(TITLE_OVER_PX_LIMIT)).toBe(581)
    expect(seo(TITLE_AT_PX_LIMIT)).not.toContain('seo_title_length')
    const report = validateService(service('svc', 'rohrreinigung', { seoTitle: TITLE_OVER_PX_LIMIT }))
    const warning = issue(report, 'seo_title_length')
    expect(warning.severity).toBe('warning')
    expect(warning.message).toContain('581')
    expect(warning.message).toContain('580')
  })

  it('warns below 70 description characters, not at 70', () => {
    const at = 'Rohrreinigung in Nürnberg: '.padEnd(QUALITY_LIMITS.metaDescription.min, 'z')
    expect(at).toHaveLength(70)
    expect(seo(TITLE, at)).not.toContain('meta_description_length')
    expect(seo(TITLE, ` ${at} `)).not.toContain('meta_description_length')
    const report = validateService(service('svc', 'rohrreinigung', { seoTitle: TITLE, metaDescription: ` ${at.slice(0, 69)} ` }))
    const warning = issue(report, 'meta_description_length')
    expect(warning.severity).toBe('warning')
    expect(warning.message).toContain('69')
  })

  it('warns above 920 px description width, not at 920 px', () => {
    expect(descriptionWidthPx(DESCRIPTION_AT_PX_LIMIT)).toBe(SERP_LIMITS.descriptionPx)
    expect(descriptionWidthPx(DESCRIPTION_OVER_PX_LIMIT)).toBe(921)
    expect(seo(TITLE, DESCRIPTION_AT_PX_LIMIT)).not.toContain('meta_description_length')
    const report = validateService(service('svc', 'rohrreinigung', { seoTitle: TITLE, metaDescription: DESCRIPTION_OVER_PX_LIMIT }))
    const warning = issue(report, 'meta_description_length')
    expect(warning.severity).toBe('warning')
    expect(warning.message).toContain('921')
    expect(warning.message).toContain('920')
  })

  it('checks the SEO fields of city pages too', () => {
    expect(codes(validatePage({ seoTitle: ' ', metaDescription: '' }))).toEqual(
      expect.arrayContaining(['seo_title_missing', 'meta_description_missing']),
    )
  })
})

describe('city landing page rules', () => {
  it('cannot validate a page without an existing city', () => {
    const report = validateCityLandingPage(page(), { ...ctx, city: undefined })
    expect(codes(report)).toEqual(['city_missing'])
    expect(report.entity).toBe('cityLandingPage:lp-fuerth')
    expect(report.passes).toBe(false)
  })

  it('never accepts a landing page for the primary city', () => {
    const report = validateCityLandingPage(landingPage('lp-nbg', 'nuernberg', 'Nürnberg', 'delta'), {
      ...ctx,
      city: city('nuernberg', 'Nürnberg', { isPrimary: true }),
    })
    expect(codes(report)).toEqual(['primary_city'])
    expect(issue(report, 'primary_city').message).toContain('Nürnberg')
    expect(report.passes).toBe(false)
  })

  it.each(['unverified', 'not_served'] as const)('requires coverage confirmed by the business (%s fails)', (coverage) => {
    const report = validatePage({}, { city: city('fuerth', 'Fürth', { coverage }) })
    expect(codes(report)).toEqual(['coverage_unconfirmed'])
    expect(issue(report, 'coverage_unconfirmed').message).toContain('Fürth')
  })

  it('requires an H1 that names the city (case-insensitive)', () => {
    expect(codes(validatePage({ h1: '   ' }))).toEqual(['h1_missing'])
    const without = validatePage({ h1: 'Rohrreinigung vor Ort' })
    expect(codes(without)).toEqual(['h1_without_city'])
    expect(issue(without, 'h1_without_city').message).toContain('Fürth')
    expect(codes(validatePage({ h1: 'ROHRREINIGUNG FÜRTH' }))).toEqual([])
  })

  it('requires an intro of at least 40 words', () => {
    expect(codes(validatePage({ intro: paragraph(countedWords(QUALITY_LIMITS.cityIntroMinWords)) }))).toEqual([])
    const short = validatePage({ intro: paragraph(countedWords(39)) })
    expect(codes(short)).toEqual(['intro_too_short'])
    expect(issue(short, 'intro_too_short').message).toContain('39')
    expect(issue(short, 'intro_too_short').message).toContain('40')
  })

  it('requires local service information', () => {
    expect(codes(validatePage({ localServiceInfo: [] }))).toEqual(['local_service_info_missing'])
    expect(codes(validatePage({ localServiceInfo: paragraph('   ') }))).toEqual(['local_service_info_missing'])
  })

  it('requires a local section and warns about sections under 50 words', () => {
    expect(codes(validatePage({ sections: [] }))).toEqual(['local_context_missing'])
    const section = (key: string, words: number) => ({ key, heading: `Abschnitt ${key}`, body: paragraph(countedWords(words)) })
    expect(codes(validatePage({ sections: [section('a', QUALITY_LIMITS.localSectionMinWords)] }))).toEqual([])
    const report = validatePage({ sections: [section('a', 50), section('b', 49), section('c', 12)] })
    expect(codes(report)).toEqual(['local_section_short', 'local_section_short'])
    expect(report.issues.map((i) => i.message.includes('Abschnitt b'))).toEqual([true, false])
    expect(report.issues[0]!.message).toContain('49')
    expect(report.passes).toBe(true)
  })

  it('requires at least two FAQs', () => {
    const one = page().faqs.slice(0, 1)
    expect(codes(validatePage({ faqs: one }))).toEqual(['faq_too_few'])
    expect(codes(validatePage({ faqs: [] }))).toEqual(['faq_too_few'])
  })

  it('rejects duplicate questions regardless of case and surrounding spaces', () => {
    const answer = countedWords(20, 'antwort')
    const report = validatePage({
      faqs: [
        { question: 'Wie schnell sind Sie in Fürth?', answer },
        { question: '  wie SCHNELL sind Sie in fürth?  ', answer },
        { question: 'Wer ist in Fürth zuständig?', answer },
      ],
    })
    expect(codes(report)).toEqual(['faq_duplicate'])
    expect(report.passes).toBe(false)
  })

  it('requires FAQ answers of at least 12 words', () => {
    const faqs = (words: number) => [
      { question: 'Wie schnell sind Sie in Fürth?', answer: countedWords(words, 'a') },
      { question: 'Wer ist in Fürth zuständig?', answer: countedWords(20, 'b') },
    ]
    expect(codes(validatePage({ faqs: faqs(QUALITY_LIMITS.faqAnswerMinWords) }))).toEqual([])
    const report = validatePage({ faqs: faqs(11) })
    expect(codes(report)).toEqual(['faq_answer_too_short'])
    expect(report.passes).toBe(false)
  })

  it('requires at least one service that is published in this build', () => {
    expect(codes(validatePage({ serviceIds: ['svc-entwurf', 'svc-rohr'] }))).toEqual([])
    expect(codes(validatePage({ serviceIds: ['svc-entwurf'] }))).toEqual(['services_missing'])
  })

  it('names the other page of a near-duplicate, from either side of the match', () => {
    const asFirst = validatePage(
      {},
      {
        duplicates: [{ pageId: 'lp-fuerth', otherPageId: 'lp-zirndorf', similarity: 0.5 }],
        describePage: (id) => (id === 'lp-zirndorf' ? 'der Seite Zirndorf' : `?${id}`),
      },
    )
    expect(codes(asFirst)).toEqual(['near_duplicate'])
    expect(asFirst.passes).toBe(false)
    const message = issue(asFirst, 'near_duplicate').message
    expect(message).toContain('Zirndorf')
    expect(message).not.toContain('lp-zirndorf')
    expect(message).toMatch(/\b50\b/)

    const asSecond = validatePage({}, { duplicates: [{ pageId: 'lp-erlangen', otherPageId: 'lp-fuerth', similarity: 0.874 }] })
    // without a resolver the raw page id identifies the other page
    expect(issue(asSecond, 'near_duplicate').message).toContain('lp-erlangen')
    expect(issue(asSecond, 'near_duplicate').message).toMatch(/\b87\b/)
  })

  it('finds placeholders in every text field, including at the end of the SEO title', () => {
    const report = validatePage({ seoTitle: 'Rohrreinigung Fürth – Abfluss und Kanal TODO' })
    expect(codes(report)).toEqual(['placeholder_text'])
    expect(issue(report, 'placeholder_text').message).toContain('TODO')
    expect(codes(validatePage({ faqs: [...page().faqs, { question: 'Was kostet es?', answer: `[PREIS] ${countedWords(20)}` }] }))).toEqual([
      'placeholder_text',
    ])
  })

  it('requires alt text and confirmed rights for the hero image', () => {
    expect(codes(validatePage({ heroImage: licensedImage }))).toEqual([])
    expect(codes(validatePage({ heroImage: { ...licensedImage, alt: '   ' } }))).toEqual(['image_alt_missing'])
    expect(codes(validatePage({ heroImage: { ...licensedImage, rightsConfirmed: false } }))).toEqual(['image_rights_unconfirmed'])
  })
})

describe('service rules', () => {
  it('a complete service has no issue', () => {
    const report = validateService(service('svc-rohr', 'rohrreinigung'))
    expect(report.issues).toEqual([])
    expect(report.entity).toBe('service:rohrreinigung')
    expect(report.passes).toBe(true)
  })

  it('requires summary, intro and at least one technical section', () => {
    expect(codes(validateService(service('s', 'rohrreinigung', { summary: '  ' })))).toEqual(['summary_missing'])
    expect(codes(validateService(service('s', 'rohrreinigung', { heroIntro: '  ' })))).toEqual(['hero_intro_missing'])
    expect(codes(validateService(service('s', 'rohrreinigung', { sections: [] })))).toEqual(['sections_missing'])
  })

  it('finds placeholders in title, texts and FAQs', () => {
    expect(codes(validateService(service('s', 'rohrreinigung', { title: 'Rohrreinigung TODO' })))).toEqual(['placeholder_text'])
    expect(
      codes(validateService(service('s', 'rohrreinigung', { faqs: [{ question: 'Was kostet es?', answer: 'Ab [PREIS] Euro.' }] }))),
    ).toEqual(['placeholder_text'])
  })

  it('requires licensed images', () => {
    expect(codes(validateService(service('s', 'rohrreinigung', { heroImage: { ...licensedImage, rightsConfirmed: false } })))).toEqual([
      'image_rights_unconfirmed',
    ])
  })
})

describe('blog post rules', () => {
  it('a complete post has no issue', () => {
    const report = validateBlogPost(post('p', 'abfluss-verstopft'))
    expect(report.issues).toEqual([])
    expect(report.entity).toBe('blogPost:abfluss-verstopft')
  })

  it('falls back to title and excerpt when no SEO fields are set', () => {
    const report = validateBlogPost(
      post('p', 'abfluss-verstopft', {
        seoTitle: undefined,
        metaDescription: undefined,
        title: 'Abfluss verstopft: Ursachen und Lösungen',
        excerpt: 'Warum Abflüsse verstopfen, was Sie selbst tun können und wann eine Fachfirma nötig ist.',
      }),
    )
    expect(codes(report)).toEqual([])
    expect(codes(validateBlogPost(post('p', 'x', { seoTitle: undefined, title: '  ' })))).toContain('seo_title_missing')
  })

  it('requires excerpt, publication date and author', () => {
    expect(codes(validateBlogPost(post('p', 'x', { excerpt: '  ' })))).toEqual(['excerpt_missing'])
    const body = post('p', 'x').body
    const table = (cell: string) => ({
      _type: 'dataTable',
      caption: 'Preise',
      columns: ['Leistung', 'Preis'],
      rows: [{ cells: ['Spirale', cell] }],
    })
    expect(codes(validateBlogPost(post('p', 'x', { body: [...body, table('150 Euro')] })))).toEqual([])
    expect(codes(validateBlogPost(post('p', 'x', { body: [...body, table('TODO')] })))).toEqual(['placeholder_text'])
    expect(codes(validateBlogPost(post('p', 'x', { faqs: [{ question: 'Was kostet es?', answer: 'TBD' }] })))).toEqual(['placeholder_text'])
    expect(codes(validateBlogPost(post('p', 'x', { publishedAt: undefined })))).toEqual(['published_at_missing'])
    expect(codes(validateBlogPost(post('p', 'x', { authorId: undefined })))).toEqual(['author_missing'])
  })

  it('only warns about a missing category', () => {
    const report = validateBlogPost(post('p', 'x', { categoryId: undefined }))
    expect(codes(report)).toEqual(['category_missing'])
    expect(issue(report, 'category_missing').severity).toBe('warning')
    expect(report.passes).toBe(true)
  })

  it('requires at least 300 words', () => {
    expect(codes(validateBlogPost(post('p', 'x', { body: paragraph(countedWords(QUALITY_LIMITS.postMinWords)) })))).toEqual([])
    const report = validateBlogPost(post('p', 'x', { body: paragraph(countedWords(299)) }))
    expect(codes(report)).toEqual(['body_too_short'])
    expect(issue(report, 'body_too_short').message).toContain('299')
  })

  it('finds placeholders in title, excerpt and body', () => {
    expect(codes(validateBlogPost(post('p', 'x', { title: 'Abfluss verstopft TODO' })))).toEqual(['placeholder_text'])
    expect(codes(validateBlogPost(post('p', 'x', { body: paragraph(`${countedWords(300)} [QUELLE]`) })))).toEqual(['placeholder_text'])
  })

  it('requires licensed images', () => {
    expect(codes(validateBlogPost(post('p', 'x', { heroImage: { ...licensedImage, rightsConfirmed: false } })))).toEqual([
      'image_rights_unconfirmed',
    ])
  })
})

describe('static page rules', () => {
  it('a complete legal page has no issue', () => {
    const report = validateStaticPage(legalPage('impressum'))
    expect(report.issues).toEqual([])
    expect(report.entity).toBe('page:impressum')
  })

  it('requires a title', () => {
    expect(codes(validateStaticPage(legalPage('impressum', { title: '  ' })))).toEqual(['title_missing'])
  })

  it('requires a confirmed legal review and at least 50 words for legal texts', () => {
    expect(codes(validateStaticPage(legalPage('impressum', { legalReviewCompleted: false })))).toEqual(['legal_review_pending'])
    expect(codes(validateStaticPage(legalPage('impressum', { body: paragraph(countedWords(50)) })))).toEqual([])
    expect(codes(validateStaticPage(legalPage('impressum', { body: paragraph(countedWords(49)) })))).toEqual(['legal_text_missing'])
  })

  it('does not apply the legal rules to other pages', () => {
    const company = legalPage('ueber-uns', { kind: 'company', legalReviewCompleted: false, body: paragraph(countedWords(10)) })
    expect(codes(validateStaticPage(company))).toEqual([])
  })

  it('finds placeholders in title, intro and body', () => {
    expect(codes(validateStaticPage(legalPage('impressum', { title: 'Impressum TODO', intro: 'Angaben gemäß § 5 DDG' })))).toEqual([
      'placeholder_text',
    ])
    expect(codes(validateStaticPage(legalPage('impressum', { intro: 'Inhaber: [INHABER]' })))).toEqual(['placeholder_text'])
  })
})

describe('business identity: opening hours and report', () => {
  const hours = [{ label: 'Mo–Fr', hours: '7–18 Uhr' }]

  it('only warns about opening hours that are given but not confirmed', () => {
    const report = validateBusinessIdentity(settings({ openingHours: hours, openingHoursVerified: false }))
    expect(codes(report)).toEqual(['opening_hours_unverified'])
    expect(issue(report, 'opening_hours_unverified').severity).toBe('warning')
    expect(report.passes).toBe(true)
    expect(codes(validateBusinessIdentity(settings({ openingHours: hours, openingHoursVerified: true })))).toEqual([])
    expect(codes(validateBusinessIdentity(settings({ openingHours: [], openingHoursVerified: false })))).toEqual([])
  })

  it('reports every identity blocker with a message', () => {
    const report = validateBusinessIdentity(
      settings({ brandName: PLACEHOLDER_IDENTITY.brandName, businessModel: 'intermediary', intermediaryDisclosure: undefined }),
    )
    expect(report.entity).toBe('siteSettings')
    expect(codes(report)).toEqual(['brand_placeholder', 'intermediary_disclosure_missing'])
  })
})

describe('near-duplicate detection', () => {
  it('neutralizes the longest city name first, so overlapping names are replaced whole', () => {
    expect(neutralizeCityNames('Lauf an der Pegnitz', ['Lauf', 'Lauf an der Pegnitz'])).toBe(' ortsname ')
    expect(neutralizeCityNames('Feucht und Feuchtwangen', ['Feucht', 'Feuchtwangen'])).toBe(' ortsname  und  ortsname ')
  })

  it('ignores blank city names instead of corrupting the text', () => {
    expect(neutralizeCityNames('Rohrreinigung  in Fürth', ['', '  ', 'Fürth'])).toBe('rohrreinigung  in  ortsname ')
  })

  it('builds every overlapping 3-word shingle', () => {
    expect([...shingles('Rohr verstopft im Keller')]).toEqual(['rohr verstopft im', 'verstopft im keller'])
    expect([...shingles('nur zwei')]).toEqual([])
  })

  it('computes the Jaccard similarity of shingle sets', () => {
    const a = new Set(['a b c', 'b c d'])
    const b = new Set(['b c d', 'c d e', 'd e f'])
    expect(jaccard(a, b)).toBe(0.25)
    expect(jaccard(b, a)).toBe(0.25)
    expect(jaccard(new Set(), new Set())).toBe(0)
    expect(jaccard(a, new Set())).toBe(0)
  })

  it('compares intro, local information, sections and FAQs as separate texts', () => {
    const p = landingPage('p', 'fuerth', 'Fürth', 'x', {
      intro: paragraph('Einleitung endet'),
      localServiceInfo: paragraph('Verfügbarkeit beginnt'),
      sections: [{ key: 's', heading: 'Kanalnetz', body: paragraph('Abschnitt Text') }],
      faqs: [{ question: 'Frage eins', answer: 'Antwort eins' }],
    })
    const text = landingPageEditorialText(p)
    expect(text.split('\n\n')).toEqual([
      'Einleitung endet',
      'Verfügbarkeit beginnt',
      'Kanalnetz',
      'Abschnitt Text',
      'Frage eins\nAntwort eins',
    ])
    expect(wordCount(text)).toBe(11)
  })

  /** A page whose whole editorial text is the given words. */
  const textPage = (id: string, cityId: string, text: string) =>
    landingPage(id, cityId, cityId, id, { intro: paragraph(text), localServiceInfo: [], sections: [], faqs: [] })
  const shared = countedWords(11, 'gemeinsam')
  const cities = [city('fuerth', 'Fürth'), city('zirndorf', 'Zirndorf')]

  it('flags pages at exactly 0.45 similarity', () => {
    // 9 shared shingles out of 14 + 15 − 9 = 20 → 9 / 20 = 0.45
    const a = textPage('a', 'fuerth', `${shared} ${countedWords(5, 'eigena')}`)
    const b = textPage('b', 'zirndorf', `${shared} ${countedWords(6, 'eigenb')}`)
    const matches = findNearDuplicates([a, b], cities)
    expect(matches).toEqual([{ pageId: 'a', otherPageId: 'b', similarity: QUALITY_LIMITS.nearDuplicateThreshold }])
  })

  it('accepts pages just below 0.45 similarity', () => {
    // 9 / 21 ≈ 0.43
    const a = textPage('a', 'fuerth', `${shared} ${countedWords(5, 'eigena')}`)
    const b = textPage('b', 'zirndorf', `${shared} ${countedWords(7, 'eigenb')}`)
    expect(findNearDuplicates([a, b], cities)).toEqual([])
  })

  it('compares every pair of pages exactly once', () => {
    const text = countedWords(30, 'gleich')
    const pages = ['a', 'b', 'c'].map((id) => textPage(id, 'fuerth', text))
    expect(findNearDuplicates(pages, cities).map((m) => `${m.pageId}-${m.otherPageId}`)).toEqual(['a-b', 'a-c', 'b-c'])
  })
})
