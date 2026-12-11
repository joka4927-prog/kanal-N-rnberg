import { describe, expect, it } from 'vitest'
import type { City } from '@nsp/domain'
import {
  checkOutput,
  contactLinkIssues,
  educationalOnlyImages,
  exposedPhones,
  extractFacts,
  gluedWords,
  linkPhrase,
  unlabelledAiImages,
} from '../scripts/output-checks'
import { validateLeadForm } from '../src/features/leads/validate'
import { dropCallbackOffers, isCallbackHref, phoneInsteadOfCallback, withoutCallbackOffers } from '../src/lib/callback'
import { hideOtherPhones, phoneDigits } from '../src/lib/snippets'
import { tableOfContents } from '../src/lib/headings'
import { SHOW_AI_IMAGE_LABEL } from '../src/lib/aiImageMap'
import { layoutMap } from '../src/lib/mapLayout'
import { autoCleanPosition, cleaningStatus, LAB_FREE_FROM, waterState, type DrainSection } from '../src/lib/pipes'
import { railState } from '../src/lib/rail'

describe('lead form validation (client)', () => {
  const valid = {
    name: 'Erika Muster',
    phone: '0911 123456',
    email: '',
    location: 'Fürth',
    service: 'rohrreinigung',
    message: '',
    privacyAccepted: true,
  }

  it('accepts a valid form with optional fields empty', () => {
    expect(validateLeadForm(valid)).toEqual({})
  })

  it('reports every invalid field with German messages', () => {
    const errors = validateLeadForm({
      ...valid,
      name: 'E',
      phone: 'abc',
      email: 'x@',
      location: '',
      service: 'unbekannt',
      privacyAccepted: false,
    })
    expect(Object.keys(errors).sort()).toEqual(['email', 'location', 'name', 'phone', 'privacyAccepted', 'service'])
    expect(errors.phone).toMatch(/Telefonnummer/)
  })
})

describe('phone instead of a callback link', () => {
  const phone = { href: 'tel:+49911123456', display: '0911 123456' }
  const block = (children: object[], markDefs: object[] = [{ _key: 'cb', _type: 'link', href: '/kontakt/#rueckruf' }]) => ({
    _type: 'block',
    _key: 'b1',
    style: 'normal',
    markDefs,
    children,
  })
  const plain = (blocks: ReturnType<typeof phoneInsteadOfCallback>) => blocks.map((b) => (b.children ?? []).map((c) => c.text).join(''))

  it('turns „… oder <Rückruf-Link>“ into the phone number with a tel: link', () => {
    const [result] = phoneInsteadOfCallback(
      [
        block([
          { _type: 'span', _key: 's1', text: 'Das hängt ab. Rufen Sie uns an oder ', marks: [] },
          { _type: 'span', _key: 's2', text: 'fordern Sie einen Rückruf an', marks: ['cb'] },
          { _type: 'span', _key: 's3', text: '. Wir informieren Sie über Preis und Ablauf.', marks: [] },
        ]),
      ],
      phone,
    )
    expect(plain([result!])).toEqual(['Das hängt ab. Rufen Sie uns an unter 0911 123456. Wir informieren Sie über Preis und Ablauf.'])
    // the whole block: „ unter “ is plain text, only the number links to tel:, every key stays unique
    expect(result).toEqual({
      _type: 'block',
      _key: 'b1',
      style: 'normal',
      markDefs: [
        { _key: 'cb', _type: 'link', href: '/kontakt/#rueckruf' },
        { _key: 'b1-phone', _type: 'link', href: 'tel:+49911123456' },
      ],
      children: [
        { _type: 'span', _key: 's1', text: 'Das hängt ab. Rufen Sie uns an', marks: [] },
        { _type: 'span', _key: 's2-unter', text: ' unter ', marks: [] },
        { _type: 'span', _key: 's2-phone', text: '0911 123456', marks: ['b1-phone'] },
        { _type: 'span', _key: 's3', text: '. Wir informieren Sie über Preis und Ablauf.', marks: [] },
      ],
    })
  })

  it('handles bold callback links, extra spaces and an earlier „oder“ in the sentence', () => {
    const [result] = phoneInsteadOfCallback(
      [
        block([
          { _type: 'span', _key: 's1', text: 'Ob Abfluss oder Kanal: Rufen Sie uns an  oder  ', marks: [] },
          { _type: 'span', _key: 's2', text: 'fordern Sie einen Rückruf an', marks: ['strong', 'cb'] },
          { _type: 'span', _key: 's3', text: '.', marks: [] },
        ]),
      ],
      phone,
    )
    expect(plain([result!])).toEqual(['Ob Abfluss oder Kanal: Rufen Sie uns an unter 0911 123456.'])
  })

  it('keeps ordinary links after „oder“ and plain text after „oder“', () => {
    const input = block(
      [
        { _type: 'span', _key: 's1', text: 'Rufen Sie an oder ', marks: [] },
        { _type: 'span', _key: 's2', text: 'schreiben Sie uns', marks: ['mail'] },
        { _type: 'span', _key: 's3', text: '. Wasser oder ', marks: [] },
        { _type: 'span', _key: 's4', text: 'Fett', marks: [] },
        { _type: 'span', _key: 's5', text: ' im Rohr? Bitte ', marks: [] },
        { _type: 'span', _key: 's6', text: 'Rückruf anfordern', marks: ['cb'] },
      ],
      [
        { _key: 'mail', _type: 'link', href: '/kontakt/' },
        { _key: 'cb', _type: 'link', href: '/kontakt/#rueckruf' },
      ],
    )
    expect(phoneInsteadOfCallback([input], phone)[0]).toBe(input)
    // a callback link as the very first span has nothing before it
    const first = block([{ _type: 'span', _key: 's1', text: 'Rückruf anfordern', marks: ['cb'] }])
    expect(phoneInsteadOfCallback([first], phone)[0]).toBe(first)
    // a block with a callback link but no text
    const empty = { _type: 'block', _key: 'b2', markDefs: [{ _key: 'cb', _type: 'link', href: '#rueckruf' }] }
    expect(phoneInsteadOfCallback([empty], phone)[0]).toBe(empty)
  })

  it('also inside a list item that starts with bold words', () => {
    const [result] = phoneInsteadOfCallback(
      [
        {
          ...block([
            { _type: 'span', _key: 's1', text: 'Melden Sie sich.', marks: ['strong'] },
            { _type: 'span', _key: 's2', text: ' Rufen Sie uns an oder ', marks: [] },
            { _type: 'span', _key: 's3', text: 'fordern Sie einen Rückruf an', marks: ['cb'] },
            { _type: 'span', _key: 's4', text: '.', marks: [] },
          ]),
          listItem: 'number',
        },
      ],
      phone,
    )
    expect(plain([result!])).toEqual(['Melden Sie sich. Rufen Sie uns an unter 0911 123456.'])
    expect(result!.listItem).toBe('number')
  })

  it('leaves blocks alone that have no callback link, or no „oder“ before it', () => {
    const other = block([{ _type: 'span', _key: 's1', text: 'Siehe Satzung', marks: ['x'] }], [{ _key: 'x', _type: 'link', href: '/a/' }])
    const noOr = block([
      { _type: 'span', _key: 's1', text: 'Bitte ', marks: [] },
      { _type: 'span', _key: 's2', text: 'Rückruf anfordern', marks: ['cb'] },
    ])
    const image = { _type: 'imageWithRights', _key: 'i1' }
    const input = [other, noOr, image]
    const result = phoneInsteadOfCallback(input, phone)
    expect(result[0]).toBe(other)
    expect(result[1]).toBe(noOr)
    expect(result[2]).toBe(image)
  })

  it('knows callback links on this page and on other pages', () => {
    expect(isCallbackHref('#rueckruf')).toBe(true)
    expect(isCallbackHref('/kontakt/#rueckruf')).toBe(true)
    expect(isCallbackHref('/kontakt/')).toBe(false)
    expect(isCallbackHref('#rueckruf-name')).toBe(false)
    expect(isCallbackHref(undefined)).toBe(false)
  })

  it('drops offers of the callback form from plain text and keeps the call', () => {
    const cases: [string, string][] = [
      ['Rufen Sie an oder nutzen Sie das Rückrufformular. Ein paar Angaben genügen.', 'Rufen Sie an. Ein paar Angaben genügen.'],
      ['Telefonisch oder über das Rückrufformular auf dieser Website. Nennen Sie Ihren Ort.', 'Telefonisch. Nennen Sie Ihren Ort.'],
      ['Sie rufen an oder schicken das Rückrufformular.', 'Sie rufen an.'],
      [
        'Rufen Sie uns an oder fordern Sie einen Rückruf an. Sagen Sie uns, wo das Haus steht.',
        'Rufen Sie uns an. Sagen Sie uns, wo das Haus steht.',
      ],
      [
        'Wenn Sie anrufen oder das Rückrufformular nutzen, wird zuerst geklärt, worum es geht.',
        'Wenn Sie anrufen, wird zuerst geklärt, worum es geht.',
      ],
      ['Rufen Sie im Notfall an, statt das Rückrufformular zu nutzen.', 'Rufen Sie im Notfall an.'],
      ['Rufen Sie direkt an. Weniger dringende Fälle können Sie jederzeit über das Rückrufformular schildern.', 'Rufen Sie direkt an.'],
      ['Weniger dringende Fälle können Sie über das Rückrufformular schildern. Rufen Sie an.', 'Rufen Sie an.'],
    ]
    for (const [text, expected] of cases) expect(dropCallbackOffers(text), text).toBe(expected)
    // several offers in one text
    expect(
      dropCallbackOffers(
        'Rufen Sie an oder nutzen Sie das Rückrufformular. Sie rufen an oder fordern Sie einen Rückruf an. ' +
          'Rufen Sie im Notfall an, statt das Rückrufformular zu nutzen. Schreiben Sie uns, statt auf einen Rückruf zu warten.',
      ),
    ).toBe('Rufen Sie an. Sie rufen an. Rufen Sie im Notfall an. Schreiben Sie uns.')
    // asks the reader to call: stays; „oder“ far from the callback: stays; texts without „Rückruf“: unchanged
    const stays = [
      'Rufen Sie bei austretendem Abwasser oder einem Rückstau direkt an und warten Sie nicht auf einen Rückruf.',
      'Wasser oder Fett im Rohr, dazu kein Rückruf möglich.',
      'Rufen Sie uns an oder schreiben Sie uns. ',
    ]
    for (const text of stays) expect(dropCallbackOffers(text), text).toBe(text)
    // a span that ends with a space keeps it
    expect(dropCallbackOffers('Rufen Sie an oder nutzen Sie das Rückrufformular, ')).toBe('Rufen Sie an, ')
  })

  it('rewrites every text of the content except legal pages', () => {
    const content = {
      settings: {
        processSteps: [{ title: 'Anfrage stellen', text: 'Rufen Sie an oder nutzen Sie das Rückrufformular.' }],
        updated: new Date(0),
      },
      pages: [
        {
          kind: 'info',
          faqs: [{ question: 'Termin?', answer: 'Telefonisch oder über das Rückrufformular auf dieser Website.' }],
          body: [
            { _type: 'imageWithRights', _key: 'i1' },
            block([
              { _type: 'span', _key: 's1', text: 'Rufen Sie uns an oder ', marks: [] },
              { _type: 'span', _key: 's2', text: 'fordern Sie einen Rückruf an', marks: ['cb'] },
              { _type: 'span', _key: 's3', text: '. Weniger dringende Fälle können Sie über das Rückrufformular schildern.', marks: [] },
            ]),
          ],
        },
        { kind: 'legal', body: 'Wenn Sie das Rückrufformular nutzen, speichern wir Ihre Angaben.' },
      ],
      count: 3,
      nothing: null,
      missing: undefined,
    }
    const result = withoutCallbackOffers(content, phone)
    expect(result.nothing).toBeNull()
    expect(result.missing).toBeUndefined()
    expect(result.settings.processSteps[0]?.text).toBe('Rufen Sie an.')
    expect(result.settings.updated).toBe(content.settings.updated)
    expect(result.pages[0]?.faqs?.[0]?.answer).toBe('Telefonisch.')
    expect(plain(result.pages[0]?.body as never)).toEqual(['', 'Rufen Sie uns an unter 0911 123456.'])
    expect(result.pages[1]).toBe(content.pages[1])
    expect(result.count).toBe(3)
    // the stored content is not changed
    expect(content.settings.processSteps[0]?.text).toBe('Rufen Sie an oder nutzen Sie das Rückrufformular.')
  })
})

describe('phone numbers of others stay out of snippets', () => {
  const doc = (body: string) => `<html><head><title>0911 231-4537</title></head><body>${body}</body></html>`

  it('wraps each number of others in data-nosnippet and leaves our own number alone', () => {
    const html = doc(
      '<p>Stadtentwässerung: 0911 231-4537 oder 0911 231-8551 (Stand 2026).</p><p>Bauamt (0911 9575-156), mobil 0172 811 05 66.</p>' +
        '<a href="tel:+4915111268299">0151 112 68299</a>',
    )
    const result = hideOtherPhones(html, ['+4915111268299'])
    expect(result).toBe(
      doc(
        '<p>Stadtentwässerung: <span data-nosnippet>0911 231-4537</span> oder <span data-nosnippet>0911 231-8551</span> (Stand 2026).</p>' +
          '<p>Bauamt (<span data-nosnippet>0911 9575-156</span>), mobil <span data-nosnippet>0172 811 05 66</span>.</p>' +
          '<a href="tel:+4915111268299">0151 112 68299</a>',
      ),
    )
    expect(exposedPhones(result)).toEqual([])
    expect(exposedPhones(html)).toEqual(['0911 231-4537', '0911 231-8551', '0911 9575-156', '0172 811 05 66'])
  })

  it('leaves the head, attributes, scripts, dates, years and short numbers alone', () => {
    const untouched = doc(
      '<p data-x="0911 231-4537">Stand 2026-12-07, Bau 2027/2028, um 08:30, 0,5 m, PLZ 90403, 0911-1.</p>' +
        '<script type="application/ld+json">{"t":"0911 231-4537"}</script><svg><text>0911 231-4537</text></svg>',
    )
    expect(hideOtherPhones(untouched, [])).toBe(untouched)
    expect(exposedPhones(untouched)).toEqual([])
    // comments are not page text
    const comment = doc('<p>A</p><!-- Rathaus 0911 231-4537,\n alt 0911 231-0 --><p>B</p>')
    expect(hideOtherPhones(comment, [])).toBe(comment)
    expect(exposedPhones(comment)).toEqual([])
  })

  it('knows the usual ways of writing a number, from six digits on', () => {
    const formats = ['0911/2314537', '0911 / 231 4537', '0911-2314537', '0911–231 4537', '+49911 6801-0', '+49 911 6801-0', '09191 7']
    for (const number of formats) {
      expect(hideOtherPhones(`<p>Telefon ${number}.</p>`, []), number).toBe(`<p>Telefon <span data-nosnippet>${number}</span>.</p>`)
      expect(exposedPhones(`<p>Telefon ${number}.</p>`), number).toEqual([number])
    }
    // five digits are not a phone number here; text without <body> is handled the same way
    expect(hideOtherPhones('<body><p>Rathaus 0911 231-4537, Fach 0911-1</p></body>', [])).toBe(
      '<body><p>Rathaus <span data-nosnippet>0911 231-4537</span>, Fach 0911-1</p></body>',
    )
  })

  it('reads +49 and 0 as the same number', () => {
    expect(phoneDigits('+49 151 112 68299')).toBe('015111268299')
    expect(phoneDigits('0151 112 68299')).toBe('015111268299')
    expect(hideOtherPhones(doc('<p>+49 911 6801-0 und 0911 6801-0</p>'), ['+499116801 0'])).toBe(
      doc('<p>+49 911 6801-0 und 0911 6801-0</p>'),
    )
  })

  it('reports numbers of others outside data-nosnippet, also inside nested elements', () => {
    expect(
      exposedPhones(doc('<footer data-nosnippet><p><b>Rathaus 09129 401-0</b></p></footer><p>Kläranlage <b>09181 41434</b></p>')),
    ).toEqual(['09181 41434'])
    expect(exposedPhones(doc('<p>Zentrale<br>09621 10-0<img src="x" alt="" /></p>'))).toEqual(['09621 10-0'])
    // our number is the one of the tel: links on the page
    expect(exposedPhones(doc('<a href="tel:+4991112345">0911 12345</a> <p>0911 12345</p>'))).toEqual([])
    // a void or self-closed element with data-nosnippet hides nothing after it; a stray end tag changes nothing
    expect(exposedPhones('<p><img src="x" alt="" data-nosnippet>Rathaus 0911 6801-0</p>')).toEqual(['0911 6801-0'])
    expect(exposedPhones('<p><x-icon data-nosnippet />Rathaus 0911 6801-0</p>')).toEqual(['0911 6801-0'])
    expect(exposedPhones('<p>A</p></div><p>Rathaus 0911 6801-0</p>')).toEqual(['0911 6801-0'])
    // the first element of a fragment closes like any other
    expect(exposedPhones('<div data-nosnippet>x</div><p>Rathaus 0911 6801-0</p>')).toEqual(['0911 6801-0'])
  })

  it('fails the output check on an exposed number', () => {
    const page = `<html><head><title>T</title><meta name="description" content="D"><meta name="robots" content="noindex"><link rel="canonical" href="https://x.de/a/"></head><body><h1>A</h1><p>Rathaus 0911 6801-0</p></body></html>`
    const messages = checkOutput({
      siteUrl: 'https://x.de',
      sitemap: [],
      redirectSources: [],
      assets: new Set(),
      pages: [{ path: '/a/', html: page }],
    })
    expect(messages.map((i) => i.message)).toEqual(['phone number of others without data-nosnippet: "0911 6801-0"'])
  })
})

describe('AI images (owner 2026-12-10)', () => {
  const label = '<span class="absolute" data-nosnippet data-ai-label>KI-generiertes Symbolbild</span>'
  const ai = (alt: string) => `<img src="https://cdn.sanity.io/x.webp?w=960" alt="${alt}" loading="lazy" data-ai-image>`

  it('accepts an AI image only with its label as the very next element', () => {
    expect(unlabelledAiImages(`<div class="relative">${ai('Hochdruck')}${label}</div>`)).toEqual([])
    expect(unlabelledAiImages(`<div>${ai('Hochdruck')}\n  ${label}</div>`)).toEqual([])
    // missing, elsewhere on the page, with other wording, or a different element first
    expect(unlabelledAiImages(`<div>${ai('Hochdruck')}</div>`)).toEqual(['Hochdruck'])
    expect(unlabelledAiImages(`${label}<div>${ai('Hochdruck')}</div>`)).toEqual(['Hochdruck'])
    expect(unlabelledAiImages(`${ai('Hochdruck')}<span data-ai-label>Symbolbild</span>`)).toEqual(['Hochdruck'])
    expect(unlabelledAiImages(`${ai('Hochdruck')}<p>Text</p>${label}`)).toEqual(['Hochdruck'])
    // every image counts on its own; ordinary photos need no label
    expect(unlabelledAiImages(`${ai('A')}${label}${ai('B &amp; C')}`)).toEqual(['B & C'])
    expect(unlabelledAiImages('<img src="x.jpg" alt="Foto">')).toEqual([])
    expect(unlabelledAiImages('<img src="x.jpg" alt="Foto" data-ai-imagex>')).toEqual([])
  })

  it('reads the marker and the label wherever their attributes and line breaks stand', () => {
    const first = '<img data-ai-image src="x.webp" alt="Spirale">'
    const wrapped = '<span data-ai-label class="absolute left-3">\n  KI-generiertes Symbolbild\n</span>'
    expect(unlabelledAiImages(first)).toEqual(['Spirale'])
    expect(unlabelledAiImages(`${first}${wrapped}`)).toEqual([])
  })

  it('finds the Schlauchliner image by file name or alt text', () => {
    const vanity =
      '<img src="https://cdn.sanity.io/a-1448x1086.webp/grabenlose-rohrsanierung-symbolbild.webp?w=960" alt="Grabenlose Rohrsanierung">'
    expect(educationalOnlyImages(vanity)).toEqual(['Grabenlose Rohrsanierung'])
    expect(educationalOnlyImages('<img src="a.webp" srcset="a.webp?w=480 480w" alt="Ein Schlauchliner wird eingezogen">')).toEqual([
      'Ein Schlauchliner wird eingezogen',
    ])
    expect(educationalOnlyImages('<img src="b.webp" srcset="grabenlose-rohrsanierung.webp 480w" alt="x">')).toEqual(['x'])
    expect(educationalOnlyImages('<img alt="Foto" src="a/grabenlose-rohrsanierung-symbolbild.webp">')).toEqual(['Foto'])
    expect(educationalOnlyImages('<img src="hochdruck-kanalreinigung-symbolbild.webp" alt="Hochdruck">')).toEqual([])
  })

  it('fails the output check on a missing label and on the Schlauchliner image outside the Ratgeber', () => {
    const html = (body: string) =>
      `<html><head><title>T</title><meta name="description" content="D"><meta name="robots" content="noindex"><link rel="canonical" href="https://x.de/a/"></head><body><h1>A</h1>${body}</body></html>`
    const run = (path: string, body: string, aiImageLabel?: boolean) =>
      checkOutput({
        siteUrl: 'https://x.de',
        sitemap: [],
        redirectSources: [],
        assets: new Set(),
        aiImageLabel,
        pages: [{ path, html: html(body).replace('https://x.de/a/', `https://x.de${path}`) }],
      }).map((i) => i.message)
    const liner = `${ai('Grabenlose Rohrsanierung mittels Schlauchliner')}${label}`
    expect(run('/leistungen/kanalreinigung/', `${ai('Hochdruck')}${label}`)).toEqual([])
    expect(run('/leistungen/kanalreinigung/', ai('Hochdruck'), true)).toEqual([
      'AI image without the label „KI-generiertes Symbolbild“: "Hochdruck"',
    ])
    expect(run('/ratgeber/wurzeln-im-abwasserrohr/', liner)).toEqual([])
    expect(run('/leistungen/abwasserrohre-erneuern/', liner)).toEqual([
      'image of an unconfirmed method outside the Ratgeber: "Grabenlose Rohrsanierung mittels Schlauchliner"',
    ])
    // by default the switch decides (build and post-deployment check alike); the Schlauchliner rule applies either way
    expect(run('/leistungen/kanalreinigung/', ai('Hochdruck'))).toHaveLength(SHOW_AI_IMAGE_LABEL ? 1 : 0)
    expect(run('/leistungen/kanalreinigung/', ai('Hochdruck'), false)).toEqual([])
    expect(run('/leistungen/abwasserrohre-erneuern/', ai('Grabenlose Rohrsanierung mittels Schlauchliner'), false)).toEqual([
      'image of an unconfirmed method outside the Ratgeber: "Grabenlose Rohrsanierung mittels Schlauchliner"',
    ])
  })
})

describe('table of contents', () => {
  it('creates stable ids from H2/H3 headings', () => {
    const toc = tableOfContents([
      { _type: 'block', _key: 'a', style: 'h2', children: [{ text: 'Ursachen für Verstopfungen' }] },
      { _type: 'block', _key: 'b', style: 'normal', children: [{ text: 'Text' }] },
      { _type: 'block', _key: 'c', style: 'h3', children: [{ text: 'Fett & Öl' }] },
    ])
    expect(toc).toEqual([
      { id: 'ursachen-fuer-verstopfungen', text: 'Ursachen für Verstopfungen', level: 2 },
      { id: 'fett-und-oel', text: 'Fett & Öl', level: 3 },
    ])
  })
})

describe('schematic map layout', () => {
  const city = (id: string, lat: number, lng: number, isPrimary = false): City => ({
    id,
    name: id,
    slug: id,
    state: 'Bayern',
    postalCodes: [],
    postalCodesVerified: false,
    coverage: 'confirmed',
    rolloutPhase: 1,
    isPrimary,
    serviceIds: [],
    nearbyCityIds: [],
    districtLabel: 'Stadtteile',
    districtGroups: [],
    districtsStatistical: false,
    location: { lat, lng },
  })

  it('keeps labels on the same side at least 19px apart', () => {
    const entries = [
      { city: city('nuernberg', 49.4521, 11.0767, true), state: 'primary' as const },
      { city: city('oberasbach', 49.4223, 10.9666), state: 'page' as const },
      { city: city('stein', 49.4167, 11.0167), state: 'page' as const },
      { city: city('zirndorf', 49.4425, 10.9541), state: 'page' as const },
      { city: city('fuerth', 49.4771, 10.9887), state: 'page' as const },
    ]
    const map = layoutMap(entries, { height: 400 })
    const left = map.labels
      .filter((l) => l.anchor === 'end')
      .map((l) => l.y)
      .sort((a, b) => a - b)
    for (let i = 1; i < left.length; i++) expect(left[i]! - left[i - 1]!).toBeGreaterThanOrEqual(19)
    expect(map.rings.map((r) => r.km)).toEqual([10, 20, 40])
  })

  it('moves a long name to the left of its dot when it would run over the right edge', () => {
    const nuernberg = { city: city('nuernberg', 49.4521, 11.0767, true), state: 'primary' as const }
    const anchor = (name: string) =>
      layoutMap([nuernberg, { city: city(name, 49.28, 11.46), state: 'page' as const }], { height: 300, highlightId: name }).labels.find(
        (l) => l.point.city.id === name,
      )!.anchor
    expect(anchor('Neumarkt in der Oberpfalz')).toBe('end')
    expect(anchor('Feucht')).toBe('start')
  })

  it.each([300, 420, 560])('draws places at separate, geographically correct positions on a map %i px high', (height) => {
    const entries = [
      { city: city('nuernberg', 49.4521, 11.0767, true), state: 'primary' as const },
      { city: city('erlangen', 49.596, 11.004), state: 'page' as const },
      { city: city('fuerth', 49.4771, 10.9887), state: 'page' as const },
      { city: city('stein', 49.416, 11.015), state: 'page' as const },
    ]
    const map = layoutMap(entries, { height, highlightId: 'fuerth' })
    const at = (id: string) => map.points.find((p) => p.city.id === id)!
    // North is up, west is left
    expect(at('erlangen').y).toBeLessThan(at('fuerth').y)
    expect(at('fuerth').y).toBeLessThan(at('nuernberg').y)
    expect(at('nuernberg').y).toBeLessThan(at('stein').y)
    expect(at('fuerth').x).toBeLessThan(at('nuernberg').x)
    // The places use the available height instead of collapsing into one spot
    expect(at('stein').y - at('erlangen').y).toBeGreaterThanOrEqual(height / 3)
    for (const point of map.points) {
      expect(point.y).toBeGreaterThanOrEqual(0)
      expect(point.y).toBeLessThanOrEqual(height)
    }
  })
})

describe('output checks', () => {
  const page = (path: string, body: string, robots = 'index, follow') =>
    `<html><head><title>T ${path}</title><meta name="description" content="D ${path}"><meta name="robots" content="${robots}"><link rel="canonical" href="https://x.de${path}"></head><body>${body}</body></html>`

  it('extracts SEO facts', () => {
    const facts = extractFacts(page('/a/', '<h1>A</h1><a href="/b/">b</a><img src="x" alt="">'))
    expect(facts).toMatchObject({ h1Count: 1, robots: 'index, follow', canonical: 'https://x.de/a/', links: ['/b/'], imagesWithoutAlt: 0 })
  })

  it('finds broken links, sitemap mismatches, placeholders and missing H1', () => {
    const issues = checkOutput({
      siteUrl: 'https://x.de',
      sitemap: ['/a/', '/c/', '/gone/'],
      redirectSources: ['/alt/'],
      assets: new Set(['/favicon.svg']),
      pages: [
        { path: '/a/', html: page('/a/', '<h1>A</h1><a href="/b/">ok</a><a href="/alt/">r</a><a href="/missing/">x</a>') },
        { path: '/b/', html: page('/b/', '<h1>B</h1>[COMPANY_NAME]') },
        { path: '/c/', html: page('/c/', '<p>no heading</p>', 'noindex, nofollow') },
      ],
    })
    const messages = issues.map((i) => `${i.path} ${i.message}`)
    expect(messages).toEqual(
      expect.arrayContaining([
        '/a/ broken internal link: /missing/',
        '/b/ indexable page missing from sitemap.xml',
        '/b/ placeholder "[COMPANY_NAME]" on an indexable page',
        '/c/ expected exactly one <h1>, found 0',
        '/c/ noindex page listed in sitemap.xml',
        '/gone/ sitemap lists a page that does not exist',
      ]),
    )
    expect(messages.some((m) => m.includes('/alt/'))).toBe(false)
  })

  it('lets a preview list its noindex pages in the sitemap, but reports every indexable one', () => {
    const run = (preview: boolean, robots: string) =>
      checkOutput({
        siteUrl: 'https://x.de',
        sitemap: ['/a/'],
        redirectSources: [],
        assets: new Set(),
        pages: [{ path: '/a/', html: page('/a/', '<h1>A</h1>', robots) }],
        preview,
      }).map((i) => i.message)
    expect(run(true, 'noindex, nofollow')).toEqual([])
    expect(run(true, 'index, follow')).toEqual(['indexable page in a preview build'])
    expect(run(false, 'noindex, nofollow')).toEqual(['noindex page listed in sitemap.xml'])
    expect(run(false, 'index, follow')).toEqual([])
  })

  it('reports a named or linked competitor, also on pages that are not indexed', () => {
    const run = (body: string) =>
      checkOutput({
        siteUrl: 'https://x.de',
        sitemap: [],
        redirectSources: [],
        assets: new Set(),
        pages: [{ path: '/a/', html: page('/a/', `<h1>A</h1>${body}`, 'noindex, nofollow') }],
      }).map((i) => i.message)
    expect(run('<p>Laut ADAC hilft Spülmittel.</p>')).toEqual(['names the competitor "ADAC"'])
    expect(run('<a href="https://www.adac.de/abfluss/">Quelle</a>')).toEqual(['names the competitor "adac.de"'])
    expect(run('<p>Rufen Sie uns an.</p>')).toEqual([])
  })

  it('reports titles and descriptions that Google would cut off, on indexable pages only', () => {
    const run = (title: string, description: string, robots = 'index, follow') =>
      checkOutput({
        siteUrl: 'https://x.de',
        sitemap: robots.startsWith('index') ? ['/a/'] : [],
        redirectSources: [],
        assets: new Set(),
        pages: [{ path: '/a/', html: page('/a/', '<h1>A</h1>', robots).replace('T /a/', title).replace('D /a/', description) }],
      }).map((i) => i.message)
    // 'n' is 11.12 px wide in titles, 70 % of that in descriptions; '&amp;' counts as one character.
    // Exactly 580 px and 920 px are fine, one more letter is not.
    const title = 'n'.repeat(51) + '&amp;'
    const description = 'n'.repeat(117) + '&amp;'
    expect(run(title, description)).toEqual([])
    expect(run(title + 'n', description)).toEqual(['title is 592 px wide, Google shows about 580'])
    expect(run(title, description + 'n')).toEqual(['meta description is 928 px wide, Google shows about 920'])
    expect(run(title + 'n', description + 'n', 'noindex, nofollow')).toEqual([])
  })

  it('reads link texts the way a search engine does', () => {
    const texts = extractFacts(
      page(
        '/a/',
        [
          '<a href="/1/">\n  Rohr &amp; Kanal <svg aria-hidden="true"><title>Pfeil</title></svg></a>',
          '<a href="/2/" aria-label="Zur Startseite">x</a>',
          '<a href="/3/"><img src="a.jpg" alt="Rathaus in Fürth"></a>',
          '<a href="/4/"><svg aria-hidden="true"><path d="M0 0"/></svg></a>',
          '<a>ohne Ziel</a>',
        ].join(''),
      ),
    ).anchors
    expect(texts).toEqual([
      { href: '/1/', text: 'Rohr & Kanal' },
      { href: '/2/', text: 'Zur Startseite' },
      { href: '/3/', text: 'Rathaus in Fürth' },
      { href: '/4/', text: '' },
    ])
  })

  it('finds words that run together where two elements meet', () => {
    expect(gluedWords(page('/a/', '<p><span>E-Mail</span><a href="mailto:a@b.de">a@b.de</a></p>'))).toEqual(['E-Mail|a@b.de'])
    expect(gluedWords(page('/a/', '<p>Redaktion</p><span>Stand <time>4. Dezember 2026</time></span><span>3 Min.</span>'))).toEqual([
      '2026|3',
    ])
    // runs of several inline tags, an entity and a quoted ">" inside an attribute
    expect(gluedWords(page('/a/', '<p><b><i>Rohr</i></b><span class="[&>svg]:size-4"><em>&amp;Kanal</em></span></p>'))).toEqual([])
    expect(gluedWords(page('/a/', '<p><b><i>Rohr</i></b><span class="[&>svg]:size-4"><em>Kanal</em></span></p>'))).toEqual(['Rohr|Kanal'])
    expect(gluedWords(page('/a/', "<p><span data-x='a>b'>Rohr</span><span>Kanal</span></p>"))).toEqual(['Rohr|Kanal'])
    // superscripts, subscripts and word breaks stay inside their word; a comment does not separate words
    expect(gluedWords(page('/a/', '<p><span>10 m<sup>3</sup></span><span>Wasser</span></p>'))).toEqual(['m3|Wasser'])
    expect(gluedWords(page('/a/', '<p><span>CO<sub>2</sub></span><span>frei</span></p>'))).toEqual(['CO2|frei'])
    expect(gluedWords(page('/a/', '<p><span>Rohr<wbr>reinigung</span><span>Fürth</span></p>'))).toEqual(['Rohrreinigung|Fürth'])
    expect(gluedWords(page('/a/', '<p><span>Rohr</span><!-- x --><span>Kanal</span></p>'))).toEqual(['Rohr|Kanal'])
    // fine: a space, block elements, punctuation after a link, superscripts, word breaks, hidden code
    const fine = [
      '<p><span>E-Mail:</span> <a href="mailto:a@b.de">a@b.de</a></p>',
      '<li>Fürth</li><li>Erlangen</li><div>8 km</div>',
      '<p>Siehe <a href="/b/">Satzung</a>, § 9.</p>',
      '<p>10 m<sup>3</sup> Wasser, Rohr<wbr>reinigung</p>',
      '<span>Text</span><script>var a="<b>x</b>"</script><svg><title>Pfeil</title></svg><!-- x --><span>y</span>',
      '<p>A</p><script>\n  const t = "<b>Rohr</b><i>Kanal</i>"\n</script><!-- <b>Rohr</b>\n<i>Kanal</i> --><p>B</p>',
    ]
    for (const body of fine) expect(gluedWords(page('/a/', body)), body).toEqual([])
    // the <title> in <head> is not page text
    expect(gluedWords('<html><head><title>A</title></head><body><p>B</p></body></html>')).toEqual([])
  })

  it('reports run-together words on every page, also on pages that are not indexed', () => {
    const messages = checkOutput({
      siteUrl: 'https://x.de',
      sitemap: [],
      redirectSources: [],
      assets: new Set(),
      pages: [{ path: '/a/', html: page('/a/', '<h1>A</h1><p><a href="tel:+49">0151 1</a><a href="#k">Rückruf</a></p>', 'noindex') }],
    }).map((i) => i.message)
    expect(messages).toEqual(['words run together between two elements: "1Rückruf"'])
  })

  it('reports callback links that do not reach a callback form', () => {
    const form = '<h1>K</h1><form id="rueckruf" method="post"></form>'
    const panel = '<h1>K</h1><section id="rueckruf" data-call-panel></section>'
    const run = (kontakt: string) =>
      checkOutput({
        siteUrl: 'https://x.de',
        sitemap: ['/a/', '/kontakt/'],
        redirectSources: [],
        assets: new Set(),
        pages: [
          { path: '/a/', html: page('/a/', '<h1>A</h1><p>Bitte <a href="/kontakt/#rueckruf">Rückruf anfordern</a>.</p>') },
          { path: '/kontakt/', html: page('/kontakt/', `${kontakt} <a href="#rueckruf">Formular öffnen</a>`) },
        ],
      }).map((i) => `${i.path} ${i.message}`)
    expect(run(form)).toEqual([])
    expect(run(panel)).toEqual([
      '/a/ offers the callback form ("Rückruf an"), but no page has one that can send',
      '/a/ link asks for a callback, but /kontakt/ has no callback form: /kontakt/#rueckruf',
      '/kontakt/ link asks for a callback, but /kontakt/ has no callback form: #rueckruf',
    ])
  })

  it('counts only the visible text of indexable pages as an offer of the callback form', () => {
    const run = (body: string, robots = 'index, follow') =>
      checkOutput({
        siteUrl: 'https://x.de',
        sitemap: ['/a/'],
        redirectSources: [],
        assets: new Set(),
        pages: [{ path: '/a/', html: page('/a/', `<h1>A</h1>${body}`, robots).replace('<title>T /a/', '<title>Rückruf anfordern') }],
      }).map((i) => i.message)
    const hidden =
      '<script>\n  const t = "Rückrufformular"\n</script><style>\n .x::after { content: "Rückruf an" }\n</style><a aria-label="Rückruf anfordern" href="tel:+49">Anrufen</a>'
    expect(run(hidden)).toEqual([])
    expect(run('<p>Rufen Sie an oder nutzen Sie das <b>Rückrufformular</b>.</p>')).toEqual([
      'offers the callback form ("Rückrufformular"), but no page has one that can send',
    ])
    expect(run('<p>Oder fordern Sie einen Rückruf\n   an.</p>')).toEqual([
      'offers the callback form ("Rückruf an"), but no page has one that can send',
    ])
    // legal pages are noindex and may describe the form
    expect(run('<p>Wenn Sie das Rückrufformular nutzen …</p>', 'noindex, follow')).toEqual(['noindex page listed in sitemap.xml'])
  })

  it('treats "in {Ort}" and "{Ort}" as the same search phrase', () => {
    expect(linkPhrase('Rohrreinigung in Fürth')).toBe(linkPhrase('Rohrreinigung  Fürth'))
    expect(linkPhrase('Rohrreinigung Fürth')).not.toBe(linkPhrase('Kanalreinigung Fürth'))
    expect(linkPhrase('24-h-Notdienst für Roth')).toBe('24 h notdienst roth')
  })

  it('reports empty, generic and competing link texts', () => {
    const run = (a: string, b: string) =>
      checkOutput({
        siteUrl: 'https://x.de',
        sitemap: ['/a/', '/b/'],
        redirectSources: [],
        assets: new Set(),
        pages: [
          { path: '/a/', html: page('/a/', `<h1>A</h1>${a}`) },
          { path: '/b/', html: page('/b/', `<h1>B</h1>${b}`) },
        ],
      }).map((i) => `${i.path} ${i.message}`)

    expect(run('<a href="/b/"></a>', '')).toEqual(['/a/ link without text: /b/'])
    expect(run('<a href="/b/">Mehr erfahren</a>', '')).toEqual(['/a/ link text "Mehr erfahren" does not describe /b/'])
    // one search phrase, two URLs – also when the links are on different pages
    expect(run('<a href="/a/">Rohrreinigung Fürth</a>', '<a href="/b/">Rohrreinigung in Fürth</a>')).toEqual([
      '/b/ link text "Rohrreinigung in Fürth" points to /b/, elsewhere to /a/',
    ])
    // fine: same target (with and without fragment), in-page, phone and external links
    expect(
      run(
        '<a href="/b/">Rohrreinigung Fürth</a> <a href="#kontakt">Kontakt</a> <a href="tel:+49911">Anrufen</a>',
        '<a href="/b/#kosten">Rohrreinigung in Fürth</a> <a href="/a/">Kontakt</a> <a href="https://a.de/">Anrufen</a> <a href="//b.de/">Kontakt</a>',
      ),
    ).toEqual([])
  })

  describe('tel: and mailto: links use the central contact data', () => {
    const contact = { phoneE164: '+4915111268299', email: 'kontakt@firma.de' }

    it('accepts the configured number in any notation and the configured address', () => {
      const html =
        '<a href="tel:+4915111268299">0151 112 68299</a> <a href="tel:015111268299"><svg></svg>Anrufen</a>' +
        '<a href="mailto:Kontakt@Firma.de?subject=Anfrage">kontakt@firma.de</a> <a href="mailto:kontakt%40firma.de">E-Mail</a>'
      expect(contactLinkIssues(html, contact)).toEqual([])
    })

    it('reports another number, a shown number that differs from the dialled one and another address', () => {
      expect(contactLinkIssues('<a href="tel:+49911123456">Anrufen</a>', contact)).toEqual([
        'tel: link "tel:+49911123456" does not dial the configured number +4915111268299',
      ])
      expect(contactLinkIssues('<a href="tel:+4915111268299">0911 123456</a>', contact)).toEqual([
        'tel: link shows "0911 123456" but dials "tel:+4915111268299"',
      ])
      expect(contactLinkIssues('<a href="mailto:info@firma.de">E-Mail</a>', contact)).toEqual([
        'mailto: link "mailto:info@firma.de" does not write to the configured address kontakt@firma.de',
      ])
      // reported once per page, not once per link
      expect(contactLinkIssues('<a href="mailto:a@b.de">a</a><a href="mailto:a@b.de">a</a>', contact)).toHaveLength(1)
    })

    it('accepts the town addresses besides the central one, and nothing else', () => {
      const withTowns = { ...contact, townEmails: [' Zirndorf@Firma.de ', 'roth@firma.de'] }
      const html =
        '<a href="mailto:zirndorf@firma.de">E-Mail</a><a href="mailto:ROTH@firma.de">E-Mail</a><a href="mailto:kontakt@firma.de">E</a>'
      expect(contactLinkIssues(html, withTowns)).toEqual([])
      expect(contactLinkIssues('<a href="mailto:fuerth@firma.de">E-Mail</a>', withTowns)).toEqual([
        'mailto: link "mailto:fuerth@firma.de" does not write to the configured address kontakt@firma.de or one of 2 town addresses',
      ])
    })

    it('accepts a town address while no central address is configured', () => {
      const townsOnly = { townEmails: ['zirndorf@firma.de', ' '] }
      expect(contactLinkIssues('<a href="mailto:zirndorf@firma.de">E-Mail</a>', townsOnly)).toEqual([])
      expect(contactLinkIssues('<a href="mailto:a@b.de">E-Mail</a>', townsOnly)).toEqual([
        'mailto: link "mailto:a@b.de" does not write to the configured address (none) or one of 1 town addresses',
      ])
      expect(contactLinkIssues('<a href="mailto:a@b.de">E-Mail</a>', { email: null, townEmails: null })).toEqual([
        'mailto: link "mailto:a@b.de", but no e-mail address is configured',
      ])
    })

    it('reports links while no number or address is configured', () => {
      expect(contactLinkIssues('<a href="tel:+4915111268299">Anrufen</a><a href="mailto:a@b.de">E-Mail</a>', {})).toEqual([
        'tel: link "tel:+4915111268299", but no phone number is configured',
        'mailto: link "mailto:a@b.de", but no e-mail address is configured',
      ])
      expect(contactLinkIssues('<a href="/kontakt/">Kontakt</a><a href="tel:%E0%A4%A">x</a>', { phoneE164: null })).toEqual([
        'tel: link "tel:%E0%A4%A", but no phone number is configured',
      ])
    })

    it('runs on every page of checkOutput only when the contact data is given', () => {
      const pages = [{ path: '/a/', html: page('/a/', '<h1>A</h1><a href="tel:+49911123456">Anrufen</a>') }]
      const base = { siteUrl: 'https://x.de', sitemap: ['/a/'], redirectSources: [], assets: new Set<string>(), pages }
      expect(checkOutput(base)).toEqual([])
      expect(checkOutput({ ...base, contact }).map((i) => `${i.path} ${i.message}`)).toEqual([
        '/a/ tel: link "tel:+49911123456" does not dial the configured number +4915111268299',
      ])
    })
  })
})

describe('interactive pipe drawings', () => {
  const states = (blocked?: DrainSection) => ([1, 2, 3, 4, 5] as const).map((section) => waterState(section, blocked))

  it('lets the water flow everywhere without a blockage', () => {
    expect(states()).toEqual(['flowing', 'flowing', 'flowing', 'flowing', 'flowing'])
  })

  it('backs up only the kitchen branch when the kitchen drain is blocked', () => {
    expect(states(1)).toEqual(['backed', 'flowing', 'flowing', 'flowing', 'flowing'])
  })

  it('backs water up before the blockage and leaves the pipe behind it dry', () => {
    expect(states(2)).toEqual(['backed', 'backed', 'dry', 'dry', 'dry'])
    expect(states(3)).toEqual(['backed', 'backed', 'backed', 'dry', 'dry'])
    expect(states(5)).toEqual(['backed', 'backed', 'backed', 'backed', 'backed'])
  })

  it('describes the cleaning progress', () => {
    expect(cleaningStatus(0)).toMatchObject({ state: 'blocked', text: expect.stringContaining('verstopft') })
    expect(cleaningStatus(4).state).toBe('blocked')
    expect(cleaningStatus(5)).toMatchObject({ state: 'running', text: expect.stringContaining('5 %') })
    expect(cleaningStatus(41.6).text).toContain('42 %')
    expect(cleaningStatus(LAB_FREE_FROM - 1).state).toBe('running')
    expect(cleaningStatus(LAB_FREE_FROM)).toMatchObject({ state: 'free', text: expect.stringContaining('frei') })
    expect(cleaningStatus(100).state).toBe('free')
  })

  it('moves the automatic run smoothly from the start to the end', () => {
    expect(autoCleanPosition(34, 0, 1000)).toBe(34)
    expect(autoCleanPosition(34, -20, 1000)).toBe(34)
    expect(autoCleanPosition(20, 500, 1000)).toBeCloseTo(60)
    expect(autoCleanPosition(0, 250, 1000)).toBeCloseTo(12.5)
    expect(autoCleanPosition(0, 750, 1000)).toBeCloseTo(87.5)
    expect(autoCleanPosition(34, 1000, 1000)).toBe(100)
    expect(autoCleanPosition(34, 5000, 1000)).toBe(100)
    expect(autoCleanPosition(34, 1, 0)).toBe(100)
  })
})

describe('row of cards with arrows', () => {
  it('knows where the arrows end', () => {
    expect(railState(0, 800, 2000)).toEqual({ scrollable: true, atStart: true, atEnd: false })
    expect(railState(600, 800, 2000)).toEqual({ scrollable: true, atStart: false, atEnd: false })
    expect(railState(1200, 800, 2000)).toEqual({ scrollable: true, atStart: false, atEnd: true })
  })

  it('accepts fractional positions at both ends', () => {
    expect(railState(2, 800, 2000).atStart).toBe(true)
    expect(railState(3, 800, 2000).atStart).toBe(false)
    expect(railState(1198, 800, 2000).atEnd).toBe(true)
    expect(railState(1197, 800, 2000).atEnd).toBe(false)
  })

  it('needs no arrows when everything fits', () => {
    expect(railState(0, 800, 800)).toEqual({ scrollable: false, atStart: true, atEnd: true })
    expect(railState(0, 800, 802).scrollable).toBe(false)
    expect(railState(0, 800, 803).scrollable).toBe(true)
  })
})
